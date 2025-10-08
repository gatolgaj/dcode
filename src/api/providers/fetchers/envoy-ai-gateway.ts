import axios from "axios"
import { ModelInfo } from "@roo-code/types"
import { DEFAULT_HEADERS } from "../constants"

const DEFAULT_BASE_URL = "http://localhost:8080"

export function normalizeEnvoyGatewayBaseUrl(rawBaseUrl?: string): string {
	const trimmed = (rawBaseUrl ?? DEFAULT_BASE_URL).trim()
	const withoutTrailingSlash = trimmed.replace(/\/+$/, "")
	const lower = withoutTrailingSlash.toLowerCase()

	// If user already provided a v1 endpoint (e.g. https://api.openai.com/v1) respect it as-is.
	if (lower.endsWith("/v1") || lower.includes("/v1/")) {
		return withoutTrailingSlash
	}

	let normalized = withoutTrailingSlash

	// Ensure /openai segment is present when not targeting a raw v1 endpoint.
	if (!lower.endsWith("/openai") && !lower.includes("/openai/")) {
		normalized = `${normalized}/openai`
	}

	return `${normalized}/v1`
}

/**
 * Envoy AI Gateway models fetcher
 * Envoy AI Gateway exposes an OpenAI-compatible /v1/models endpoint
 */

export async function getEnvoyAiGatewayModels(apiKey?: string, baseUrl?: string): Promise<Record<string, ModelInfo>> {
	const models: Record<string, ModelInfo> = {}

	const resolvedBaseUrl = normalizeEnvoyGatewayBaseUrl(baseUrl)

	console.log(`Fetching Envoy AI Gateway models from: ${resolvedBaseUrl}/models`)
	console.log(`Using API key: ${apiKey ? "[REDACTED]" : "none"}`)

	try {
		const response = await axios.get(`${resolvedBaseUrl}/models`, {
			headers: {
				...DEFAULT_HEADERS,
				...(apiKey && { Authorization: `Bearer ${apiKey}` }),
			},
			timeout: 10000, // 10 second timeout
		})

		console.log(`Envoy AI Gateway response status: ${response.status}`)
		console.log(`Envoy AI Gateway response data:`, response.data)

		let data = response.data?.data || []

		if (!Array.isArray(data)) {
			console.warn("Envoy AI Gateway response data is not an array:", data)
			// Try to handle single model response or different format
			if (response.data && typeof response.data === "object") {
				// If it's a single model object
				if (response.data.id) {
					data = [response.data]
				} else if (response.data.models) {
					// If models are nested under a different key
					data = response.data.models
				}
			}
		}

		for (const model of data) {
			const { id, object, created, owned_by } = model

			// Parse model information from Envoy AI Gateway response
			models[id] = {
				maxTokens: model.context_length || model.max_tokens || 4096,
				contextWindow: model.context_length || model.max_context_length || 16384,
				supportsPromptCache: false, // Default to false unless specified
				supportsImages: false, // Default to false unless specified
				supportsComputerUse: false,
				inputPrice: 0.001, // Default pricing - should be configured per model
				outputPrice: 0.002,
				description: `${owned_by || "Unknown"} model via Envoy AI Gateway`,
			}
		}

		console.log(`Successfully parsed ${Object.keys(models).length} models from Envoy AI Gateway`)
	} catch (error) {
		console.error("Error fetching Envoy AI Gateway models:", error)
		console.error("Error details:", {
			message: error.message,
			status: error.response?.status,
			statusText: error.response?.statusText,
			data: error.response?.data,
		})

		// Return default models if fetching fails
		console.log("Returning default models due to fetch failure")
		return {
			"gpt-4o": {
				maxTokens: 8192,
				contextWindow: 128000,
				supportsPromptCache: false,
				supportsImages: true,
				supportsComputerUse: false,
				inputPrice: 0.005,
				outputPrice: 0.015,
				description: "GPT-4o via Envoy AI Gateway (fallback)",
			},
			"gpt-4o-mini": {
				maxTokens: 4096,
				contextWindow: 128000,
				supportsPromptCache: false,
				supportsImages: true,
				supportsComputerUse: false,
				inputPrice: 0.00015,
				outputPrice: 0.0006,
				description: "GPT-4o mini via Envoy AI Gateway (fallback)",
			},
		}
	}

	return models
}
