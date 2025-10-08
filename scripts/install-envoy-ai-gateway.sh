#!/usr/bin/env bash
# Installs Envoy AI Gateway into a local Kubernetes cluster for development.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

HELM_RELEASE="${ENVOY_AI_HELM_RELEASE:-envoy-ai-gateway}"
NAMESPACE="${ENVOY_AI_NAMESPACE:-envoy-ai-gateway}"
KIND_CLUSTER_NAME="${KIND_CLUSTER_NAME:-envoy-ai-gateway}"
GATEWAY_API_VERSION="${GATEWAY_API_VERSION:-v1.2.0}"
HELM_CHART_REF="${ENVOY_AI_HELM_CHART:-}"
HELM_CHART_VERSION="${ENVOY_AI_HELM_VERSION:-}"
HELM_VALUES_FILE="${ENVOY_AI_HELM_VALUES:-}"
OPENAI_MANIFEST="${OPENAI_MANIFEST:-${ROOT_DIR}/openai.yaml}"
SKIP_KIND="${SKIP_KIND:-0}"
WAIT_TIMEOUT="${WAIT_TIMEOUT:-300s}"

log() {
	printf '[%s] %s\n' "$(date +'%Y-%m-%dT%H:%M:%S%z')" "$*"
}

fatal() {
	log "ERROR: $*"
	exit 1
}

require_command() {
	local cmd="$1"
	command -v "$cmd" >/dev/null 2>&1 || fatal "Missing required command: ${cmd}"
}

escape_sed() {
	printf '%s' "$1" | sed -e 's/[\/&]/\\&/g'
}

if [[ -z "${HELM_CHART_REF}" ]]; then
	cat <<'EOF'
Set ENVOY_AI_HELM_CHART to the Helm chart reference for Envoy AI Gateway.
Example:
  export ENVOY_AI_HELM_CHART="oci://ghcr.io/envoyproxy/gateway-helm-charts/aigateway"
EOF
	fatal "ENVOY_AI_HELM_CHART must be provided."
fi

if [[ -z "${HELM_CHART_VERSION}" ]]; then
	cat <<'EOF'
Set ENVOY_AI_HELM_VERSION to the Helm chart version you want to install.
Example:
  export ENVOY_AI_HELM_VERSION="v0.4.1"
EOF
	fatal "ENVOY_AI_HELM_VERSION must be provided."
fi

require_command kubectl
require_command helm

if [[ "${SKIP_KIND}" != "1" ]]; then
	require_command kind
	require_command docker
fi

if [[ "${SKIP_KIND}" != "1" ]]; then
	if ! kind get clusters | grep -qx "${KIND_CLUSTER_NAME}"; then
		log "Creating kind cluster ${KIND_CLUSTER_NAME}..."
		kind create cluster --name "${KIND_CLUSTER_NAME}"
	else
		log "kind cluster ${KIND_CLUSTER_NAME} already exists."
	fi
else
	log "Skipping kind cluster provisioning (SKIP_KIND=1)."
fi

log "Verifying kubectl connectivity..."
kubectl cluster-info >/dev/null

log "Ensuring Gateway API CRDs (version ${GATEWAY_API_VERSION}) are installed..."
if ! kubectl get crd gateways.gateway.networking.k8s.io >/dev/null 2>&1; then
	kubectl apply -f "https://github.com/kubernetes-sigs/gateway-api/releases/download/${GATEWAY_API_VERSION}/standard-install.yaml"
else
	log "Gateway API CRDs already present."
fi

log "Installing Envoy AI Gateway (${HELM_CHART_REF}@${HELM_CHART_VERSION})..."
helm_args=(
	upgrade
	--install
	"${HELM_RELEASE}"
	"${HELM_CHART_REF}"
	--namespace "${NAMESPACE}"
	--create-namespace
	--version "${HELM_CHART_VERSION}"
)

if [[ -n "${HELM_VALUES_FILE}" ]]; then
	if [[ ! -f "${HELM_VALUES_FILE}" ]]; then
		fatal "Values file not found: ${HELM_VALUES_FILE}"
	fi
	helm_args+=(--values "${HELM_VALUES_FILE}")
fi

helm "${helm_args[@]}"

log "Waiting for Envoy AI Gateway workloads to become Ready..."
kubectl wait --namespace "${NAMESPACE}" --for=condition=Available --timeout="${WAIT_TIMEOUT}" deployment -l "app.kubernetes.io/instance=${HELM_RELEASE}"

if [[ ! -f "${OPENAI_MANIFEST}" ]]; then
	fatal "OpenAI configuration manifest not found at ${OPENAI_MANIFEST}"
fi

tmp_manifest="$(mktemp)"
cleanup() {
	rm -f "${tmp_manifest}"
}
trap cleanup EXIT

if grep -q "<OpenAI Key>" "${OPENAI_MANIFEST}"; then
	if [[ -z "${OPENAI_API_KEY:-}" ]]; then
		fatal "OPENAI_API_KEY is not set but the manifest expects it (placeholder <OpenAI Key>)."
	fi
	log "Templating OpenAI API key into manifest..."
	sed "s#<OpenAI Key>#$(escape_sed "${OPENAI_API_KEY}")#g" "${OPENAI_MANIFEST}" >"${tmp_manifest}"
else
	cp "${OPENAI_MANIFEST}" "${tmp_manifest}"
fi

log "Applying Envoy AI Gateway route configuration..."
kubectl apply -f "${tmp_manifest}"

log "Envoy AI Gateway installation complete."
log "Verify routing with: kubectl get gateways, kubectl get httproutes, kubectl get pods -n ${NAMESPACE}"
