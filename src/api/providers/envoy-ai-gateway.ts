import OpenAI from "openai"
import { Anthropic } from "@anthropic-ai/sdk"

import { ApiHandlerOptions } from "../../shared/api"
import { RouterProvider } from "./router-provider"
import { ApiStream } from "../transform/stream"
import { convertToOpenAiMessages } from "../transform/openai-format"
import type { SingleCompletionHandler, ApiHandlerCreateMessageMetadata } from "../index"
import { normalizeEnvoyGatewayBaseUrl } from "./fetchers/envoy-ai-gateway"

/**
 * Envoy AI Gateway handler that extends RouterProvider
 * Envoy AI Gateway provides a unified AI API interface that can route to multiple AI backends
 * It's compatible with OpenAI API format, making it easy to integrate
 */
export class EnvoyAiGatewayHandler extends RouterProvider implements SingleCompletionHandler {
	constructor(options: ApiHandlerOptions) {
		console.log("EnvoyAiGatewayHandler constructor called with options:", {
			...options,
			litellmApiKey: options.litellmApiKey ? "[REDACTED]" : "none",
		})

		const baseUrl = normalizeEnvoyGatewayBaseUrl(options.litellmBaseUrl)

		super({
			options,
			name: "envoy-ai-gateway",
			baseURL: baseUrl,
			apiKey: options.litellmApiKey || "dummy-key",
			modelId: options.litellmModelId,
			defaultModelId: "gpt-4o",
			defaultModelInfo: {
				maxTokens: 8192,
				contextWindow: 128000,
				supportsPromptCache: false,
				inputPrice: 0.005,
				outputPrice: 0.015,
			},
		})

		console.log("EnvoyAiGatewayHandler initialized with baseURL:", this.client.baseURL)
	}

	override async *createMessage(
		systemPrompt: string,
		messages: Anthropic.Messages.MessageParam[],
		metadata?: ApiHandlerCreateMessageMetadata,
	): ApiStream {
		console.log("EnvoyAiGatewayHandler createMessage called")
		console.log("System prompt:", systemPrompt?.substring(0, 100) + "...")
		console.log("Messages count:", messages.length)
		console.log("Metadata:", metadata)

		// Add VS Code notification for debugging
		import("vscode").then((vscode) => {
			vscode.window.showInformationMessage(
				`💬 EnvoyAiGateway createMessage called - sending to: ${this.client.baseURL}`,
			)
		})

		const { id: modelId, info } = await this.fetchModel()
		console.log("Fetched model:", { modelId, info })

		const openAiMessages = convertToOpenAiMessages(messages)

		const systemMessage: OpenAI.Chat.ChatCompletionMessageParam = {
			role: "system",
			content: systemPrompt,
		}

		const completionParams: OpenAI.Chat.ChatCompletionCreateParamsStreaming = {
			model: modelId,
			max_tokens: info.maxTokens || 4096,
			temperature: this.supportsTemperature(modelId) ? (this.options.modelTemperature ?? 0) : undefined,
			messages: [systemMessage, ...openAiMessages],
			stream: true,
			stream_options: { include_usage: true },
		}

		console.log("Sending request to:", this.client.baseURL)
		console.log("Completion params:", {
			...completionParams,
			messages: `${completionParams.messages.length} messages`,
		})

		try {
			const stream = await this.client.chat.completions.create(completionParams, {
				headers: {
					"x-ai-eg-model": modelId,
					...(metadata?.taskId && { "X-Request-ID": metadata.taskId }),
				},
			})

			console.log("Stream created successfully")

			let lastUsage: any = undefined

			for await (const chunk of stream) {
				const delta = chunk.choices[0]?.delta

				if (delta?.content) {
					yield { type: "text", text: delta.content }
				}

				if (chunk.usage) {
					lastUsage = chunk.usage
				}
			}

			if (lastUsage) {
				console.log("Final usage:", lastUsage)
				yield {
					type: "usage",
					inputTokens: lastUsage.prompt_tokens || 0,
					outputTokens: lastUsage.completion_tokens || 0,
					totalCost: this.calculateCost(lastUsage, info),
				}
			}
		} catch (error) {
			console.error("EnvoyAiGatewayHandler createMessage error:", error)
			throw error
		}
	}

	private calculateCost(usage: any, modelInfo: any): number {
		const inputTokens = usage.prompt_tokens || 0
		const outputTokens = usage.completion_tokens || 0
		const inputPrice = modelInfo.inputPrice || 0
		const outputPrice = modelInfo.outputPrice || 0

		return (inputTokens * inputPrice + outputTokens * outputPrice) / 1000
	}

	async completePrompt(prompt: string): Promise<string> {
		const { id: modelId, info } = await this.fetchModel()

		const completionParams: OpenAI.Chat.ChatCompletionCreateParamsNonStreaming = {
			model: modelId,
			max_tokens: info.maxTokens || 4096,
			temperature: this.supportsTemperature(modelId) ? (this.options.modelTemperature ?? 0) : undefined,
			messages: [{ role: "user", content: prompt }],
			stream: false,
		}

		const response = await this.client.chat.completions.create(completionParams, {
			headers: {
				"x-ai-eg-model": modelId,
			},
		})
		return response.choices[0]?.message?.content || ""
	}
}
