import { useCallback, useState, useEffect, useRef } from "react"
import { VSCodeTextField } from "@vscode/webview-ui-toolkit/react"

import { type ProviderSettings, type OrganizationAllowList } from "@roo-code/types"

import { RouterName } from "@roo/api"
import { WebviewMessage } from "@roo/WebviewMessage"

import { vscode } from "@src/utils/vscode"
import { useExtensionState } from "@src/context/ExtensionStateContext"
import { useAppTranslation } from "@src/i18n/TranslationContext"
import { Button } from "@src/components/ui"

import { inputEventTransform } from "../transforms"
import { ModelPicker } from "../ModelPicker"
import { ApiErrorMessage } from "../ApiErrorMessage"

type EnvoyAiGatewayProps = {
	apiConfiguration: ProviderSettings
	setApiConfigurationField: (field: keyof ProviderSettings, value: ProviderSettings[keyof ProviderSettings]) => void
	organizationAllowList: OrganizationAllowList
	modelValidationError?: string
}

export const EnvoyAiGateway = ({
	apiConfiguration,
	setApiConfigurationField,
	organizationAllowList,
	modelValidationError,
}: EnvoyAiGatewayProps) => {
	const { t } = useAppTranslation()
	const { routerModels } = useExtensionState()
	const [refreshStatus, setRefreshStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
	const [refreshError, setRefreshError] = useState<string | undefined>()
	const envoyErrorJustReceived = useRef(false)

	useEffect(() => {
		const handleMessage = (event: MessageEvent<any>) => {
			const message = event.data
			if (message.type === "singleRouterModelFetchResponse" && !message.success) {
				const providerName = message.values?.provider as RouterName
				if (providerName === "envoy-ai-gateway") {
					envoyErrorJustReceived.current = true
					setRefreshStatus("error")
					setRefreshError(message.error)
				}
			} else if (message.type === "routerModels") {
				if (refreshStatus === "loading") {
					if (!envoyErrorJustReceived.current) {
						setRefreshStatus("success")
					}
				}
			}
		}

		window.addEventListener("message", handleMessage)
		return () => {
			window.removeEventListener("message", handleMessage)
		}
	}, [refreshStatus, refreshError, setRefreshStatus, setRefreshError])

	const handleInputChange = useCallback(
		<K extends keyof ProviderSettings, E>(
			field: K,
			transform: (event: E) => ProviderSettings[K] = inputEventTransform,
		) =>
			(event: E | Event) => {
				setApiConfigurationField(field, transform(event as E))
			},
		[setApiConfigurationField],
	)

	const handleRefreshModels = useCallback(() => {
		envoyErrorJustReceived.current = false
		setRefreshStatus("loading")
		setRefreshError(undefined)

		const key = apiConfiguration.litellmApiKey
		const url = apiConfiguration.litellmBaseUrl

		console.log("Envoy AI Gateway refresh models clicked:", { key: key ? "[REDACTED]" : "none", url })

		if (!url) {
			setRefreshStatus("error")
			setRefreshError(t("settings:providers.refreshModels.missingConfig"))
			return
		}

		const message: WebviewMessage = {
			type: "requestRouterModels",
			values: { litellmApiKey: key, litellmBaseUrl: url },
		}

		console.log("Sending requestRouterModels message:", message)
		vscode.postMessage(message)
	}, [apiConfiguration, setRefreshStatus, setRefreshError, t])

	return (
		<>
			<VSCodeTextField
				value={apiConfiguration?.litellmBaseUrl || ""}
				onInput={handleInputChange("litellmBaseUrl")}
				placeholder="https://aigateway.envoyproxy.io/openai"
				className="w-full">
				<label className="block font-medium mb-1">{t("settings:providers.baseUrl")}</label>
			</VSCodeTextField>

			<VSCodeTextField
				value={apiConfiguration?.litellmApiKey || ""}
				type="password"
				onInput={handleInputChange("litellmApiKey")}
				placeholder={t("settings:placeholders.apiKey")}
				className="w-full">
				<label className="block font-medium mb-1">
					{t("settings:providers.apiKey")} ({t("settings:common.optional")})
				</label>
			</VSCodeTextField>

			<div className="text-sm text-vscode-descriptionForeground -mt-2">
				{t("settings:providers.apiKeyStorageNotice")}
			</div>

			<Button
				variant="outline"
				onClick={handleRefreshModels}
				disabled={refreshStatus === "loading" || !apiConfiguration.litellmBaseUrl}
				className="w-full">
				{refreshStatus === "loading"
					? t("settings:providers.refreshModels.refreshing")
					: t("settings:providers.refreshModels.refresh")}
			</Button>

			{refreshStatus === "error" && refreshError && <ApiErrorMessage errorMessage={refreshError} />}

			{refreshStatus === "success" && (
				<div className="text-sm text-green-600">✓ {t("settings:providers.connectionSuccessful")}</div>
			)}

			<ModelPicker
				defaultModelId="gpt-3.5-turbo"
				models={routerModels?.["envoy-ai-gateway"] || null}
				modelIdKey="litellmModelId"
				serviceName="Envoy AI Gateway"
				serviceUrl="https://aigateway.envoyproxy.io/"
				apiConfiguration={apiConfiguration}
				setApiConfigurationField={setApiConfigurationField}
				organizationAllowList={organizationAllowList}
				errorMessage={modelValidationError}
			/>
		</>
	)
}
