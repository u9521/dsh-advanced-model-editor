window.__ModuleLoader__.load({
	id: "@local/dsh-advanced-model-editor",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") {
				for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
					desc = __getOwnPropDesc(from, key);
					__defProp(to, key, {
						get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
						enumerable: !desc || desc.enumerable
					});
				}
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react_dom = require("react-dom");
		react = __toESM(react, 1);
		// src/client/constants.ts
		const SETTINGS_NS = "llm-pi-ai";
		const OFFICIAL_NS = "llm-deepseek";
		const ACCOUNT_NS = "llm-deepseek-account";
		const LOCALE_NS = "@local/dsh-advanced-model-editor";
		const THINKING_LEVELS = [
			"off",
			"minimal",
			"low",
			"medium",
			"high",
			"xhigh",
			"max"
		];
		const BUDGET_LEVELS = [
			"minimal",
			"low",
			"medium",
			"high"
		];
		const MODALITIES = ["text", "image"];
		const THINKING_FORMATS = [
			"openai",
			"deepseek",
			"openrouter",
			"together",
			"baseten",
			"zai",
			"qwen",
			"chat-template",
			"qwen-chat-template",
			"string-thinking",
			"ant-ling"
		];
		const MAX_TOKENS_FIELDS = ["max_completion_tokens", "max_tokens"];
		const THINKING_TOKEN_BUDGET_FIELDS = [
			"thinking_token_budget",
			"thinking_budget",
			"thinking_budget_tokens"
		];
		const CACHE_CONTROL_FORMATS = ["anthropic"];
		const PROMPT_CACHE_KEY_MODES = [
			"auto",
			"enabled",
			"disabled"
		];
		/** The Gemini thinking controls a profile may name (0.4 `GOOGLE_THINKING_CONFIGS`). */
		const GOOGLE_THINKING_CONFIGS = ["level", "budget"];
		const PROTOCOLS = [
			"openai-completions",
			"openai-responses",
			"anthropic-messages",
			"google-generative-ai"
		];
		/** Reasoning levels pi-ai's Gemini implementation accepts as a wire value. */
		const GEMINI_REASONING_LEVELS = [
			"minimal",
			"low",
			"medium",
			"high",
			"xhigh"
		];
		const TRANSPORTS = [
			"sse",
			"websocket",
			"websocket-cached",
			"auto"
		];
		const CACHE_RETENTIONS = [
			"none",
			"short",
			"long"
		];
		const OFFICIAL_THINKING = ["enabled", "disabled"];
		const OFFICIAL_REASONING = [
			"off",
			"low",
			"high",
			"max"
		];
		const TOOL_UPDATES = ["in-history", "addition-only"];
		const DEFAULT_RETRYABLE_CODES = [
			"EMPTY_RESPONSE",
			"RATE_LIMIT",
			"SERVER",
			"TIMEOUT",
			"TRANSPORT"
		];
		const MAX_TIMER_DELAY_MS = 0x7fffffff;
		const MAX_IMAGE_BYTES = 33554432;
		// src/client/api.ts
		/**
		* Creates a ModelApi adapter over DSH Typert Remote services.
		*
		* DSH owns the settings document through `ctx.configForms` /
		* `ctx.settingsSchema`, so this adapter no longer exposes
		* `settings.describe` / `settings.mutate`: reads and writes ride the shared
		* mirror and its ordered write queue (see ./settings.ts). What remains here is
		* the provider directory and the two write faces the shared services do not
		* cover — credential records and endpoint interrogation.
		*
		* The adapter is deliberately thin: every method returns the official Remote
		* result directly (the carrier already folds transport faults into the error
		* branch), and `providers()` joins the configurable-provider directory with
		* live route state into rows the page can render without a second copy.
		* @param ctx - Cordis client context providing ctx.remote.
		*/
		function createModelApi(ctx) {
			const remote = ctx.remote;
			return {
				llm: {
					async providers() {
						const [registeredRes, declaredRes] = await Promise.all([remote.llm.listProviders(), remote.llm.listConfigurableProviders()]);
						if (!registeredRes.ok) return registeredRes;
						if (!declaredRes.ok) return declaredRes;
						const registered = registeredRes.value;
						const entries = declaredRes.value;
						const active = new Set(registered.map((provider) => provider.id));
						return {
							ok: true,
							value: entries.map((entry) => ({
								...entry,
								active: active.has(entry.provider)
							}))
						};
					},
					async discoverModels(input) {
						const { settingsNs = SETTINGS_NS, ...request } = input ?? {};
						return await remote.llm.discoverModels(settingsNs, request);
					}
				},
				credentials: {
					async describe(input) {
						return await remote.credentials.describe(input === void 0 ? [] : [...input]);
					},
					async set(input) {
						return await remote.credentials.set(input.ref, input.value);
					},
					async unset(input) {
						return await remote.credentials.unset(input.ref);
					}
				}
			};
		}
		// src/client/locales/en.ts
		const en = {
			nav: "Advanced Model Configuration",
			title: "Advanced Model Configuration",
			page: { summary: "Edit provider routes, model catalogs, and wire-compatibility switches" },
			refresh: "Refresh provider settings",
			addBuiltIn: "Add provider",
			addCustom: "Add custom provider",
			loading: "Loading model settings…",
			waiting: "Waiting for model adapters…",
			readOnly: "Settings storage is read-only. Editing is disabled.",
			builtInProviders: "Built-in model providers",
			customProviders: "Custom model providers",
			empty: "No llm-pi-ai providers are configured.",
			modelIndex: "Model {index}",
			overrideId: "Model override {id}",
			edit: "Edit",
			expand: "Expand",
			collapse: "Collapse",
			cancel: "Cancel",
			apply: "Apply",
			applying: "Saving…",
			reset: "Discard changes",
			confirmDelete: "Confirm delete",
			waitSeconds: "Wait {seconds}s",
			customTag: "Custom",
			builtInTag: "Built-in",
			immutableTag: "Built-in · cannot delete",
			deleteConfig: "Deleting removes this provider configuration.",
			deleteCredential: "Deleting removes this provider configuration and stored API key reference {ref}. Other providers sharing it will lose the key too.",
			connection: "Connection",
			capacityInput: "Capacity and input",
			reasoningCache: "Reasoning and cache",
			transportTimeout: "Transport and timeouts",
			headers: "Headers",
			retryPolicy: "Retry policy",
			modelCatalog: "Model catalog",
			catalogOverrides: "Built-in catalog overrides",
			catalogConflict: "A custom model catalog and model overrides cannot be enabled together.",
			providerRetry: "Provider retry policy",
			customHeaders: "Custom headers",
			customModels: "Custom model list",
			modelOverrides: "Model overrides",
			flowRetry: "Stream and retry",
			reasoningCapacity: "Reasoning and capacity",
			addProviderTitle: "Add provider",
			addCustomTitle: "Add custom provider",
			builtInProvider: "Built-in provider",
			noBuiltIn: "No built-in providers are available to add.",
			adding: "Adding…",
			creating: "Creating…",
			routeId: "Provider ID",
			routeInvalid: "Provider ID must start with a lowercase letter and contain only lowercase letters, numbers, and hyphens.",
			duplicateProvider: "This Provider ID already exists.",
			officialTitle: "DeepSeek Official",
			apiKeyStatus: "API key ({status})",
			configured: "configured",
			unconfigured: "not configured",
			summary: {
				label: "Configuration summary",
				providers: "Providers",
				credentials: "Configured credentials",
				models: "Custom models"
			},
			override: {
				inherited: "Inherited default",
				overridden: "Overridden",
				clear: "Reset to default"
			},
			changeBar: {
				label: "Unsaved changes",
				unsaved: "{count} unsaved changes",
				discard: "Discard",
				save: "Save",
				saving: "Saving…"
			},
			confirm: {
				deleteTitle: "Delete provider?",
				deleteDescription: "This removes the provider configuration. This cannot be undone.",
				credentialHint: "The stored API key reference {ref} will also be cleared. Other providers sharing it will lose the key too.",
				deleteAction: "Delete provider",
				cancel: "Cancel"
			},
			toast: {
				saved: "Configuration saved",
				providerDeleted: "Provider deleted",
				providerAdded: "Provider added",
				defaultsRestored: "Default model list restored",
				saveFailed: "Failed to save configuration",
				deleteFailed: "Failed to delete provider",
				addFailed: "Failed to add provider",
				restoreFailed: "Failed to restore the default model list"
			},
			error: {
				title: "Unable to load model configuration",
				description: "The provider directory or settings could not be read.",
				retry: "Retry"
			},
			emptyState: {
				title: "No model providers configured",
				description: "Add a built-in provider or a custom provider to get started.",
				action: "Add custom provider"
			},
			skeleton: { label: "Loading model configuration" },
			account: {
				title: "DeepSeek Account",
				description: "Uses your signed-in DeepSeek account. Requests authenticate through the account service instead of an API key.",
				authTitle: "Account authentication",
				authReadOnly: "Authentication is managed by the DeepSeek account sign-in. This route stores no API key and cannot set one here.",
				authBadge: "Account sign-in",
				catalogTitle: "Account model catalog",
				catalogDescription: "The model catalog is supplied by the account /models listing. Use model overrides to adjust individual models.",
				modelOverridesDescription: "Overrides are keyed by model ID and layered over the account listing and built-in catalog. Entries cannot set id or input.",
				overrideKeyPlaceholder: "Model ID",
				overridesEmpty: "No model overrides",
				addOverride: "Add model override",
				removeOverride: "Remove override",
				readOnly: "The model catalog follows the account listing and cannot be edited directly."
			},
			field: {
				routeId: "Provider ID",
				builtInProvider: "Built-in provider",
				models: "Model catalog",
				retryPolicy: "Retry policy",
				modelOverrides: "Model overrides",
				apiKeyEnv: "Credential reference",
				apiKey: "API key",
				api: "API protocol",
				baseURL: "API URL",
				displayName: "Display name",
				defaultContextWindow: "Default context window",
				defaultMaxTokens: "Default max output tokens",
				defaultInput: "Default input modalities",
				reasoning: "Default reasoning level",
				cacheRetention: "Prompt cache retention",
				thinkingBudgets: "Thinking token budgets",
				compat: "Route compatibility",
				transport: "Streaming transport",
				timeoutMs: "Request timeout (ms)",
				websocketConnectTimeoutMs: "WebSocket connect timeout (ms)",
				streamIdleTimeoutMs: "Stream idle timeout (ms)",
				thinking: "Thinking",
				reasoningEffort: "Reasoning effort",
				maxTokens: "Max output tokens",
				contextWindow: "Context window",
				name: "Display name",
				description: "Description",
				id: "Model ID",
				input: "Input modalities",
				inputModalities: "Input modalities",
				imagePixelBudget: "Image pixel budget",
				imageTargetBytes: "Image target bytes",
				maxRequestImageBytes: "Max request image bytes",
				maxRequestImages: "Max request images",
				requestImageBudgetCount: "Request image budget count",
				requestImagePixelBudget: "Request image pixel budget",
				requestImageMaxDimension: "Request image max dimension",
				requestImageMaxBytes: "Request image max bytes",
				maxRequestFilesBytes: "Max request files bytes",
				maxInlineRequestImageBytes: "Max inline request image bytes",
				maxImagesPerRequest: "Max images per request",
				imageOffloadByteQuantum: "Image offload byte quantum",
				inlineImageOffloadByteQuantum: "Inline image offload byte quantum",
				imageOffloadCountQuantum: "Image offload count quantum",
				modelsTimeoutMs: "Model listing timeout (ms)",
				modelsMaxAgeMs: "Model listing refresh interval (ms)",
				fileUploadConcurrency: "File upload concurrency",
				fileUploadMaxRetries: "File upload max retries",
				fileUploadRetryDelayMs: "File upload retry delay (ms)",
				filesApiTimeoutMs: "Files API timeout (ms)",
				fileExpiresAfterSeconds: "File expiry (seconds)",
				fileRefreshMarginSeconds: "File refresh margin (seconds)",
				fileQuotaCleanupBatch: "File quota cleanup batch",
				headers: "Headers",
				reasoningEfforts: "Reasoning effort mapping",
				modelCompat: "Model compatibility",
				initialDelayMs: "Initial delay (ms)",
				maxDelayMs: "Max delay (ms)",
				jitterRatio: "Jitter ratio",
				maxRetries: "Max retries",
				retryableCodes: "Retryable codes (comma-separated)",
				low: "Low",
				medium: "Medium",
				high: "High",
				minimal: "Minimal"
			},
			placeholder: {
				keepKey: "Leave blank to keep unchanged",
				credentialRef: "PROVIDER_API_KEY",
				providerId: "my-provider",
				displayName: "My Provider",
				officialBaseURL: "https://api.deepseek.com",
				apiKeyEnv: "PROVIDER_API_KEY",
				baseURL: "https://api.example.com/v1",
				baseURLGemini: "https://generativelanguage.googleapis.com/v1beta",
				deepseekURL: "https://api.deepseek.com",
				providerName: "My Provider",
				headerName: "Header name",
				headerValue: "Header value",
				wireValue: "Wire value",
				offWire: "Blank means off is supported",
				contextWindow: "256K",
				maxTokens: "32K",
				defaultContextWindow: "1M",
				defaultMaxTokens: "128K",
				officialDefaultContextWindow: "1M",
				officialMaxTokens: "256K",
				imagePixelBudget: "640K or low",
				imageTargetBytes: "2M",
				requestImageBudgetCount: "20",
				requestImagePixelBudget: "4M",
				requestImageMaxDimension: "2000",
				requestImageMaxBytes: "1M",
				maxRequestImages: "50",
				maxRequestImageBytes: "20M",
				maxRequestFilesBytes: "128M",
				maxInlineRequestImageBytes: "20M",
				maxImagesPerRequest: "600",
				imageOffloadByteQuantum: "64M",
				inlineImageOffloadByteQuantum: "10M",
				imageOffloadCountQuantum: "20",
				modelsTimeoutMs: "5000",
				modelsMaxAgeMs: "600000",
				fileUploadConcurrency: "3",
				fileUploadMaxRetries: "2",
				fileUploadRetryDelayMs: "500",
				filesApiTimeoutMs: "60000",
				fileExpiresAfterSeconds: "604800",
				fileRefreshMarginSeconds: "3600",
				fileQuotaCleanupBatch: "100"
			},
			text: "Text",
			image: "Image",
			unset: "Not set",
			auto: "Auto-detect",
			supported: "Supported",
			unsupported: "Unsupported",
			inheritCatalog: "Inherit model catalog",
			disableReasoning: "Disable reasoning",
			customMapping: "Custom mapping",
			none: "None",
			short: "Short",
			long: "Long",
			finiteRetry: "Limited retries",
			alwaysRetry: "Always retry",
			addHeader: "Add header",
			addEffort: "Add reasoning level",
			removeRow: "Remove row",
			addModel: "Add model",
			removeModel: "Remove model",
			addOverride: "Add catalog override",
			discover: "Fetch available models",
			discoverTitle: "Fetch available models",
			discoverDescription: "Fetch models from the upstream API. Confirming adds the selected models to the current model list; existing models are left unchanged.",
			discoverOverwrite: "Fetch models from the upstream API. {count} models already exist; confirming adds the selected models to the current model list.",
			discovering: "Fetching models from the upstream API…",
			searchModels: "Search model ID or name",
			selectFiltered: "Select all filtered results",
			existing: "Existing",
			chooseModels: "Select models",
			confirmModels: "Add {count} models",
			close: "Close",
			validation: {
				number: "{field} is invalid.",
				object: "{field} must be an object.",
				invalid: "{field} is invalid.",
				efforts: "Reasoning efforts must be false or a non-empty map.",
				effortsNeedsLevel: "Reasoning efforts must offer at least one level besides off.",
				modelId: "{index} has an invalid model ID.",
				modalities: "Input modalities are invalid.",
				retry: "Retry policy is invalid.",
				backoffOrder: "Initial delay cannot exceed max delay.",
				retryCodes: "Retryable codes must be non-empty, unique strings.",
				credentialRef: "Credential reference must be a valid environment variable name.",
				protocol: "API protocol is invalid.",
				geminiLevel: "Gemini accepts only minimal, low, medium, high, and xhigh reasoning levels; {level} is not one of them.",
				geminiValue: "Gemini resolves {level} through its thinking level map, so the wire value must be minimal, low, medium, high, or xhigh.",
				modalitiesRequired: "Default input modalities must be non-empty.",
				headers: "Headers are invalid.",
				reasoning: "Default reasoning level is invalid.",
				budgets: "Thinking budgets are invalid.",
				budgetLevel: "Thinking budgets do not support {level}.",
				cacheRetention: "Cache retention is invalid.",
				transport: "Transport is invalid.",
				models: "Model catalog must be an array.",
				duplicateModel: "Model ID {id} is duplicated.",
				overrides: "Model overrides must be an object.",
				catalogConflict: "Custom models and model overrides cannot both be enabled.",
				route: "Provider ID must start with a lowercase letter and contain only lowercase letters, numbers, and hyphens.",
				duplicateProvider: "This Provider ID already exists.",
				noBuiltIn: "No built-in providers are available to add.",
				quantumExceedsMax: "{field} cannot exceed its corresponding limit.",
				imageBudgetExceedsBytes: "Max request image bytes must allow at least 4 bytes per budgeted image.",
				midConvoToolsRequireSystemMessages: "Mid-conversation tool changes require mid-conversation system message support.",
				fileRefreshOrder: "File refresh margin must be less than file expiry.",
				textOnlyImageLimits: "Text-only models cannot declare image parameters.",
				thinkingDisabledReasoning: "Reasoning effort must be off when thinking is disabled.",
				writeConflict: "This configuration changed elsewhere. It has been reloaded; review and retry.",
				json: "Enter a valid JSON object.",
				accountModels: "The account route takes its model catalog from the account listing; remove models and use modelOverrides instead.",
				accountApiKey: "The account route authenticates through the DeepSeek account; apiKeyEnv is not configurable.",
				overrideIdForbidden: "Model override entries are keyed by model ID and cannot set id.",
				overrideInputForbidden: "Model override entries cannot set input; use inputModalities.",
				overrideKey: "Model override keys must be non-empty model IDs."
			},
			action: {
				delete: "Delete",
				cancel: "Cancel",
				confirmDelete: "Confirm delete",
				collapse: "Collapse",
				edit: "Edit",
				expand: "Expand",
				undo: "Discard changes",
				saving: "Saving…",
				apply: "Apply",
				creating: "Creating…",
				createProvider: "Add custom provider",
				adding: "Adding…",
				addProvider: "Add provider",
				refresh: "Refresh",
				addBuiltIn: "Add built-in provider",
				addCustom: "Add custom provider",
				retry: "Retry",
				save: "Save",
				discard: "Discard changes",
				close: "Close",
				confirm: "Confirm"
			},
			credential: {
				label: "API key ({status})",
				configured: "configured",
				notConfigured: "not configured",
				nativeConfigured: "native auth · {refs} set",
				nativeOAuth: "native auth · OAuth sign-in available",
				nativeMissing: "native auth · {refs} not detected",
				nativeNone: "native auth · no key required"
			},
			delete: {
				withCredential: "Deleting removes this provider configuration and stored API key reference {ref}. Other providers sharing it will lose the key too.",
				providerOnly: "Deleting removes this provider configuration."
			},
			listing: {
				title: "Model listing",
				following: "This catalog is the built-in one, so the route also follows the service model listing on the official endpoint.",
				customized: "This catalog replaces the built-in one, so the route no longer follows the service model listing. Restoring the defaults resumes it.",
				"not-applicable": "This route is not on the official endpoint, so no model listing is requested; catalog changes apply as edited.",
				restore: "Restore defaults"
			},
			group: {
				connection: "Connection",
				capacity: "Capacity and input",
				reasoning: "Reasoning and cache",
				transport: "Transport and timeouts",
				overrides: "Built-in catalog overrides",
				officialReasoning: "Reasoning and capacity",
				models: "Model catalog",
				vision: "Vision and files",
				flowRetry: "Stream and retry",
				official: "DeepSeek Official",
				account: "DeepSeek Account",
				builtIn: "Built-in providers",
				custom: "Custom providers",
				accountAuth: "Account authentication",
				accountCatalog: "Account model catalog"
			},
			option: {
				thinking: {
					off: "Off",
					minimal: "Minimal",
					low: "Low",
					medium: "Medium",
					high: "High",
					xhigh: "Extra high",
					max: "Max",
					enabled: "Enabled",
					disabled: "Disabled"
				},
				cache: {
					none: "None",
					short: "Short",
					long: "Long"
				},
				transport: {
					sse: "SSE",
					websocket: "WebSocket",
					"websocket-cached": "WebSocket cached",
					auto: "Auto"
				}
			},
			provider: {
				label: "Provider",
				custom: "Custom",
				builtIn: "Built-in",
				active: "Active",
				inactive: "Inactive",
				configured: "Configured",
				unconfigured: "Not configured",
				userAdded: "User added"
			},
			custom: { title: "Add custom provider" },
			builtin: { title: "Add provider" },
			official: {
				title: "DeepSeek Official",
				fixed: "Built-in · cannot delete",
				description: "Built-in DeepSeek API route authenticated with an API key."
			},
			controls: {
				field: { override: "{label}: override inherited value" },
				select: {
					unset: "Not set",
					auto: "Auto-detect"
				},
				protocol: {
					label: "API protocol",
					"openai-completions": "OpenAI Completions",
					"openai-responses": "OpenAI Responses",
					"anthropic-messages": "Anthropic Messages",
					"google-generative-ai": "Gemini API"
				},
				modality: {
					text: "Text",
					image: "Image"
				},
				reasoningLevel: {
					off: "Off",
					minimal: "Minimal",
					low: "Low",
					medium: "Medium",
					high: "High",
					xhigh: "Extra high",
					max: "Max"
				},
				keyValue: {
					remove: "Remove row",
					headers: {
						keyPlaceholder: "Header name",
						valuePlaceholder: "Header value",
						add: "Add header"
					},
					efforts: {
						valuePlaceholder: "Wire value",
						offValuePlaceholder: "Blank means off is supported",
						add: "Add reasoning level"
					}
				},
				compat: {
					title: "Compatibility settings",
					configuredCount: "{count} configured",
					thinkingFormat: "Thinking format",
					supportsReasoningEffort: "reasoning_effort support",
					supportsDeveloperRole: "developer role support",
					supportsStore: "store parameter support",
					supportsUsageInStreaming: "Stream usage tracking support",
					supportsFinishReason: "Stream finish_reason support",
					maxTokensField: "Max tokens field",
					requiresToolResultName: "Tool results require name",
					requiresAssistantAfterToolResult: "Assistant message required after tool result",
					requiresNonNullAssistantContent: "Non-null content required on assistant messages",
					requiresToolsWithToolHistory: "Include empty tools array with tool history",
					requiresThinkingAsText: "Thinking content required as text",
					requiresReasoningContentOnAssistantMessages: "reasoning_content required on replayed messages",
					supportsThinkingTokenBudget: "thinking_token_budget support",
					thinkingTokenBudgetField: "Thinking token budget field",
					vllmPriority: "vLLM scheduler priority",
					vllmPriorityPlaceholder: "e.g. 0 (integer, lower runs earlier)",
					supportsStrictMode: "Strict tool mode support",
					supportsMaxOutputTokens: "max_output_tokens support",
					thinkingConfig: "Thinking configuration",
					requiresToolCallId: "Tool calls require id",
					cacheControlFormat: "Prompt cache marker format",
					promptCacheKeyMode: "Prompt cache key mode",
					supportsLongCacheRetention: "Long cache retention support",
					supportsEagerToolInputStreaming: "Eager tool input streaming support",
					supportsCacheControlOnTools: "Cache control on tools support",
					supportsTemperature: "temperature parameter support",
					forceAdaptiveThinking: "Force adaptive thinking",
					allowEmptySignature: "Allow empty thinking signature",
					supportsStrictTools: "Strict tools support",
					supportsMessageThreads: "Message threads support",
					supportsMidConvoSystemMessages: "Mid-conversation system messages support",
					supportsMidConvoToolChanges: "Mid-conversation tool changes support",
					chatTemplateKwargs: "Chat template kwargs",
					chatTemplateKwargsPlaceholder: "{\"enable_thinking\": {\"$var\": \"thinking.enabled\"}}",
					chatTemplateArgs: "Chat template args",
					chatTemplateArgsPlaceholder: "{\"thinking_budget\": {\"$var\": \"thinking.budget\"}}"
				},
				thinkingConfig: {
					level: "Level",
					budget: "Token budget"
				},
				thinkingFormat: {
					openai: "OpenAI",
					deepseek: "DeepSeek",
					openrouter: "OpenRouter",
					together: "Together",
					baseten: "Baseten",
					zai: "ZAI",
					qwen: "Qwen",
					"chat-template": "Chat Template",
					"qwen-chat-template": "Qwen Chat Template",
					"string-thinking": "String thinking",
					"ant-ling": "Ant Ling"
				},
				maxTokensField: {
					max_tokens: "max_tokens",
					max_completion_tokens: "max_completion_tokens"
				},
				thinkingTokenBudgetField: {
					thinking_token_budget: "thinking_token_budget",
					thinking_budget: "thinking_budget",
					thinking_budget_tokens: "thinking_budget_tokens"
				},
				cacheControlFormat: { anthropic: "Anthropic" },
				promptCacheKeyMode: {
					auto: "Auto",
					enabled: "Enabled",
					disabled: "Disabled"
				},
				boolean: {
					supported: "Supported",
					unsupported: "Unsupported"
				},
				retry: {
					modeLabel: "Retry mode",
					mode: {
						normal: "Limited retries",
						always: "Always retry"
					},
					maxRetries: "Max retries",
					retryableCodes: "Retryable codes (comma-separated)",
					initialDelayMs: "Initial delay (ms)",
					maxDelayMs: "Max delay (ms)",
					jitterRatio: "Jitter ratio"
				}
			},
			models: {
				summary: "{count} models",
				summaryEmpty: "No models",
				empty: "No models configured",
				overridesEmpty: "No model overrides",
				readonlyCatalog: "The model catalog follows the account listing.",
				field: {
					id: "Model ID",
					name: "Display name",
					description: "Description",
					contextWindow: "Context window",
					maxTokens: "Max output tokens",
					input: "Input modalities",
					inputModalities: "Input modalities",
					imagePixelBudget: "Image pixel budget",
					imageTargetBytes: "Image target bytes",
					systemPromptUpdate: "System prompt update",
					toolUpdate: "Tool update mode",
					reasoningEfforts: "Reasoning effort mapping",
					compat: "Model compatibility"
				},
				systemPromptUpdate: {
					default: "Default (first system message)",
					inHistory: "Latest message (in-history)"
				},
				toolUpdate: {
					default: "Default (full tool list every request)",
					inHistory: "In-history (removals applied)",
					additionOnly: "Addition-only (defer_loading)"
				},
				reasoning: {
					inherit: "Inherit model catalog",
					disabled: "Disable reasoning",
					custom: "Custom mapping",
					customCount: "Custom ({count} levels)"
				},
				discovery: {
					cancel: "Cancel",
					confirm: "Add {count} models",
					pickRequired: "Select models",
					title: "Fetch available models",
					close: "Close",
					description: "Fetch models from the upstream API. Confirming adds the selected models to the current model list; existing models are left unchanged.",
					loading: "Fetching models from the upstream API…",
					searchPlaceholder: "Search model ID or name",
					searchLabel: "Search models",
					selectFiltered: "Select all filtered results",
					existing: "Existing",
					contextWindow: "Context {value}",
					maxTokens: "Output cap {value}",
					inputModalities: "Input: {value}",
					open: "Fetch available models"
				},
				override: { idPlaceholder: "Built-in model ID" },
				item: { fallback: "Model {index}" },
				action: {
					clone: "Clone model",
					remove: "Remove model",
					addOverride: "Add catalog override",
					add: "Add model",
					cloneTooltip: "Duplicate model",
					removeTooltip: "Delete model",
					expand: "Expand model list",
					collapse: "Collapse model list",
					removeOverride: "Remove override"
				}
			}
		};
		// src/client/locales/zh.ts
		/**
		* Simplified Chinese copy. Typed against the English dictionary's shape, so a
		* key missing from either language is a compile error.
		*/
		const zh = {
			nav: "模型高级配置",
			title: "模型高级配置",
			page: { summary: "编辑供应商路由、模型目录与协议兼容性开关" },
			refresh: "刷新 Provider 配置",
			addBuiltIn: "添加提供方",
			addCustom: "添加自定义提供方",
			loading: "正在读取模型配置…",
			waiting: "正在等待模型适配器…",
			readOnly: "当前设置存储为只读，编辑控件已禁用。",
			builtInProviders: "内置模型提供商",
			customProviders: "自定义模型提供商",
			empty: "尚未配置 llm-pi-ai Provider。",
			modelIndex: "模型 {index}",
			overrideId: "模型覆盖 {id}",
			edit: "编辑",
			expand: "展开",
			collapse: "收起",
			cancel: "取消",
			apply: "应用",
			applying: "保存中…",
			reset: "撤销更改",
			confirmDelete: "确认删除",
			waitSeconds: "请等待 {seconds} 秒",
			customTag: "自定义",
			builtInTag: "内置",
			immutableTag: "内置 · 不可删除",
			deleteConfig: "删除将移除此 Provider 的配置。",
			deleteCredential: "删除将移除此 Provider 的配置，并清除已存储的 API 密钥引用 {ref}。若其他 Provider 也使用该引用，其密钥同样会被移除。",
			connection: "连接",
			capacityInput: "容量与输入",
			reasoningCache: "推理与缓存",
			transportTimeout: "传输与超时",
			headers: "请求头",
			retryPolicy: "重试策略",
			modelCatalog: "模型目录",
			catalogOverrides: "内置目录局部覆盖",
			catalogConflict: "自定义模型目录启用时，不能同时保存模型覆盖。",
			providerRetry: "Provider 重试策略",
			customHeaders: "自定义请求头",
			customModels: "自定义模型列表",
			modelOverrides: "模型覆盖",
			flowRetry: "流与重试",
			reasoningCapacity: "推理与容量",
			addProviderTitle: "添加提供方",
			addCustomTitle: "添加自定义提供方",
			builtInProvider: "内置提供方",
			noBuiltIn: "没有可添加的内置提供方。",
			adding: "添加中…",
			creating: "创建中…",
			routeId: "Provider ID",
			routeInvalid: "Provider ID 需以小写字母开头，只能包含小写字母、数字和短横线。",
			duplicateProvider: "该 Provider ID 已存在。",
			officialTitle: "DeepSeek 官方",
			apiKeyStatus: "API 密钥（{status}）",
			configured: "已配置",
			unconfigured: "未配置",
			summary: {
				label: "配置概览",
				providers: "提供商",
				credentials: "已配置凭据",
				models: "自定义模型"
			},
			override: {
				inherited: "继承默认",
				overridden: "已覆盖",
				clear: "恢复默认"
			},
			changeBar: {
				label: "未保存更改",
				unsaved: "有 {count} 项未保存更改",
				discard: "放弃",
				save: "保存",
				saving: "保存中…"
			},
			confirm: {
				deleteTitle: "删除提供商？",
				deleteDescription: "此操作将移除该提供商配置，且无法撤销。",
				credentialHint: "已存储的 API 密钥引用 {ref} 也将被清除。若其他提供商也使用该引用，其密钥同样会被移除。",
				deleteAction: "删除提供商",
				cancel: "取消"
			},
			toast: {
				saved: "已保存配置",
				providerDeleted: "已删除提供商",
				providerAdded: "已添加提供商",
				defaultsRestored: "已恢复默认模型列表",
				saveFailed: "保存配置失败",
				deleteFailed: "删除提供商失败",
				addFailed: "添加提供商失败",
				restoreFailed: "恢复默认模型列表失败"
			},
			error: {
				title: "无法加载模型配置",
				description: "无法读取提供商目录或设置。",
				retry: "重试"
			},
			emptyState: {
				title: "尚未配置模型提供商",
				description: "添加内置提供商或自定义提供商以开始配置。",
				action: "添加自定义提供商"
			},
			skeleton: { label: "正在加载模型配置" },
			account: {
				title: "DeepSeek 账号",
				description: "使用已登录的 DeepSeek 账号。请求通过账号服务认证，而不是 API 密钥。",
				authTitle: "账号认证",
				authReadOnly: "认证由 DeepSeek 账号登录管理。此路由不存储 API 密钥，也无法在此设置。",
				authBadge: "账号登录",
				catalogTitle: "账号模型目录",
				catalogDescription: "模型目录由账号 /models 列表提供。如需调整单个模型，请使用模型覆盖。",
				modelOverridesDescription: "模型覆盖以模型 ID 为键，叠加在账号列表与内置目录之上。条目不能设置 id 或 input。",
				overrideKeyPlaceholder: "模型 ID",
				overridesEmpty: "尚未添加模型覆盖",
				addOverride: "添加模型覆盖",
				removeOverride: "移除模型覆盖",
				readOnly: "模型目录跟随账号列表，无法直接编辑。"
			},
			field: {
				routeId: "Provider ID",
				builtInProvider: "内置提供方",
				models: "模型目录",
				retryPolicy: "重试策略",
				modelOverrides: "模型覆盖",
				apiKeyEnv: "凭据引用",
				apiKey: "API 密钥",
				api: "API 协议",
				baseURL: "API 地址",
				displayName: "显示名称",
				defaultContextWindow: "默认上下文窗口",
				defaultMaxTokens: "默认最大输出 token",
				defaultInput: "默认输入模态",
				reasoning: "默认推理档位",
				cacheRetention: "提示缓存保留",
				thinkingBudgets: "思考 token 预算",
				compat: "路由兼容性",
				transport: "流式传输",
				timeoutMs: "请求超时 ms",
				websocketConnectTimeoutMs: "WebSocket 连接超时 ms",
				streamIdleTimeoutMs: "流空闲超时 ms",
				thinking: "思考",
				reasoningEffort: "推理档位",
				maxTokens: "最大输出 token",
				contextWindow: "上下文窗口",
				name: "显示名称",
				description: "描述",
				id: "模型 ID",
				input: "输入模态",
				inputModalities: "输入模态",
				imagePixelBudget: "单图像素预算",
				imageTargetBytes: "单图目标字节",
				maxRequestImageBytes: "请求图片最大载荷（字节）",
				maxRequestImages: "单请求最大图片张数",
				requestImageBudgetCount: "请求图片预算张数",
				requestImagePixelBudget: "单图像素预算",
				requestImageMaxDimension: "请求图片最大边长（像素）",
				requestImageMaxBytes: "单图最大字节",
				maxRequestFilesBytes: "请求文件最大字节",
				maxInlineRequestImageBytes: "内联图片最大字节",
				maxImagesPerRequest: "单请求最大图片数",
				imageOffloadByteQuantum: "文件图片移除步长（字节）",
				inlineImageOffloadByteQuantum: "内联图片移除步长（字节）",
				imageOffloadCountQuantum: "图片移除步长（张数）",
				modelsTimeoutMs: "模型列表超时 ms",
				modelsMaxAgeMs: "模型列表刷新间隔 ms",
				fileUploadConcurrency: "文件上传并发数",
				fileUploadMaxRetries: "文件上传最大重试次数",
				fileUploadRetryDelayMs: "文件上传重试延迟 ms",
				filesApiTimeoutMs: "文件 API 超时 ms",
				fileExpiresAfterSeconds: "上传文件有效期（秒）",
				fileRefreshMarginSeconds: "文件提前刷新时间（秒）",
				fileQuotaCleanupBatch: "配额回收清理数量",
				headers: "请求头",
				reasoningEfforts: "推理档位映射",
				modelCompat: "模型兼容性",
				initialDelayMs: "初始延迟 ms",
				maxDelayMs: "最大延迟 ms",
				jitterRatio: "抖动比例",
				maxRetries: "最大重试次数",
				retryableCodes: "可重试错误码（逗号分隔）",
				low: "低",
				medium: "中",
				high: "高",
				minimal: "最小"
			},
			placeholder: {
				keepKey: "留空保持不变",
				credentialRef: "PROVIDER_API_KEY",
				providerId: "my-provider",
				displayName: "My Provider",
				officialBaseURL: "https://api.deepseek.com",
				apiKeyEnv: "PROVIDER_API_KEY",
				baseURL: "https://api.example.com/v1",
				baseURLGemini: "https://generativelanguage.googleapis.com/v1beta",
				deepseekURL: "https://api.deepseek.com",
				providerName: "My Provider",
				headerName: "请求头名称",
				headerValue: "请求头值",
				wireValue: "Wire 值",
				offWire: "留空表示仅支持关闭推理",
				contextWindow: "256K",
				maxTokens: "32K",
				defaultContextWindow: "1M",
				defaultMaxTokens: "128K",
				officialDefaultContextWindow: "1M",
				officialMaxTokens: "256K",
				imagePixelBudget: "640K 或 low",
				imageTargetBytes: "2M",
				requestImageBudgetCount: "20",
				requestImagePixelBudget: "4M",
				requestImageMaxDimension: "2000",
				requestImageMaxBytes: "1M",
				maxRequestImages: "50",
				maxRequestImageBytes: "20M",
				maxRequestFilesBytes: "128M",
				maxInlineRequestImageBytes: "20M",
				maxImagesPerRequest: "600",
				imageOffloadByteQuantum: "64M",
				inlineImageOffloadByteQuantum: "10M",
				imageOffloadCountQuantum: "20",
				modelsTimeoutMs: "5000",
				modelsMaxAgeMs: "600000",
				fileUploadConcurrency: "3",
				fileUploadMaxRetries: "2",
				fileUploadRetryDelayMs: "500",
				filesApiTimeoutMs: "60000",
				fileExpiresAfterSeconds: "604800",
				fileRefreshMarginSeconds: "3600",
				fileQuotaCleanupBatch: "100"
			},
			text: "文本",
			image: "图片",
			unset: "未设置",
			auto: "自动检测",
			supported: "支持",
			unsupported: "不支持",
			inheritCatalog: "继承模型目录",
			disableReasoning: "禁用推理",
			customMapping: "自定义映射",
			none: "不保留",
			short: "短期",
			long: "长期",
			finiteRetry: "有限重试",
			alwaysRetry: "始终重试",
			addHeader: "添加请求头",
			addEffort: "添加推理档位",
			removeRow: "移除该行",
			addModel: "添加模型",
			removeModel: "移除模型",
			addOverride: "添加目录覆盖",
			discover: "获取可用模型",
			discoverTitle: "获取可用模型",
			discoverDescription: "从上游 API 获取模型列表。确认后将把选中的模型添加到现有模型配置，已有模型保持不变。",
			discoverOverwrite: "从上游 API 获取模型列表。当前已有 {count} 个模型，确认后将把选中的模型添加到现有模型配置。",
			discovering: "正在从上游 API 获取模型…",
			searchModels: "搜索模型 ID 或名称",
			selectFiltered: "全选当前过滤结果",
			existing: "已存在",
			chooseModels: "请选择模型",
			confirmModels: "确认添加 {count} 个模型",
			close: "关闭",
			validation: {
				number: "{field}无效。",
				object: "{field}必须为对象。",
				invalid: "{field}无效。",
				efforts: "推理档位映射必须为 false 或非空映射。",
				effortsNeedsLevel: "推理档位至少需要一个 off 以外的档位。",
				modelId: "{index}的模型 ID 无效。",
				modalities: "输入模态无效。",
				retry: "重试策略无效。",
				backoffOrder: "初始延迟不能大于最大延迟。",
				retryCodes: "可重试错误码必须为非空且不重复的字符串列表。",
				credentialRef: "凭据引用必须是有效的环境变量名。",
				protocol: "API 协议无效。",
				geminiLevel: "Gemini 仅接受 minimal、low、medium、high、xhigh 五档推理等级，{level} 不在其中。",
				geminiValue: "Gemini 会通过 thinking level 映射解析 {level}，其线值必须是 minimal、low、medium、high 或 xhigh。",
				modalitiesRequired: "默认输入模态必须为非空列表。",
				headers: "请求头无效。",
				reasoning: "默认推理档位无效。",
				budgets: "思考 token 预算无效。",
				budgetLevel: "思考 token 预算不支持 {level}。",
				cacheRetention: "提示缓存保留选项无效。",
				transport: "流式传输选项无效。",
				models: "模型目录必须为数组。",
				duplicateModel: "模型 ID {id} 重复。",
				overrides: "模型覆盖必须为对象。",
				catalogConflict: "自定义模型目录与模型覆盖不能同时启用。",
				route: "Provider ID 需以小写字母开头，只能包含小写字母、数字和短横线。",
				duplicateProvider: "该 Provider ID 已存在。",
				noBuiltIn: "没有可添加的内置提供方。",
				quantumExceedsMax: "{field}不能超过对应的上限。",
				imageBudgetExceedsBytes: "请求图片最大载荷必须为每张预算图片留出至少 4 字节。",
				midConvoToolsRequireSystemMessages: "启用对话中工具变更时，必须同时支持对话中系统消息。",
				fileRefreshOrder: "文件提前刷新时间必须小于文件有效期。",
				textOnlyImageLimits: "纯文本模型不能设置图片参数。",
				thinkingDisabledReasoning: "禁用思考时推理档位只能为 off。",
				writeConflict: "配置已被其他编辑修改，已重新读取，请确认后重试。",
				json: "请输入合法的 JSON 对象。",
				accountModels: "账号路由的模型目录由账号列表提供；请移除 models 并改用 modelOverrides。",
				accountApiKey: "账号路由通过 DeepSeek 账号认证，不能配置 apiKeyEnv。",
				overrideIdForbidden: "模型覆盖条目以模型 ID 为键，不能设置 id。",
				overrideInputForbidden: "模型覆盖条目不能设置 input，请使用 inputModalities。",
				overrideKey: "模型覆盖的键必须是非空模型 ID。"
			},
			action: {
				delete: "删除",
				cancel: "取消",
				confirmDelete: "确认删除",
				collapse: "收起",
				edit: "编辑",
				expand: "展开",
				undo: "撤销更改",
				saving: "保存中…",
				apply: "应用",
				creating: "创建中…",
				createProvider: "添加自定义提供方",
				adding: "添加中…",
				addProvider: "添加提供方",
				refresh: "刷新",
				addBuiltIn: "添加内置提供商",
				addCustom: "添加自定义提供商",
				retry: "重试",
				save: "保存",
				discard: "放弃更改",
				close: "关闭",
				confirm: "确认"
			},
			credential: {
				label: "API 密钥（{status}）",
				configured: "已配置",
				notConfigured: "未配置",
				nativeConfigured: "原生认证 · {refs} 已设置",
				nativeOAuth: "原生认证 · 可用 OAuth 登录",
				nativeMissing: "原生认证 · 未检测到 {refs}",
				nativeNone: "原生认证 · 无需密钥"
			},
			delete: {
				withCredential: "删除将移除此 Provider 的配置，并清除已存储的 API 密钥引用 {ref}。若其他 Provider 也使用该引用，其密钥同样会被移除。",
				providerOnly: "删除将移除此 Provider 的配置。"
			},
			listing: {
				title: "模型列表",
				following: "当前目录即内置目录，因此在官方端点上该路由会同时跟随服务的模型列表。",
				customized: "当前目录已替换内置目录，该路由不再跟随服务的模型列表；恢复默认即可重新跟随。",
				"not-applicable": "该路由不在官方端点上，不会请求模型列表；目录改动按你填写的内容生效。",
				restore: "恢复默认"
			},
			group: {
				connection: "连接",
				capacity: "容量与输入",
				reasoning: "推理与缓存",
				transport: "传输与超时",
				overrides: "内置目录局部覆盖",
				officialReasoning: "推理与容量",
				models: "模型目录",
				vision: "视觉与文件",
				flowRetry: "流与重试",
				official: "DeepSeek 官方",
				account: "DeepSeek 账号",
				builtIn: "内置提供商",
				custom: "自定义提供商",
				accountAuth: "账号认证",
				accountCatalog: "账号模型目录"
			},
			option: {
				thinking: {
					off: "关闭",
					minimal: "最小",
					low: "低",
					medium: "中",
					high: "高",
					xhigh: "超高",
					max: "最大",
					enabled: "启用",
					disabled: "禁用"
				},
				cache: {
					none: "不保留",
					short: "短期",
					long: "长期"
				},
				transport: {
					sse: "SSE",
					websocket: "WebSocket",
					"websocket-cached": "WebSocket 缓存",
					auto: "自动"
				}
			},
			provider: {
				label: "Provider",
				custom: "自定义",
				builtIn: "内置",
				active: "已启用",
				inactive: "未启用",
				configured: "已配置",
				unconfigured: "未配置",
				userAdded: "用户添加"
			},
			custom: { title: "添加自定义提供方" },
			builtin: { title: "添加提供方" },
			official: {
				title: "DeepSeek 官方",
				fixed: "内置 · 不可删除",
				description: "使用 API 密钥认证的内置 DeepSeek API 路由。"
			},
			controls: {
				field: { override: "{label}：覆盖继承值" },
				select: {
					unset: "未设置",
					auto: "自动检测"
				},
				protocol: {
					label: "API 协议",
					"openai-completions": "OpenAI Completions",
					"openai-responses": "OpenAI Responses",
					"anthropic-messages": "Anthropic Messages",
					"google-generative-ai": "Gemini API"
				},
				modality: {
					text: "文本",
					image: "图片"
				},
				reasoningLevel: {
					off: "关闭",
					minimal: "最小",
					low: "低",
					medium: "中",
					high: "高",
					xhigh: "超高",
					max: "最大"
				},
				keyValue: {
					remove: "移除该行",
					headers: {
						keyPlaceholder: "请求头名称",
						valuePlaceholder: "请求头值",
						add: "添加请求头"
					},
					efforts: {
						valuePlaceholder: "Wire 值",
						offValuePlaceholder: "留空表示仅支持关闭推理",
						add: "添加推理档位"
					}
				},
				compat: {
					title: "兼容性设置",
					configuredCount: "已配置 {count} 项",
					thinkingFormat: "思考格式",
					supportsReasoningEffort: "reasoning_effort 参数支持",
					supportsDeveloperRole: "developer 角色支持",
					supportsStore: "store 参数支持",
					supportsUsageInStreaming: "流式 usage 统计支持",
					supportsFinishReason: "流式 finish_reason 支持",
					maxTokensField: "输出上限字段",
					requiresToolResultName: "工具结果必须带 name",
					requiresAssistantAfterToolResult: "工具结果后必须跟 assistant 消息",
					requiresNonNullAssistantContent: "assistant 消息禁止 null 内容",
					requiresToolsWithToolHistory: "包含工具历史时必须发送空 tools 数组",
					requiresThinkingAsText: "思考内容必须以文本标签传输",
					requiresReasoningContentOnAssistantMessages: "回放消息必须带 reasoning_content",
					supportsThinkingTokenBudget: "thinking_token_budget 思考预算支持",
					thinkingTokenBudgetField: "思考预算字段名",
					vllmPriority: "vLLM 调度优先级",
					vllmPriorityPlaceholder: "例如 0（整数，越小优先级越高）",
					supportsStrictMode: "严格工具模式 (strict) 支持",
					supportsMaxOutputTokens: "max_output_tokens 参数支持",
					thinkingConfig: "思考配置",
					requiresToolCallId: "工具调用必须携带 id",
					cacheControlFormat: "Prompt Cache 标记格式",
					promptCacheKeyMode: "prompt_cache_key 发送模式",
					supportsLongCacheRetention: "长期提示词缓存支持",
					supportsEagerToolInputStreaming: "逐工具输入流式传输支持",
					supportsCacheControlOnTools: "工具定义 cache_control 支持",
					supportsTemperature: "temperature 参数支持",
					forceAdaptiveThinking: "强制开启自适应思考",
					allowEmptySignature: "允许空思考签名",
					supportsStrictTools: "严格工具 Schema 支持",
					supportsMessageThreads: "消息线程续传支持",
					supportsMidConvoSystemMessages: "对话中系统消息支持",
					supportsMidConvoToolChanges: "对话中工具变更支持",
					chatTemplateKwargs: "Chat 模板关键字参数",
					chatTemplateKwargsPlaceholder: "{\"enable_thinking\": {\"$var\": \"thinking.enabled\"}}",
					chatTemplateArgs: "Chat 模板参数",
					chatTemplateArgsPlaceholder: "{\"thinking_budget\": {\"$var\": \"thinking.budget\"}}"
				},
				thinkingConfig: {
					level: "档位",
					budget: "Token 预算"
				},
				thinkingFormat: {
					openai: "OpenAI",
					deepseek: "DeepSeek",
					openrouter: "OpenRouter",
					together: "Together",
					baseten: "Baseten",
					zai: "ZAI",
					qwen: "Qwen",
					"chat-template": "Chat Template",
					"qwen-chat-template": "Qwen Chat Template",
					"string-thinking": "String thinking",
					"ant-ling": "Ant Ling"
				},
				maxTokensField: {
					max_tokens: "max_tokens",
					max_completion_tokens: "max_completion_tokens"
				},
				thinkingTokenBudgetField: {
					thinking_token_budget: "thinking_token_budget",
					thinking_budget: "thinking_budget",
					thinking_budget_tokens: "thinking_budget_tokens"
				},
				cacheControlFormat: { anthropic: "Anthropic" },
				promptCacheKeyMode: {
					auto: "自动",
					enabled: "启用",
					disabled: "禁用"
				},
				boolean: {
					supported: "支持",
					unsupported: "不支持"
				},
				retry: {
					modeLabel: "重试模式",
					mode: {
						normal: "有限重试",
						always: "始终重试"
					},
					maxRetries: "最大重试次数",
					retryableCodes: "可重试错误码（逗号分隔）",
					initialDelayMs: "初始延迟 ms",
					maxDelayMs: "最大延迟 ms",
					jitterRatio: "抖动比例"
				}
			},
			models: {
				summary: "{count} 个模型",
				summaryEmpty: "暂无模型",
				empty: "尚未配置模型",
				overridesEmpty: "尚未添加模型覆盖",
				readonlyCatalog: "模型目录跟随账号列表。",
				field: {
					id: "模型 ID",
					name: "显示名称",
					description: "描述",
					contextWindow: "上下文窗口",
					maxTokens: "最大输出 token",
					input: "输入模态",
					inputModalities: "输入模态",
					imagePixelBudget: "单图像素预算",
					imageTargetBytes: "单图目标字节",
					systemPromptUpdate: "系统提示词更新方式",
					toolUpdate: "工具列表更新方式",
					reasoningEfforts: "推理档位映射",
					compat: "模型兼容性"
				},
				systemPromptUpdate: {
					default: "默认（首条生效）",
					inHistory: "最新条生效（in-history）"
				},
				toolUpdate: {
					default: "默认（每次请求完整工具列表）",
					inHistory: "in-history（按序读取移除）",
					additionOnly: "仅新增（addition-only / defer_loading）"
				},
				reasoning: {
					inherit: "继承模型目录",
					disabled: "禁用推理",
					custom: "自定义映射",
					customCount: "自定义 ({count} 档)"
				},
				discovery: {
					cancel: "取消",
					confirm: "确认添加 {count} 个模型",
					pickRequired: "请选择模型",
					title: "获取可用模型",
					close: "关闭",
					description: "从上游 API 获取模型列表。确认后将把选中的模型添加到现有模型配置，已有模型保持不变。",
					loading: "正在从上游 API 获取模型…",
					searchPlaceholder: "搜索模型 ID 或名称",
					searchLabel: "搜索模型",
					selectFiltered: "全选当前过滤结果",
					existing: "已存在",
					contextWindow: "上下文 {value}",
					maxTokens: "输出上限 {value}",
					inputModalities: "输入：{value}",
					open: "获取可用模型"
				},
				override: { idPlaceholder: "内置模型 ID" },
				item: { fallback: "模型 {index}" },
				action: {
					clone: "克隆模型",
					remove: "移除模型",
					addOverride: "添加目录覆盖",
					add: "添加模型",
					cloneTooltip: "复制模型",
					removeTooltip: "删除模型",
					expand: "展开模型列表",
					collapse: "收起模型列表",
					removeOverride: "移除模型覆盖"
				}
			}
		};
		// src/client/locales/index.ts
		function flattenDictionary(source, prefix = "", result = {}) {
			for (const [key, value] of Object.entries(source)) {
				const path = prefix ? `${prefix}.${key}` : key;
				if (value !== null && typeof value === "object" && !Array.isArray(value)) flattenDictionary(value, path, result);
				else result[path] = String(value);
			}
			return result;
		}
		/**
		* Substitute `{name}` placeholders in one template.
		* @param template - dictionary text.
		* @param params - values keyed by placeholder name.
		* @returns the interpolated text.
		*/
		function interpolate(template, params) {
			if (params === void 0) return template;
			let text = template;
			for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value));
			return text;
		}
		const english = flattenDictionary(en);
		/**
		* Pure English fallback translator. Non-React modules default to this when no
		* active-language translator is passed; the page passes its own `t` from the
		* i18n context. It reads a fixed dictionary, so there is no module-level
		* mutable translator singleton.
		*/
		const translateEnglish = (key, params) => interpolate(english[key] ?? key, params);
		// src/client/i18n.tsx
		/**
		* React Context for the page's translator.
		*
		* The old module-level `let translate` singleton is gone: the active-language
		* translator is installed once by the provider at the page boundary, and every
		* component reads it through `useI18n()`. Non-React modules accept an optional
		* `Translator` parameter and fall back to the pure English lookup, so nothing
		* mutates shared translation state.
		*/
		const I18nContext = react.createContext(translateEnglish);
		/**
		* Provide one translator to the page subtree.
		* @param props - the translator and children.
		* @returns the context provider.
		*/
		function I18nProvider({ translator, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(I18nContext.Provider, {
				value: translator,
				children
			});
		}
		/**
		* Read the active translator. Outside a provider this returns the pure English
		* lookup, which renders dictionary keys verbatim when a key is missing.
		* @returns the translator as `t`.
		*/
		function useI18n() {
			return { t: react.useContext(I18nContext) };
		}
		// src/client/credential-status.ts
		/**
		* Describe the credential posture of one route.
		*
		* The configurable-provider directory exposes the authentication a route
		* performs without any profile credential (`nativeAuth`), so a keyless route
		* must not read as "missing a key": its environment references and OAuth
		* availability are the real answer.
		* This lives outside the control that renders it because the policy is the part
		* with branches worth testing, and a control file cannot be imported without a
		* React runtime.
		* @param nativeAuth - the route's native authentication, when it declares one.
		* @param checks - redacted state per environment reference.
		* @param hasNamedRef - whether the profile names an `apiKeyEnv` itself.
		* @param namedRef - the reference the profile names, or the derived default.
		* @param t - translator for the active language; defaults to English.
		* @returns the status text shown beside the key input.
		*/
		function credentialStatus(nativeAuth, checks, hasNamedRef, namedRef, t = translateEnglish) {
			if (hasNamedRef || nativeAuth === void 0) return checks?.[namedRef]?.configured === true ? t("credential.configured") : t("credential.notConfigured");
			const present = nativeAuth.env.filter((name) => checks?.[name]?.configured === true);
			if (present.length > 0) return t("credential.nativeConfigured", { refs: present.join(", ") });
			if (nativeAuth.oauth) return t("credential.nativeOAuth");
			if (nativeAuth.env.length === 0) return t("credential.nativeNone");
			return t("credential.nativeMissing", { refs: nativeAuth.env.join(", ") });
		}
		/**
		* Merge the page's batched checks with one field's own single-reference read.
		* The field wins for its own reference: it read that value most recently.
		* @param checks - checks the page batched.
		* @param keyRef - the reference this field asked about.
		* @param own - the field's own read, when it has one.
		* @returns the merged map.
		*/
		function mergeCredentialChecks(checks, keyRef, own) {
			const merged = { ...checks ?? {} };
			if (own !== void 0) merged[keyRef] = own;
			return merged;
		}
		// src/client/ui/z-index.ts
		/** Stacking layers for document-portal overlays. */
		const Z_INDEX = {
			MODAL: 1e3,
			TOAST: 1200
		};
		// src/client/ui/PortalContext.tsx
		const DefaultDocumentPortal = ({ children, onKeyDown, onKeyDownCapture }) => {
			const [target, setTarget] = (0, react.useState)(() => typeof document !== "undefined" ? document.body : null);
			(0, react.useEffect)(() => {
				setTarget(typeof document !== "undefined" ? document.body : null);
			}, []);
			(0, react.useEffect)(() => {
				if (typeof document === "undefined") return;
				const handleKeyDown = (event) => {
					onKeyDown?.(event);
				};
				const handleKeyDownCapture = (event) => {
					onKeyDownCapture?.(event);
				};
				document.addEventListener("keydown", handleKeyDown);
				if (onKeyDownCapture !== void 0) document.addEventListener("keydown", handleKeyDownCapture, true);
				return () => {
					document.removeEventListener("keydown", handleKeyDown);
					if (onKeyDownCapture !== void 0) document.removeEventListener("keydown", handleKeyDownCapture, true);
				};
			}, [onKeyDown, onKeyDownCapture]);
			if (target === null) return null;
			return (0, react_dom.createPortal)(children, target);
		};
		const PortalContext = (0, react.createContext)(DefaultDocumentPortal);
		function HostPortalProvider({ useDocumentPortal, children }) {
			const portalComponent = useDocumentPortal();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PortalContext.Provider, {
				value: portalComponent,
				children
			});
		}
		function PortalProvider({ useDocumentPortal, children }) {
			if (!useDocumentPortal) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PortalContext.Provider, {
				value: DefaultDocumentPortal,
				children
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HostPortalProvider, {
				useDocumentPortal,
				children
			});
		}
		/** Returns the document portal component for rendering modal overlays. */
		function usePortalRoot() {
			return (0, react.useContext)(PortalContext);
		}
		// src/client/ui/Icons.tsx
		function IconBase({ size = 16, strokeWidth = 1.3, children, ...rest }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": true,
				focusable: false,
				...rest,
				children
			});
		}
		function IconRefresh(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M13.5 3.6v2.8h-2.8M2.5 12.4V9.6h2.8"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M12.9 9.7a5.3 5.3 0 0 1-9.3 1.4M3.1 6.3a5.3 5.3 0 0 1 9.3-1.4"
				})]
			});
		}
		function IconPlus(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M8 3.2v9.6M3.2 8h9.6"
				})
			});
		}
		function IconCopy(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					vectorEffect: "non-scaling-stroke",
					x: "5.6",
					y: "5.6",
					width: "7.8",
					height: "7.8",
					rx: "1.2"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M10.4 5.6V3.8c0-.66-.54-1.2-1.2-1.2H3.8c-.66 0-1.2.54-1.2 1.2v5.4c0 .66.54 1.2 1.2 1.2h1.8"
				})]
			});
		}
		function IconTrash(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M2.6 4.2h10.8M6 4.2V2.8c0-.44.36-.8.8-.8h2.4c.44 0 .8.36.8.8v1.4"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M4.2 4.2l.6 8.8c.04.56.5 1 1.06 1h4.28c.56 0 1.02-.44 1.06-1l.6-8.8M6.8 7.2v4M9.2 7.2v4"
				})]
			});
		}
		function IconClose(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M4 4l8 8M12 4l-8 8"
				})
			});
		}
		function IconChevronDown(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M4.2 6.2L8 10l3.8-3.8"
				})
			});
		}
		function IconChevronRight(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M6.2 4.2L10 8l-3.8 3.8"
				})
			});
		}
		function IconSearch(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					vectorEffect: "non-scaling-stroke",
					cx: "7",
					cy: "7",
					r: "4.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M10.3 10.3L13.5 13.5"
				})]
			});
		}
		function IconCheck(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				...props,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M3 8.4l3.3 3.3L13 4.6"
				})
			});
		}
		function IconInfo(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					vectorEffect: "non-scaling-stroke",
					cx: "8",
					cy: "8",
					r: "5.6"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M8 7.5v3.4M8 5.3h.01"
				})]
			});
		}
		function IconAlertTriangle(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M7.14 2.74a1 1 0 0 1 1.72 0l5.02 8.76A1 1 0 0 1 13.02 13H2.98a1 1 0 0 1-.86-1.5l5.02-8.76Z"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M8 6.1v3M8 11.1h.01"
				})]
			});
		}
		function IconAlertCircle(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					vectorEffect: "non-scaling-stroke",
					cx: "8",
					cy: "8",
					r: "5.6"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M8 5.2v3.4M8 11h.01"
				})]
			});
		}
		function IconCheckCircle(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					vectorEffect: "non-scaling-stroke",
					cx: "8",
					cy: "8",
					r: "5.6"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M5.6 8.2l1.65 1.65L10.5 6.4"
				})]
			});
		}
		function IconLayers(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(IconBase, {
				...props,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M8 2.2l5.8 3.1L8 8.4 2.2 5.3 8 2.2Z"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M2.2 8.2L8 11.3l5.8-3.1M2.2 11L8 14.1l5.8-3.1"
				})]
			});
		}
		function IconLoading({ className, ...rest }) {
			const classes = ["dsh-ma-icon-spin", className].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconBase, {
				className: classes,
				...rest,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					vectorEffect: "non-scaling-stroke",
					d: "M8 2.4a5.6 5.6 0 1 1-5.1 3.3"
				})
			});
		}
		const iconStyles = `
@keyframes dsh-ma-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.dsh-ma-icon-spin {
  animation: dsh-ma-spin 0.9s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-icon-spin {
    animation: none;
  }
}
`;
		// src/client/ui/Button.tsx
		const Button = (0, react.forwardRef)(function Button({ variant = "secondary", size = "md", icon, loading = false, iconOnly = false, disabled, type = "button", className, children, onClick, "aria-disabled": ariaDisabled, ...rest }, ref) {
			const isDisabled = Boolean(disabled || loading);
			const classes = [
				"dsh-ma-btn",
				"dsh-ma-btn--" + size,
				"dsh-ma-btn--" + variant,
				iconOnly ? "dsh-ma-btn--icon-only" : void 0,
				className
			].filter(Boolean).join(" ");
			const renderedIcon = loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconLoading, { size: 16 }) : icon;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				ref,
				type,
				className: classes,
				disabled: isDisabled,
				"aria-busy": loading || void 0,
				"aria-disabled": ariaDisabled ?? (isDisabled ? true : void 0),
				onClick: (event) => {
					if (isDisabled) {
						event.preventDefault();
						return;
					}
					onClick?.(event);
				},
				...rest,
				children: [renderedIcon !== void 0 && renderedIcon !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-ma-btn-icon",
					"aria-hidden": "true",
					children: renderedIcon
				}) : null, iconOnly ? null : children]
			});
		});
		const IconButton = (0, react.forwardRef)(function IconButton({ danger = false, size = "sm", className, icon, children, ...rest }, ref) {
			const classes = [
				"dsh-ma-icon-btn",
				danger ? "dsh-ma-icon-btn--danger" : void 0,
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
				ref,
				size,
				variant: "ghost",
				iconOnly: true,
				icon: icon ?? children,
				className: classes,
				...rest
			});
		});
		const buttonStyles = `
.dsh-ma-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    color var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    box-shadow var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    opacity var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dsh-ma-btn--sm {
  height: 28px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-btn--icon-only {
  padding: 0;
  flex: none;
  width: 32px;
}

.dsh-ma-btn--icon-only.dsh-ma-btn--sm {
  width: 28px;
  height: 28px;
}

.dsh-ma-icon-btn {
  width: 28px;
  height: 28px;
  padding: 0;
}

.dsh-ma-btn--primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}

@media (hover: hover) {
  .dsh-ma-btn--primary:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover);
  }
}

.dsh-ma-btn--secondary {
  background: transparent;
  color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l4);
}

@media (hover: hover) {
  .dsh-ma-btn--secondary:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-btn--secondary:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}

.dsh-ma-btn--ghost {
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}

@media (hover: hover) {
  .dsh-ma-btn--ghost:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
  .dsh-ma-icon-btn--danger:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover-danger);
    color: var(--dsw-alias-state-error-primary);
  }
}

.dsh-ma-btn--ghost:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}

.dsh-ma-icon-btn--danger {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-btn--danger {
  background: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-label-primary-foreground);
}

@media (hover: hover) {
  .dsh-ma-btn--danger:hover:not(:disabled) {
    opacity: 0.9;
  }
}

.dsh-ma-btn--danger-outline {
  background: transparent;
  color: var(--dsw-alias-state-error-primary);
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
}

@media (hover: hover) {
  .dsh-ma-btn--danger-outline:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover-danger);
  }
}

.dsh-ma-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dsh-ma-btn:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-btn {
    transition: none;
  }
}
`;
		// src/client/ui/Badge.tsx
		function StateDot({ variant = "active", className, ...rest }) {
			const classes = [
				"dsh-ma-dot",
				"dsh-ma-dot--" + (variant === "info" ? "active" : variant),
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: classes,
				"aria-hidden": "true",
				...rest
			});
		}
		function Badge({ variant = "neutral", dot, className, children, ...rest }) {
			const classes = [
				"dsh-ma-badge",
				"dsh-ma-badge--" + variant,
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: classes,
				...rest,
				children: [dot !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, { variant: dot }) : null, children]
			});
		}
		const badgeStyles = `
.dsh-ma-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  corner-shape: round;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.dsh-ma-badge--neutral {
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-badge--outline {
  background: transparent;
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l4);
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-badge--info {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent);
  color: var(--dsw-alias-state-business-primary);
}

.dsh-ma-badge--warn {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
  color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary));
}

.dsh-ma-badge--danger {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-badge--success {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent);
  color: var(--dsw-alias-state-success-primary);
}

.dsh-ma-dot {
  display: inline-block;
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  corner-shape: round;
}

.dsh-ma-dot--active {
  background: var(--dsw-alias-state-business-primary);
  animation: dsh-ma-dot-pulse 1.8s var(--ds-ease-in-out) infinite;
}

.dsh-ma-dot--warn {
  background: var(--dsw-alias-state-warn-primary);
}

.dsh-ma-dot--success {
  background: var(--dsw-alias-state-success-primary);
}

.dsh-ma-dot--danger {
  background: var(--dsw-alias-state-error-primary);
}

.dsh-ma-dot--neutral {
  background: var(--dsw-alias-border-l4);
}

@keyframes dsh-ma-dot-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-dot--active {
    animation: none;
  }
}
`;
		// src/client/ui/Banner.tsx
		function defaultBannerIcon(variant) {
			switch (variant) {
				case "warn": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconAlertTriangle, { size: 16 });
				case "error": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconAlertCircle, { size: 16 });
				case "success": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCheckCircle, { size: 16 });
				default: return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconInfo, { size: 16 });
			}
		}
		function Banner({ variant, tone, icon, title, description, children, actions, role, className }) {
			const resolved = variant ?? tone ?? "info";
			const classes = [
				"dsh-ma-banner",
				"dsh-ma-banner--" + resolved,
				className
			].filter(Boolean).join(" ");
			const computedRole = role ?? (resolved === "error" ? "alert" : "status");
			const body = description ?? children;
			const hasTitle = title !== void 0 && title !== null && title !== "";
			const hasBody = body !== void 0 && body !== null && body !== "";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				role: computedRole,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-banner-icon",
						"aria-hidden": "true",
						children: icon ?? defaultBannerIcon(resolved)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-banner-body",
						children: [hasTitle ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dsh-ma-banner-title",
							children: title
						}) : null, hasBody ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-ma-banner-desc",
							children: body
						}) : null]
					}),
					actions !== void 0 && actions !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ma-banner-actions",
						children: actions
					}) : null
				]
			});
		}
		const bannerStyles = `
.dsh-ma-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px 12px;
  padding: 12px 16px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-banner-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  margin-top: 2px;
}

.dsh-ma-banner-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1 1 200px;
  min-width: 0;
}

.dsh-ma-banner-title {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-banner-desc {
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-banner-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: none;
  align-self: center;
}

.dsh-ma-banner--info {
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent);
}

.dsh-ma-banner--info .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-business-primary);
}

.dsh-ma-banner--warn {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
}

.dsh-ma-banner--warn .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-warn-primary);
}

.dsh-ma-banner--error {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 24%, transparent);
  background: var(--dsw-alias-interactive-bg-hover-danger);
}

.dsh-ma-banner--error .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-banner--success {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent);
}

.dsh-ma-banner--success .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-success-primary);
}
`;
		// src/client/ui/Modal.tsx
		const MODAL_SIZE_WIDTHS = {
			sm: 480,
			md: 600,
			lg: 760,
			xl: 920
		};
		const FOCUSABLE_SELECTOR = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";
		const modalStack = [];
		const handledKeyEvents = /* @__PURE__ */ new WeakSet();
		function pushModalStack(id) {
			removeModalStack(id);
			modalStack.push(id);
		}
		function removeModalStack(id) {
			const index = modalStack.indexOf(id);
			if (index !== -1) modalStack.splice(index, 1);
		}
		function isTopModal(id) {
			return modalStack.length > 0 && modalStack[modalStack.length - 1] === id;
		}
		function getFocusableElements(root) {
			return Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => el.closest("[hidden]") === null && el.getAttribute("aria-hidden") !== "true");
		}
		function Modal({ open, onClose, title, description, titleIcon, headerExtra, closeLabel = "Close", size = "sm", maxWidth, children, footer, zIndex = Z_INDEX.MODAL, dismissible = true, busy = false, initialFocusRef, flushBody = false, className, bodyClassName }) {
			const instanceId = (0, react.useId)();
			const titleId = (0, react.useId)();
			const descriptionId = (0, react.useId)();
			const dialogRef = (0, react.useRef)(null);
			const previousFocusRef = (0, react.useRef)(null);
			const wasOpenRef = (0, react.useRef)(false);
			const onCloseRef = (0, react.useRef)(onClose);
			onCloseRef.current = onClose;
			const canDismiss = dismissible && !busy;
			const dismissibleRef = (0, react.useRef)(canDismiss);
			dismissibleRef.current = canDismiss;
			const openRef = (0, react.useRef)(open);
			openRef.current = open;
			const Portal = usePortalRoot();
			const handleDocumentKeyDown = (0, react.useRef)((event) => {
				if (!openRef.current || !isTopModal(instanceId)) return;
				if (handledKeyEvents.has(event)) return;
				handledKeyEvents.add(event);
				if (event.key === "Escape") {
					if (dismissibleRef.current) {
						event.preventDefault();
						event.stopPropagation();
						onCloseRef.current();
					}
					return;
				}
				if (event.key !== "Tab") return;
				const root = dialogRef.current;
				if (root === null) return;
				const focusable = getFocusableElements(root);
				if (focusable.length === 0) {
					event.preventDefault();
					root.focus();
					return;
				}
				const first = focusable[0];
				const last = focusable[focusable.length - 1];
				if (first === void 0 || last === void 0) return;
				const active = document.activeElement;
				if (event.shiftKey) {
					if (active === first || active === root || active === null || !root.contains(active)) {
						event.preventDefault();
						last.focus();
					}
				} else if (active === last || active === null || !root.contains(active)) {
					event.preventDefault();
					first.focus();
				}
			}).current;
			(0, react.useLayoutEffect)(() => {
				if (open && !wasOpenRef.current) {
					pushModalStack(instanceId);
					previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
					wasOpenRef.current = true;
					const preferred = initialFocusRef?.current;
					if (preferred && preferred.isConnected) preferred.focus();
					else if (dialogRef.current) {
						const focusable = getFocusableElements(dialogRef.current);
						if (focusable[0]) focusable[0].focus();
						else dialogRef.current.focus();
					}
					return;
				}
				if (!open && wasOpenRef.current) {
					removeModalStack(instanceId);
					wasOpenRef.current = false;
					const prev = previousFocusRef.current;
					previousFocusRef.current = null;
					if (prev && prev.isConnected) prev.focus();
				}
			}, [
				open,
				instanceId,
				initialFocusRef
			]);
			(0, react.useEffect)(() => {
				return () => {
					removeModalStack(instanceId);
					if (wasOpenRef.current) {
						wasOpenRef.current = false;
						const prev = previousFocusRef.current;
						previousFocusRef.current = null;
						if (prev && prev.isConnected) prev.focus();
					}
				};
			}, [instanceId]);
			if (!open) return null;
			const resolvedWidth = maxWidth ?? MODAL_SIZE_WIDTHS[size];
			const dialogClasses = [
				"dsh-ma-modal-dialog",
				"dsh-ma-modal-dialog--" + size,
				flushBody ? "dsh-ma-modal-dialog--flush" : void 0,
				className
			].filter(Boolean).join(" ");
			const bodyClasses = [
				"dsh-ma-modal-body",
				flushBody ? "dsh-ma-modal-body--flush" : void 0,
				bodyClassName
			].filter(Boolean).join(" ");
			const hasTitle = title !== void 0 && title !== null;
			const hasDescription = description !== void 0 && description !== null && description !== "";
			const hasHeader = hasTitle || titleIcon !== void 0 || headerExtra !== void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Portal, {
				onKeyDown: handleDocumentKeyDown,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-modal-root",
					role: "presentation",
					style: { zIndex },
					onKeyDown: (event) => {
						handleDocumentKeyDown(event.nativeEvent);
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ma-modal-mask",
						"aria-hidden": "true",
						onClick: () => {
							if (canDismiss && isTopModal(instanceId)) onClose();
						}
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: dialogRef,
						tabIndex: -1,
						className: dialogClasses,
						role: "dialog",
						"aria-modal": "true",
						"aria-busy": busy || void 0,
						"aria-labelledby": hasTitle ? titleId : void 0,
						"aria-describedby": hasDescription ? descriptionId : void 0,
						style: { width: "min(" + resolvedWidth + "px, 100%)" },
						children: [
							hasHeader ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-modal-header",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
									className: "dsh-ma-modal-title",
									id: hasTitle ? titleId : void 0,
									children: [titleIcon !== void 0 && titleIcon !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-ma-modal-title-icon",
										"aria-hidden": "true",
										children: titleIcon
									}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "dsh-ma-modal-title-text",
										children: title
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-ma-modal-header-actions",
									children: [headerExtra, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconButton, {
										"aria-label": closeLabel,
										disabled: !canDismiss,
										onClick: () => {
											if (canDismiss) onClose();
										},
										icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconClose, { size: 16 })
									})]
								})]
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: bodyClasses,
								children: [hasDescription ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-ma-modal-desc",
									id: descriptionId,
									children: description
								}) : null, children]
							}),
							footer !== void 0 && footer !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-ma-modal-footer",
								children: footer
							}) : null
						]
					})]
				})
			});
		}
		const modalStyles = `
.dsh-ma-modal-root,
.dsh-ma-modal-root *,
.dsh-ma-modal-root *::before,
.dsh-ma-modal-root *::after {
  box-sizing: border-box;
}

.dsh-ma-modal-root {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
  font-family: var(--dsw-font-family, inherit);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-modal-mask {
  position: absolute;
  inset: 0;
  backdrop-filter: var(--dsw-mask-blur);
  -webkit-backdrop-filter: var(--dsw-mask-blur);
  background: var(--dsw-alias-bg-mask-1);
  animation: dsh-ma-modal-enter var(--ds-transition-duration) var(--ds-ease-in-out);
}

.dsh-ma-modal-dialog {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: min(480px, 100%);
  max-height: calc(100dvh - 48px);
  padding: 0 0 20px;
  overflow: hidden;
  border: 0;
  border-radius: var(--dsw-radius-panel);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: var(--dsw-elevation-prominent);
  animation: dsh-ma-modal-enter var(--ds-transition-duration) var(--ds-ease-in-out);
  font-family: var(--dsw-font-family, inherit);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-modal-dialog--sm { width: min(480px, 100%); }
.dsh-ma-modal-dialog--md { width: min(600px, 100%); }
.dsh-ma-modal-dialog--lg { width: min(760px, 100%); }
.dsh-ma-modal-dialog--xl { width: min(920px, 100%); }

.dsh-ma-modal-dialog--flush {
  gap: 0;
  padding: 0;
}

@keyframes dsh-ma-modal-enter {
  from { opacity: 0; }
  to { opacity: 1; }
}

.dsh-ma-modal-dialog:focus-visible {
  outline: none;
}

.dsh-ma-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: none;
  padding: 20px 24px 0;
}

.dsh-ma-modal-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-modal-title-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-ma-modal-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dsh-ma-modal-header-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.dsh-ma-modal-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 24px;
  overflow-y: auto;
  overscroll-behavior: contain;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-modal-body--flush {
  gap: 0;
  padding: 0;
  overflow: hidden;
}

.dsh-ma-modal-desc {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-modal-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex: none;
  padding: 0 24px;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-modal-mask,
  .dsh-ma-modal-dialog {
    animation: none;
  }
}
`;
		// src/client/ui/ConfirmDialog.tsx
		function isDetailList(value) {
			return Array.isArray(value) && value.length > 0 && value.every((item) => item !== null && typeof item === "object" && "label" in item);
		}
		function ConfirmDialog({ open, variant = "danger", title, description, details, note, children, cancelLabel = "Cancel", confirmLabel = "Confirm", closeLabel = "Close", busy = false, loading = false, onCancel, onConfirm, maxWidth, zIndex }) {
			const cancelButtonRef = (0, react.useRef)(null);
			const isBusy = busy || loading;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
				open,
				onClose: onCancel,
				title,
				titleIcon: variant === "danger" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-ma-confirm-icon--danger",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconAlertTriangle, { size: 16 })
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-ma-confirm-icon--primary",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconInfo, { size: 16 })
				}),
				closeLabel,
				size: "sm",
				maxWidth,
				zIndex,
				busy: isBusy,
				dismissible: !isBusy,
				initialFocusRef: cancelButtonRef,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					ref: cancelButtonRef,
					variant: "secondary",
					size: "md",
					disabled: isBusy,
					onClick: onCancel,
					children: cancelLabel
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: variant === "danger" ? "danger" : "primary",
					size: "md",
					loading: isBusy,
					onClick: onConfirm,
					children: confirmLabel
				})] }),
				children: [
					description !== void 0 && description !== null && description !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ma-modal-desc",
						children: description
					}) : null,
					isDetailList(details) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dsh-ma-confirm-list",
						children: details.map((item, idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dsh-ma-confirm-item",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ma-confirm-label",
								children: item.label
							}), item.value !== void 0 && item.value !== null && item.value !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ma-confirm-value",
								children: item.value
							}) : null]
						}, idx))
					}) : details,
					note !== void 0 && note !== null && note !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ma-confirm-note",
						children: note
					}) : null,
					children
				]
			});
		}
		const confirmDialogStyles = `
.dsh-ma-confirm-icon--danger {
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-confirm-icon--primary {
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-state-business-primary);
}

.dsh-ma-confirm-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-confirm-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  font-size: 13px;
  line-height: 20px;
}

.dsh-ma-confirm-item + .dsh-ma-confirm-item {
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}

.dsh-ma-confirm-label {
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-confirm-value {
  font-family: var(--ds-font-family-code);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}

.dsh-ma-confirm-note {
  margin: 0;
  padding: 8px 12px;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
  border-radius: var(--dsw-radius-md);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary));
}
`;
		// src/client/ui/EmptyState.tsx
		function EmptyState({ icon, title, description, extra, action, actionLabel, onAction, className }) {
			const classes = ["dsh-ma-empty", className].filter(Boolean).join(" ");
			const resolvedAction = action !== void 0 && action !== null ? action : actionLabel !== void 0 || onAction !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
				variant: "primary",
				size: "md",
				onClick: onAction,
				children: actionLabel ?? title
			}) : null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				children: [
					icon !== void 0 && icon !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-empty-icon",
						"aria-hidden": "true",
						children: icon
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ma-empty-title",
						children: title
					}),
					description !== void 0 && description !== null && description !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ma-empty-desc",
						children: description
					}) : null,
					extra !== void 0 && extra !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ma-empty-extra",
						children: extra
					}) : null,
					resolvedAction !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ma-empty-action",
						children: resolvedAction
					}) : null
				]
			});
		}
		const emptyStateStyles = `
.dsh-ma-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 16px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
  text-align: center;
}

.dsh-ma-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-empty-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-empty-desc {
  margin: 0;
  max-width: 480px;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-empty-extra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 4px;
}

.dsh-ma-empty-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}
`;
		// src/client/ui/Skeleton.tsx
		function SkeletonList({ rows = 4, ariaLabel = "Loading", className, ...rest }) {
			const classes = [
				"dsh-ma-list-shell",
				"dsh-ma-skeleton-list",
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: classes,
				"aria-busy": "true",
				"aria-label": ariaLabel,
				...rest,
				children: Array.from({ length: Math.max(1, rows) }, (_, index) => {
					const short = index % 2 === 1;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-skeleton-row",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-ma-skeleton-fill dsh-ma-sk-icon" }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-sk-main",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsh-ma-sk-line",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: short ? "dsh-ma-skeleton-fill dsh-ma-sk-title dsh-ma-sk-title--short" : "dsh-ma-skeleton-fill dsh-ma-sk-title" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-ma-skeleton-fill dsh-ma-sk-badge" })]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-ma-skeleton-fill dsh-ma-sk-meta" })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsh-ma-skeleton-fill dsh-ma-sk-action" })
						]
					}, index);
				})
			});
		}
		const skeletonStyles = `
.dsh-ma-skeleton-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 8px 12px;
}

.dsh-ma-skeleton-row + .dsh-ma-skeleton-row {
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}

.dsh-ma-skeleton-fill {
  display: block;
  border-radius: var(--dsw-radius-xs);
  background: var(--dsw-alias-bg-skeleton);
  animation: dsh-ma-skeleton-pulse 2s cubic-bezier(0.36, 0, 0.64, 1) infinite;
}

@keyframes dsh-ma-skeleton-pulse {
  0% { opacity: 1; }
  40% { opacity: 0.55; }
  80%, 100% { opacity: 1; }
}

.dsh-ma-sk-icon { width: 28px; height: 28px; border-radius: var(--dsw-radius-sm); flex: none; }
.dsh-ma-sk-main { display: flex; flex-direction: column; gap: 6px; flex: 1 1 auto; min-width: 0; }
.dsh-ma-sk-line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dsh-ma-sk-title { width: 42%; height: 12px; }
.dsh-ma-sk-title--short { width: 28%; }
.dsh-ma-sk-badge { width: 48px; height: 16px; border-radius: 999px; flex: none; }
.dsh-ma-sk-meta { width: 40%; height: 12px; }
.dsh-ma-sk-action { width: 32px; height: 20px; border-radius: 999px; flex: none; }

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-skeleton-fill {
    animation: none;
  }
}
`;
		// src/client/ui/SearchInput.tsx
		const SearchInput = (0, react.forwardRef)(function SearchInput({ value, onChange, clearLabel = "Clear search", size = "md", onClear, onSubmit, wrapperClassName, className, disabled, onKeyDown, ...rest }, ref) {
			const localRef = (0, react.useRef)(null);
			const setRefs = (node) => {
				localRef.current = node;
				if (typeof ref === "function") ref(node);
				else if (ref !== null) ref.current = node;
			};
			const handleKeyDown = (event) => {
				onKeyDown?.(event);
				if (event.defaultPrevented) return;
				if (event.key === "Escape") {
					event.preventDefault();
					event.stopPropagation();
					if (value.length > 0) {
						onChange("");
						onClear?.();
					} else localRef.current?.blur();
				} else if (event.key === "Enter" && onSubmit) {
					event.preventDefault();
					onSubmit();
				}
			};
			const wrapperClasses = [
				"dsh-ma-search-box",
				"dsh-ma-search-box--" + size,
				wrapperClassName
			].filter(Boolean).join(" ");
			const inputClasses = ["dsh-ma-search-input", className].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: wrapperClasses,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-search-icon",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSearch, { size: 16 })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						ref: setRefs,
						type: "text",
						className: inputClasses,
						value,
						disabled,
						onChange: (event) => {
							onChange(event.target.value);
						},
						onKeyDown: handleKeyDown,
						...rest
					}),
					value.length > 0 && !disabled ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dsh-ma-search-clear",
						"aria-label": clearLabel,
						onClick: () => {
							onChange("");
							onClear?.();
							localRef.current?.focus();
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconClose, { size: 12 })
					}) : null
				]
			});
		});
		const searchInputStyles = `
.dsh-ma-search-box {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: 1 1 240px;
  min-width: 0;
}

.dsh-ma-search-icon {
  position: absolute;
  left: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
}

.dsh-ma-search-input {
  width: 100%;
  height: 32px;
  padding: 0 32px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  outline: none;
  transition: border-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-search-input::placeholder {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-search-input:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 0;
}

.dsh-ma-search-input:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dsh-ma-search-box--sm .dsh-ma-search-input {
  height: 28px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-search-box--md .dsh-ma-search-input {
  height: 32px;
}

.dsh-ma-search-box--lg .dsh-ma-search-input {
  height: 40px;
  border-radius: var(--dsw-radius-lg);
  font-size: 14px;
  line-height: 20px;
}

.dsh-ma-search-clear {
  position: absolute;
  right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  corner-shape: round;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}

@media (hover: hover) {
  .dsh-ma-search-clear:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}

.dsh-ma-search-clear:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

@container (max-width: 520px) {
  .dsh-ma-search-box {
    width: 100%;
    flex-basis: auto;
  }
}

@media (pointer: coarse) {
  .dsh-ma-search-input {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-search-input {
    transition: none;
  }
}
`;
		// src/client/ui/Switch.tsx
		function Switch({ checked, onChange, label, ariaLabel, showLabel = false, statusLabel, disabled = false, title, id, stopPropagation = true, className }) {
			const labelId = (0, react.useId)();
			const classes = ["dsh-ma-switch", className].filter(Boolean).join(" ");
			const button = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				id,
				type: "button",
				role: "switch",
				"aria-checked": checked,
				"aria-label": ariaLabel ?? (showLabel ? void 0 : label),
				"aria-labelledby": showLabel && label ? labelId : void 0,
				title,
				disabled,
				className: classes,
				onClick: (event) => {
					if (stopPropagation) event.stopPropagation();
					if (!disabled) onChange(!checked);
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-ma-switch-thumb",
					"aria-hidden": "true"
				})
			});
			if (!showLabel && statusLabel === void 0) return button;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dsh-ma-switch-wrap",
				children: [
					showLabel && label ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-switch-label",
						id: labelId,
						children: label
					}) : null,
					button,
					statusLabel !== void 0 && statusLabel !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-switch-status",
						children: statusLabel
					}) : null
				]
			});
		}
		const switchStyles = `
.dsh-ma-switch-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-switch-label {
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-switch-status {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-switch {
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-border-l3);
  cursor: pointer;
  transition: background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-switch[aria-checked="true"] {
  background: var(--dsw-alias-brand-primary);
}

.dsh-ma-switch:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.dsh-ma-switch:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-ma-switch-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-label-primary-foreground);
  transition: transform var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-switch[aria-checked="false"] .dsh-ma-switch-thumb {
  background: var(--dsw-alias-switch-thumb, var(--dsw-alias-bg-layer-1));
}

.dsh-ma-switch[aria-checked="true"] .dsh-ma-switch-thumb {
  transform: translateX(16px);
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-switch,
  .dsh-ma-switch-thumb {
    transition: none;
  }
}
`;
		// src/client/ui/Checkbox.tsx
		function Checkbox({ checked, indeterminate = false, disabled = false, onChange, ariaLabel, stopPropagation = false, className, onClick, ...rest }) {
			const inputRef = (0, react.useRef)(null);
			(0, react.useLayoutEffect)(() => {
				if (inputRef.current !== null) inputRef.current.indeterminate = Boolean(indeterminate);
			}, [indeterminate]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: ["dsh-ma-checkbox-wrap", className].filter(Boolean).join(" "),
				onClick: stopPropagation ? (event) => event.stopPropagation() : void 0,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						ref: inputRef,
						type: "checkbox",
						className: "dsh-ma-checkbox",
						checked,
						disabled,
						"aria-label": ariaLabel,
						"aria-checked": indeterminate ? "mixed" : checked,
						onChange: (event) => {
							onChange(event.target.checked);
						},
						onClick: (event) => {
							onClick?.(event);
							if (stopPropagation) event.stopPropagation();
						},
						...rest
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-checkbox-mark",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCheck, { size: 12 })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-checkbox-dash",
						"aria-hidden": "true"
					})
				]
			});
		}
		const checkboxStyles = `
.dsh-ma-checkbox-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 16px;
  height: 16px;
}

.dsh-ma-checkbox {
  appearance: none;
  width: 16px;
  height: 16px;
  margin: 0;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-xs);
  background: var(--dsw-alias-bg-layer-1);
  cursor: pointer;
  transition:
    background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    border-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-checkbox:checked,
.dsh-ma-checkbox:indeterminate {
  border-color: var(--dsw-alias-button-primary-fill);
  background: var(--dsw-alias-button-primary-fill);
}

.dsh-ma-checkbox:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.dsh-ma-checkbox:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-ma-checkbox-mark,
.dsh-ma-checkbox-dash {
  position: absolute;
  inset: 0;
  margin: auto;
  pointer-events: none;
  visibility: hidden;
  color: var(--dsw-alias-label-primary-foreground);
}

.dsh-ma-checkbox-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
}

.dsh-ma-checkbox-dash {
  width: 8px;
  height: 2px;
  border-radius: 999px;
  background: var(--dsw-alias-label-primary-foreground);
}

.dsh-ma-checkbox:checked:not(:indeterminate) + .dsh-ma-checkbox-mark {
  visibility: visible;
}

.dsh-ma-checkbox:indeterminate ~ .dsh-ma-checkbox-dash {
  visibility: visible;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-checkbox {
    transition: none;
  }
}
`;
		// src/client/ui/FormControls.tsx
		const Input = (0, react.forwardRef)(function Input({ size = "md", invalid = false, mono = false, className, ...rest }, ref) {
			const classes = [
				"dsh-ma-input",
				size === "sm" ? "dsh-ma-input--sm" : void 0,
				invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true" ? "dsh-ma-input--invalid" : void 0,
				mono ? "dsh-ma-mono" : void 0,
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
				ref,
				className: classes,
				"aria-invalid": invalid || void 0,
				...rest
			});
		});
		const Textarea = (0, react.forwardRef)(function Textarea({ invalid = false, mono = false, className, ...rest }, ref) {
			const classes = [
				"dsh-ma-textarea",
				invalid ? "dsh-ma-input--invalid" : void 0,
				mono ? "dsh-ma-mono" : void 0,
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
				ref,
				className: classes,
				"aria-invalid": invalid || void 0,
				...rest
			});
		});
		const Select$1 = (0, react.forwardRef)(function Select({ size = "md", invalid = false, wrapperClassName, className, children, ...rest }, ref) {
			const wrapperClasses = [
				"dsh-ma-select-wrap",
				size === "sm" ? "dsh-ma-select-wrap--sm" : void 0,
				wrapperClassName
			].filter(Boolean).join(" ");
			const selectClasses = [
				"dsh-ma-select",
				size === "sm" ? "dsh-ma-select--sm" : void 0,
				invalid ? "dsh-ma-input--invalid" : void 0,
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: wrapperClasses,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
					ref,
					className: selectClasses,
					"aria-invalid": invalid || void 0,
					...rest,
					children
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dsh-ma-select-chevron",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDown, { size: 14 })
				})]
			});
		});
		function Field({ label, htmlFor, required = false, extra, hint, error, full = false, children, className }) {
			const classes = [
				"dsh-ma-field",
				full ? "dsh-ma-field--full" : void 0,
				className
			].filter(Boolean).join(" ");
			const hasLabel = label !== void 0 && label !== null;
			const hasExtra = extra !== void 0 && extra !== null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				children: [
					hasLabel || hasExtra ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-field-head",
						children: [hasLabel ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
							className: "dsh-ma-field-label",
							htmlFor,
							children: [label, required ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ma-field-required",
								"aria-hidden": "true",
								children: "*"
							}) : null]
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}), hasExtra ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-ma-field-extra",
							children: extra
						}) : null]
					}) : null,
					children,
					error !== void 0 && error !== null && error !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ma-field-error",
						role: "alert",
						children: error
					}) : hint !== void 0 && hint !== null && hint !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ma-field-hint",
						children: hint
					}) : null
				]
			});
		}
		function FormGrid({ columns = 2, className, children, ...rest }) {
			const classes = [
				"dsh-ma-form-grid",
				"dsh-ma-form-grid--" + columns,
				className
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: classes,
				...rest,
				children
			});
		}
		const formControlsStyles = `
.dsh-ma-input,
.dsh-ma-textarea,
.dsh-ma-select {
  width: 100%;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  outline: none;
  transition: border-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-input {
  height: 32px;
  padding: 0 12px;
}

.dsh-ma-input--sm {
  height: 28px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-textarea {
  min-height: 80px;
  padding: 8px 12px;
  resize: vertical;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-select-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  min-width: 0;
}

.dsh-ma-select {
  appearance: none;
  height: 32px;
  padding: 0 32px 0 12px;
  cursor: pointer;
}

.dsh-ma-select--sm {
  height: 28px;
  padding: 0 32px 0 8px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-select-chevron {
  position: absolute;
  right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
}

.dsh-ma-input::placeholder,
.dsh-ma-textarea::placeholder {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-input:focus-visible,
.dsh-ma-textarea:focus-visible,
.dsh-ma-select:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 0;
}

.dsh-ma-input:disabled,
.dsh-ma-textarea:disabled,
.dsh-ma-select:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dsh-ma-input--invalid,
.dsh-ma-textarea.dsh-ma-input--invalid,
.dsh-ma-select.dsh-ma-input--invalid {
  border-color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.dsh-ma-field--full {
  grid-column: 1 / -1;
}

.dsh-ma-field-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 8px;
}

.dsh-ma-field-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-field-required {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-field-extra {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dsh-ma-field-hint,
.dsh-ma-field-error {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-field-hint {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-field-error {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-form-grid {
  display: grid;
  gap: 12px 16px;
  min-width: 0;
}

.dsh-ma-form-grid--1 { grid-template-columns: minmax(0, 1fr); }
.dsh-ma-form-grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.dsh-ma-form-grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dsh-ma-form-grid--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }

.dsh-ma-control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  min-width: 0;
}

.dsh-ma-control-row-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 160px;
  min-width: 0;
}

.dsh-ma-control-row-body {
  flex: 1 1 200px;
  min-width: 0;
}

.dsh-ma-control-row-extra {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

@container (max-width: 640px) {
  .dsh-ma-form-grid--2,
  .dsh-ma-form-grid--3,
  .dsh-ma-form-grid--4 {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .dsh-ma-form-grid--2,
  .dsh-ma-form-grid--3,
  .dsh-ma-form-grid--4 {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (pointer: coarse) {
  .dsh-ma-input,
  .dsh-ma-textarea,
  .dsh-ma-select {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-input,
  .dsh-ma-textarea,
  .dsh-ma-select {
    transition: none;
  }
}
`;
		// src/client/ui/ListShell.tsx
		const INTERACTIVE_TARGET_SELECTOR = "input, button, a, label, select, textarea, [role='button'], [role='switch'], [role='checkbox'], [role='link']";
		function isInteractiveRowClick(event) {
			if (event.target instanceof Element && event.target.closest(INTERACTIVE_TARGET_SELECTOR) !== null) return true;
			if (typeof window !== "undefined") {
				if ((window.getSelection()?.toString() ?? "").length > 0) return true;
			}
			return false;
		}
		function ListShell({ className, children, ...rest }) {
			const classes = ["dsh-ma-list-shell", className].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: classes,
				...rest,
				children
			});
		}
		function ListRow({ leading, title, badge, meta, secondary, actions, selected = false, disabled = false, muted = false, interactive, expanded, onToggle, showChevron = true, expandLabel, onClick, className, children, ...rest }) {
			const isInteractive = interactive ?? (onToggle !== void 0 || onClick !== void 0);
			const hasTextSlots = title !== void 0 || badge !== void 0 || meta !== void 0 || secondary !== void 0;
			const hasSlots = leading !== void 0 || hasTextSlots || actions !== void 0;
			const classes = [
				"dsh-ma-list-row",
				isInteractive && !disabled ? "dsh-ma-list-row--interactive" : void 0,
				muted ? "dsh-ma-list-row--muted" : void 0,
				className
			].filter(Boolean).join(" ");
			const textSlots = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				title !== void 0 || badge !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-list-row-title-line",
					children: [title !== void 0 && title !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-list-row-title",
						children: title
					}) : null, badge]
				}) : null,
				meta !== void 0 && meta !== null && meta !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-list-row-meta",
					children: meta
				}) : null,
				secondary !== void 0 && secondary !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-list-row-secondary",
					children: secondary
				}) : null
			] });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				"data-selected": selected ? "true" : void 0,
				"data-disabled": disabled ? "true" : void 0,
				"data-expanded": expanded !== void 0 ? String(expanded) : void 0,
				...rest,
				onClick: (event) => {
					onClick?.(event);
					if (event.defaultPrevented || disabled || onToggle === void 0) return;
					if (isInteractiveRowClick(event)) return;
					onToggle();
				},
				children: [leading !== void 0 && leading !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-list-row-leading",
					children: leading
				}) : null, hasSlots ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-list-row-main",
					children: [onToggle !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dsh-ma-list-row-trigger",
						disabled,
						"aria-expanded": expanded,
						"aria-label": expandLabel,
						onClick: (event) => {
							event.stopPropagation();
							if (!disabled) onToggle();
						},
						children: [hasTextSlots ? textSlots : null, showChevron ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ma-list-row-chevron" + (expanded ? " dsh-ma-list-row-chevron--open" : ""),
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronRight, { size: 16 })
						}) : null]
					}) : hasTextSlots ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ma-list-row-static",
						children: textSlots
					}) : null, children]
				}), actions !== void 0 && actions !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-list-row-actions",
					children: actions
				}) : null] }) : children]
			});
		}
		function ListDrawer({ open = true, title, actions, footer, className, children, ...rest }) {
			if (!open) return null;
			const classes = ["dsh-ma-list-drawer", className].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				...rest,
				children: [
					title !== void 0 || actions !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-list-drawer-head",
						children: [title !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-ma-list-drawer-title",
							children: title
						}) : null, actions !== void 0 && actions !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-ma-list-drawer-actions",
							children: actions
						}) : null]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ma-list-drawer-body",
						children
					}),
					footer !== void 0 && footer !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-ma-list-drawer-footer",
						children: footer
					}) : null
				]
			});
		}
		// src/client/ui/LayoutShell.tsx
		function SummaryStrip({ items = [], actions, children, ariaLabel, className }) {
			const classes = ["dsh-ma-summary-bar", className].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				"aria-label": ariaLabel,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-summary-strip",
					children: [items.map((item, idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react.Fragment, { children: [idx > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-summary-sep",
						"aria-hidden": "true",
						children: "·"
					}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-ma-summary-item",
						children: [item.label !== void 0 && item.label !== null && item.label !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: item.label }) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: item.value })]
					})] }, idx)), children]
				}), actions !== void 0 && actions !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-summary-actions",
					children: actions
				}) : null]
			});
		}
		function SectionHeader({ title, titleId, description, count, badge, actions, className }) {
			const classes = ["dsh-ma-section-head", className].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-section-heading",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-section-title-line",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "dsh-ma-section-title",
								id: titleId,
								children: title
							}),
							count !== void 0 && count !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
								variant: "neutral",
								children: count
							}) : null,
							badge
						]
					}), description !== void 0 && description !== null && description !== "" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dsh-ma-section-desc",
						children: description
					}) : null]
				}), actions !== void 0 && actions !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-section-actions",
					children: actions
				}) : null]
			});
		}
		function ChangeBar({ visible = true, count, label = "Unsaved changes", summaryText, hasWarning = false, busy = false, discardLabel = "Discard", saveLabel = "Save", onDiscard, onSave, actions, regionLabel = "Unsaved changes", className }) {
			if (!visible) return null;
			const classes = ["dsh-ma-change-bar", className].filter(Boolean).join(" ");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: classes,
				role: "region",
				"aria-label": regionLabel,
				"aria-busy": busy || void 0,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-change-left",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, { variant: hasWarning ? "danger" : "warn" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dsh-ma-change-text",
						children: summaryText !== void 0 && summaryText !== null ? summaryText : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [label, count !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							className: "dsh-ma-num",
							children: count
						})] }) : null] })
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-change-actions",
					children: actions !== void 0 && actions !== null ? actions : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [onDiscard !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						size: "sm",
						disabled: busy,
						onClick: onDiscard,
						children: discardLabel
					}) : null, onSave !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "primary",
						size: "sm",
						loading: busy,
						onClick: onSave,
						children: saveLabel
					}) : null] })
				})]
			});
		}
		const CSS = [
			`
[hidden] { display: none !important; }

.dsh-ma-root,
.dsh-ma-root *,
.dsh-ma-root *::before,
.dsh-ma-root *::after,
.dsh-ma-modal-root,
.dsh-ma-modal-root *,
.dsh-ma-modal-root *::before,
.dsh-ma-modal-root *::after {
  box-sizing: border-box;
}

.dsh-ma-root {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: none;
  padding: 0;
  background: transparent;
  font-family: var(--dsw-font-family, inherit);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-root [hidden],
.dsh-ma-modal-root [hidden] {
  display: none !important;
}

.dsh-ma-mono {
  font-family: var(--ds-font-family-code);
  font-size: 12px;
}

.dsh-ma-num {
  font-variant-numeric: tabular-nums;
}

.dsh-ma-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.dsh-ma-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.dsh-ma-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  min-width: 0;
}

.dsh-ma-scroll {
  overflow: auto;
  overscroll-behavior: contain;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-ma-text-secondary {
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-text-tertiary {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-text-error {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-divider {
  height: 0;
  border: 0;
  border-top: 0.5px solid var(--dsw-alias-border-l3);
  margin: 0;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-root *,
  .dsh-ma-modal-root * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`,
			iconStyles,
			buttonStyles,
			switchStyles,
			checkboxStyles,
			badgeStyles,
			bannerStyles,
			emptyStateStyles,
			skeletonStyles,
			searchInputStyles,
			`
.dsh-ma-list-shell {
  width: 100%;
  min-width: 0;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-base);
  overflow: hidden;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 32px;
  padding: 0 12px;
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-list-header-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1 1 auto;
}

.dsh-ma-list-header-end {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex: none;
  white-space: nowrap;
}

.dsh-ma-list-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 8px 12px;
  min-width: 0;
  transition: background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-list-row + .dsh-ma-list-row,
.dsh-ma-list-row + .dsh-ma-list-drawer,
.dsh-ma-list-drawer + .dsh-ma-list-row {
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}

.dsh-ma-list-row--interactive {
  cursor: pointer;
}

.dsh-ma-list-row[data-selected="true"] {
  background: var(--dsw-alias-bg-multi-select);
}

.dsh-ma-list-row[data-disabled="true"] {
  opacity: 0.55;
  cursor: default;
}

.dsh-ma-list-row--muted .dsh-ma-list-row-title {
  color: var(--dsw-alias-label-secondary);
}

@media (hover: hover) {
  .dsh-ma-list-row--interactive:not([data-selected="true"]):not([data-disabled="true"]):hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-list-row-leading {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dsh-ma-list-row-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1 1 0%;
  min-width: 0;
}

.dsh-ma-list-row-trigger,
.dsh-ma-list-row-static {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}

.dsh-ma-list-row-trigger {
  cursor: pointer;
  border-radius: var(--dsw-radius-xs);
}

.dsh-ma-list-row-trigger:disabled {
  cursor: not-allowed;
}

.dsh-ma-list-row-trigger:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-ma-list-row-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  flex: none;
  color: var(--dsw-alias-label-tertiary);
  transition: transform var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-list-row-chevron--open {
  transform: rotate(90deg);
}

.dsh-ma-list-row-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-list-row-title {
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-ma-list-row-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  min-width: 0;
}

.dsh-ma-list-row-secondary {
  flex-basis: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  min-width: 0;
}

.dsh-ma-list-row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  flex: none;
  white-space: nowrap;
}

.dsh-ma-list-drawer {
  padding: 12px 16px;
  background: var(--dsw-alias-bg-layer-1);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-list-drawer-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 8px;
}

.dsh-ma-list-drawer-title {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-list-drawer-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.dsh-ma-list-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.dsh-ma-list-drawer-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}

@container (max-width: 560px) {
  .dsh-ma-list-row {
    flex-wrap: wrap;
  }
  .dsh-ma-list-row-actions {
    flex: 1 0 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-list-row,
  .dsh-ma-list-row-chevron {
    transition: none;
  }
}
`,
			formControlsStyles,
			`
.dsh-ma-summary-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
}

.dsh-ma-summary-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-summary-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dsh-ma-summary-item strong {
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
}

.dsh-ma-summary-sep {
  color: var(--dsw-alias-border-l4);
  user-select: none;
}

.dsh-ma-summary-actions,
.dsh-ma-section-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: none;
}

.dsh-ma-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 16px;
}

.dsh-ma-section-heading {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 240px;
  min-width: 0;
}

.dsh-ma-section-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-section-desc {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-change-bar {
  position: sticky;
  bottom: 16px;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  min-height: 40px;
  padding: 8px 12px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-2));
  backdrop-filter: var(--dsw-menu-backdrop-filter, var(--dsw-mask-blur));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, var(--dsw-mask-blur));
  box-shadow: var(--dsw-elevation-panel, var(--dsw-elevation-prominent));
}

.dsh-ma-change-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 200px;
  min-width: 0;
}

.dsh-ma-change-text {
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-change-text strong {
  font-weight: 500;
}

.dsh-ma-change-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: none;
}
`,
			modalStyles,
			confirmDialogStyles
		].join("\n");
		function composeStyles(...extraStyles) {
			return [CSS, ...extraStyles].filter(Boolean).join("\n");
		}
		// src/client/providers/credential-field.tsx
		function CredentialField({ api, keyRef, revision, value, onChange, disabled = false, nativeAuth, credentialChecks, hasNamedRef = false }) {
			const { t } = useI18n();
			const [state, setState] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				let active = true;
				api.credentials.describe([keyRef]).then((response) => {
					if (active && response.ok) setState(response.value[keyRef]);
				}, () => void 0);
				return () => {
					active = false;
				};
			}, [
				api,
				keyRef,
				revision
			]);
			const status = credentialStatus(nativeAuth, (0, react.useMemo)(() => mergeCredentialChecks(credentialChecks, keyRef, state), [
				credentialChecks,
				keyRef,
				state
			]), hasNamedRef, keyRef, t);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
				label: t("credential.label", { status }),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
					type: "password",
					value,
					disabled,
					placeholder: t("placeholder.keepKey"),
					autoComplete: "off",
					"aria-label": t("field.apiKey"),
					onChange: (event) => onChange(event.target.value)
				})
			});
		}
		// src/client/controls/field.tsx
		/**
		* Profile field wrapper that renders an inherited/overridden Badge and a
		* Switch in the Field's extra slot to toggle explicit override state.
		*/
		function OverrideField({ label, overridden, onOverrideChange, readOnly = false, hint, error, full = false, children }) {
			const { t } = useI18n();
			const labelText = typeof label === "string" ? label : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
				label,
				full,
				hint,
				error,
				extra: onOverrideChange ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
					variant: overridden ? "info" : "neutral",
					children: overridden ? t("override.overridden") : t("override.inherited")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
					checked: overridden,
					onChange: onOverrideChange,
					disabled: readOnly,
					ariaLabel: t("controls.field.override", { label: labelText ?? "" })
				})] }) : void 0,
				children
			});
		}
		// src/client/settings.ts
		/**
		* Rehydrated schema nodes by their serialized envelope. `settings.describe`
		* publishes a fresh `schema` object per namespace view and every introspection
		* helper would otherwise rehydrate the same tree again; the WeakMap keeps one
		* live node per published envelope and lets an old envelope be collected.
		*/
		const rehydratedSchemas = /* @__PURE__ */ new WeakMap();
		/**
		* Rehydrate (or reuse) the schema root one namespace view carries.
		* @param schema - settings schema service.
		* @param view - namespace view carrying the serialized schema envelope.
		* @returns the live root node, or undefined when the envelope is not an object.
		*/
		function schemaRoot(schema, view) {
			const serialized = view.schema;
			if (serialized === null || typeof serialized !== "object") return void 0;
			const cached = rehydratedSchemas.get(serialized);
			if (cached !== void 0) return cached;
			const node = schema.rehydrate(serialized);
			rehydratedSchemas.set(serialized, node);
			return node;
		}
		/**
		* Namespace view for one settings namespace, taken from the shared mirror.
		* @param describe - the shared describe face.
		* @param namespace - settings namespace id.
		* @returns the view, or undefined while unserved or before the first answer.
		*/
		function namespaceView(describe, namespace) {
			return describe.getSnapshot().view?.namespaces.find((view) => view.ns === namespace);
		}
		/**
		* Kick the first describe read when nothing holds an answer yet. Idempotent:
		* the mirror folds concurrent calls into one wire read.
		* @param describe - the shared describe face.
		*/
		function ensureDescribe(describe) {
			if (describe.getSnapshot().status === "idle") describe.ensure();
		}
		/**
		* Apply one ordered path-operation batch through the shared write queue. The
		* queue owns the revision fence and the recovery read, so a `false` answer
		* already means "the Host refused and the mirror was reloaded".
		* @param form - the namespace's shared form.
		* @param ops - ordered path operations.
		* @returns whether the Host accepted the batch.
		*/
		async function writeOps(form, ops) {
			if (ops.length === 0) return true;
			return await form.mutate(ops);
		}
		/**
		* The message shown when a queued write was refused. The shared queue has
		* already reloaded the document, so the draft is stale rather than corrupt.
		* @param t - translator for the active language; defaults to English.
		* @returns the localized conflict message.
		*/
		function conflictMessage(t = translateEnglish) {
			return t("validation.writeConflict");
		}
		/**
		* Read one object node's declared field names, in schema order.
		* @param schema - settings schema service.
		* @param view - the namespace view carrying the serialized schema.
		* @param path - path from the section root to the object node.
		* @returns the declared keys, or an empty list when the node is absent.
		*/
		function objectFields(schema, view, path) {
			if (view === void 0) return [];
			const root = schemaRoot(schema, view);
			if (root === void 0) return [];
			const node = schema.nodeAtPath(root, path);
			if (node === void 0 || node.type !== "object" || node.dict === void 0) return [];
			return Object.keys(node.dict);
		}
		/**
		* Read one union node's literal members, in declaration order.
		* @param schema - settings schema service.
		* @param view - the namespace view carrying the serialized schema.
		* @param path - path from the section root to the union node.
		* @returns the string members, or an empty list when the node is absent.
		*/
		function unionValues(schema, view, path) {
			if (view === void 0) return [];
			const root = schemaRoot(schema, view);
			if (root === void 0) return [];
			const node = schema.nodeAtPath(root, path);
			if (node === void 0 || node.type !== "union" || node.list === void 0) return [];
			return node.list.flatMap((member) => typeof member.value === "string" ? [member.value] : []);
		}
		/**
		* Read the schema default declared at one path.
		*
		* Schemastery serializes `.default(value)` into the node's `meta.default`, so a
		* browser-side reader can tell "this value is the shipped default" from "the
		* user chose this value" without hard-coding the default. The official route
		* uses it to decide whether its catalog is still the built-in one, which is
		* the condition under which the adapter follows the service's model listing.
		* @param schema - settings schema service.
		* @param view - the namespace view carrying the serialized schema.
		* @param path - path from the section root to the defaulted node.
		* @returns the declared default, or undefined when the node declares none.
		*/
		function schemaDefault(schema, view, path) {
			if (view === void 0) return void 0;
			const root = schemaRoot(schema, view);
			if (root === void 0) return void 0;
			return schema.nodeAtPath(root, path)?.meta?.default;
		}
		/**
		* Read the key union of one dict node, in declaration order. A union wrapper
		* around the dict (the shape `reasoningEfforts` uses) is unwrapped first.
		* @param schema - settings schema service.
		* @param view - the namespace view carrying the serialized schema.
		* @param path - path from the section root to the dict (or its union).
		* @returns the declared keys, or an empty list when the node is absent.
		*/
		function dictKeys(schema, view, path) {
			if (view === void 0) return [];
			const root = schemaRoot(schema, view);
			if (root === void 0) return [];
			let node = schema.nodeAtPath(root, path);
			if (node?.type === "union") node = node.list?.find((member) => member.type === "dict");
			if (node?.type !== "dict") return [];
			return node.sKey?.list?.flatMap((member) => typeof member.value === "string" ? [member.value] : []) ?? [];
		}
		// src/client/choices.ts
		/**
		* Live option and field sets derived from a namespace's own serialized schema.
		*
		* The runtime schema served by `ctx.settingsSchema` is the single source for
		* the choices a settings surface offers: the protocol union, the reasoning
		* level keys, and the declared field lists all come from the namespace view.
		* Every helper here is pure — the caller passes the schema service and the
		* view — so there is no compiled-in fallback to drift from the adapter and no
		* module-level state shared between pages.
		*/
		/** The route path used to reach one provider profile's schema node. */
		const PROBE_ROUTE = "\0probe";
		/** Wire protocols the route schema accepts, in declaration order. */
		function protocolChoices(schema, view) {
			return unionValues(schema, view, [
				"providers",
				PROBE_ROUTE,
				"api"
			]);
		}
		/** Reasoning levels the model schema accepts as `reasoningEfforts` keys. */
		function reasoningLevelChoices(schema, view) {
			return dictKeys(schema, view, [
				"providers",
				PROBE_ROUTE,
				"models",
				"0",
				"reasoningEfforts"
			]);
		}
		/**
		* One route's reasoning levels, narrowed to what its protocol can send.
		*
		* The schema accepts every level the adapter models; an individual protocol
		* does not. pi-ai's Gemini implementation resolves a level through the model's
		* `thinkingLevelMap` and then throws unless the result is `minimal`, `low`,
		* `medium`, `high`, or `xhigh`, so a Gemini route offering `off` or `max`
		* would fail the save the Host only rejects later, at request time.
		* @param api - the route's wire protocol; unset means the schema's own set.
		* @param levels - the schema's reasoning-level choices.
		* @returns the levels to offer, in escalation order.
		*/
		function protocolReasoningLevels(api, levels) {
			if (api !== "google-generative-ai") return levels;
			return levels.filter((level) => GEMINI_REASONING_LEVELS.includes(level));
		}
		/** Fields the llm-pi-ai profile schema declares, in declaration order. */
		function profileFieldChoices(schema, view) {
			return objectFields(schema, view, ["providers", PROBE_ROUTE]);
		}
		/**
		* Seed a custom `reasoningEfforts` map with the levels a route can send, using
		* each level's own wire spelling. Levels come from the namespace schema, so a
		* level the adapter drops stops being offered; the route's protocol narrows
		* that further, so a fresh Gemini map holds no level its implementation would
		* reject.
		* @param api - the route's wire protocol; unset takes the schema's own set.
		* @param levels - the schema's reasoning-level choices.
		* @returns a fresh effort map keyed in escalation order.
		*/
		function createDefaultReasoningEfforts(api, levels) {
			const result = {};
			for (const level of protocolReasoningLevels(api, levels)) result[level] = level === "off" ? null : level;
			return result;
		}
		// src/client/utils.ts
		/** Accepted capacity spellings: a decimal count with an optional unit suffix. */
		const CAPACITY_PATTERN = /^(\d+(?:\.\d+)?)\s*([kmgtb]|kib|mib|gib|tib|kb|mb|gb|tb|ki|mi|gi|ti)?$/i;
		/**
		* Decimal count scales. The single-letter `B` suffix belongs to the
		* K/M/G/B/T short-scale family (1B = 1,000,000,000), NOT to the byte unit:
		* capacities are counts and byte limits spell binary sizes as `KiB`/`MiB`/
		* `GiB`/`TiB` or decimal `KB`/`MB`/`GB`/`TB`. `1B` = 1e9 is covered by
		* test/model-config.test.mjs ("parses K/M/G/B/T and Ki/Mi/Gi/Ti capacity
		* spellings into numbers").
		*/
		const DECIMAL_SCALES = {
			k: 1e3,
			kb: 1e3,
			m: 1e6,
			mb: 1e6,
			g: 1e9,
			gb: 1e9,
			b: 1e9,
			t: 1e12,
			tb: 1e12
		};
		const BINARY_SCALES = {
			ki: 1024,
			kib: 1024,
			mi: 1048576,
			mib: 1048576,
			gi: 0x40000000,
			gib: 0x40000000,
			ti: 0x10000000000,
			tib: 0x10000000000
		};
		/**
		* Read a typed capacity, so a user can write `256K`, `1M`, `128MiB`, `20MB` etc.
		* instead of counting zeroes. The stored value stays a plain number.
		* @param text - raw field text.
		* @returns the count; `undefined` when blank (inherit), `NaN` when unreadable
		*   (rejected by validation before any write).
		*/
		function parseCapacity(text) {
			const trimmed = text.trim();
			if (trimmed.length === 0) return void 0;
			const match = CAPACITY_PATTERN.exec(trimmed);
			if (match === null) return NaN;
			const suffix = match[2]?.toLowerCase();
			let scale = 1;
			if (suffix) {
				if (suffix in BINARY_SCALES) scale = BINARY_SCALES[suffix];
				else if (suffix in DECIMAL_SCALES) scale = DECIMAL_SCALES[suffix];
			}
			const scaled = Number(match[1]) * scale;
			const rounded = Math.round(scaled);
			return Math.abs(scaled - rounded) < 1e-6 ? rounded : scaled;
		}
		/**
		* Spell a stored count back in the shortest form that survives a round trip
		* through {@link parseCapacity}; a count that is not a whole number of
		* units stays written out.
		* @param value - stored capacity.
		* @returns the field text.
		*/
		function formatCapacity(value) {
			if (!Number.isInteger(value) || value <= 0) return String(value);
			if (value % 1e12 === 0) return `${String(value / 1e12)}T`;
			if (value % 1e9 === 0) return `${String(value / 1e9)}G`;
			if (value % 1e6 === 0) return `${String(value / 1e6)}M`;
			if (value % 1e3 === 0) return `${String(value / 1e3)}K`;
			if (value % 0x10000000000 === 0) return `${String(value / 0x10000000000)}Ti`;
			if (value % 0x40000000 === 0) return `${String(value / 0x40000000)}Gi`;
			if (value % 1048576 === 0) return `${String(value / 1048576)}Mi`;
			if (value % 1024 === 0) return `${String(value / 1024)}Ki`;
			return String(value);
		}
		function isObject(value) {
			return value !== null && typeof value === "object" && !Array.isArray(value);
		}
		function owns(value, key) {
			return isObject(value) && Object.prototype.hasOwnProperty.call(value, key);
		}
		function clone(value) {
			if (Array.isArray(value)) return value.map((item) => clone(item));
			if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
			return value;
		}
		function equal(left, right) {
			if (left === right) return true;
			if (Array.isArray(left) || Array.isArray(right)) return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((item, index) => equal(item, right[index]));
			if (!isObject(left) || !isObject(right)) return false;
			const keys = Object.keys(left);
			return keys.length === Object.keys(right).length && keys.every((key) => owns(right, key) && equal(left[key], right[key]));
		}
		function at(source, path) {
			let current = source;
			for (const part of path) {
				if (!isObject(current) || !owns(current, part)) return void 0;
				current = current[part];
			}
			return current;
		}
		/**
		* Return a copy of one profile with a field replaced, deleting it when the
		* value is undefined. Generic over the profile shape so official, account and
		* pi-ai drafts all keep their own field types at the call site.
		* @param source - the profile to copy.
		* @param field - field key to replace.
		* @param value - replacement value, or undefined to delete the field.
		* @returns the copied profile.
		*/
		function setIn(source, field, value) {
			const next = Object.fromEntries(Object.entries(clone(source)));
			if (value === void 0) delete next[field];
			else next[field] = clone(value);
			return next;
		}
		/**
		* Read a Remote failure's message without assuming the concrete error class:
		* the carrier's failure type is structural on the wire, so a plain
		* `{ message }` stand-in and a full `RemoteError` both answer here.
		* @param error - the failed call's error branch.
		* @returns the human-readable message.
		*/
		function remoteErrorMessage(error) {
			if (error !== null && typeof error === "object" && "message" in error) {
				const message = error.message;
				if (typeof message === "string") return message;
			}
			return String(error);
		}
		function valueOf(response) {
			if (!response.ok) throw new Error(remoteErrorMessage(response.error));
			return response.value;
		}
		function responseMessage(error) {
			return error instanceof Error ? error.message : String(error);
		}
		function deriveKeyRef(provider) {
			return `${provider.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_API_KEY`;
		}
		// src/client/controls/inputs.tsx
		function TextInput({ id, type = "text", value, disabled = false, invalid = false, mono = false, placeholder, placeholderKey, ariaLabel, autoComplete, min, max, step, size = "md", onChange, onBlur }) {
			const { t } = useI18n();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
				id,
				type,
				size,
				mono,
				invalid,
				value: value === void 0 || value === null ? "" : String(value),
				disabled,
				placeholder: placeholderKey ? t(placeholderKey) : placeholder,
				"aria-label": ariaLabel,
				autoComplete,
				min,
				max,
				step,
				onBlur,
				onChange: (event) => {
					const raw = event.target.value;
					if (type === "number") onChange?.(raw === "" ? void 0 : Number(raw));
					else onChange?.(raw === "" ? void 0 : raw);
				}
			});
		}
		function CapacityInput({ value, allowLow = false, disabled = false, placeholder, placeholderKey, ariaLabel, onChange }) {
			const { t } = useI18n();
			const [buffer, setBuffer] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				setBuffer((current) => {
					if (current === void 0) return current;
					if (allowLow && current.trim().toLowerCase() === "low") return value === "low" ? current : void 0;
					const parsed = parseCapacity(current);
					return (parsed === void 0 ? value === void 0 : parsed === value) ? current : void 0;
				});
			}, [value, allowLow]);
			const display = buffer ?? (value === void 0 ? "" : value === "low" ? "low" : formatCapacity(value));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
				type: "text",
				inputMode: allowLow ? void 0 : "numeric",
				mono: true,
				value: display,
				disabled,
				placeholder: placeholderKey ? t(placeholderKey) : placeholder,
				"aria-label": ariaLabel,
				onBlur: () => setBuffer(void 0),
				onChange: (event) => {
					const raw = event.target.value;
					setBuffer(raw);
					if (allowLow && raw.trim().toLowerCase() === "low") {
						onChange?.("low");
						return;
					}
					const parsed = parseCapacity(raw);
					if (parsed === void 0) onChange?.(void 0);
					else if (!Number.isNaN(parsed)) onChange?.(parsed);
				}
			});
		}
		function Select({ id, value, onChange, disabled = false, invalid = false, size = "md", allowUnset = true, unsetKey = "controls.select.unset", unsetLabel, choiceKeyPrefix, choices = [], ariaLabel }) {
			const { t } = useI18n();
			const items = Array.isArray(choices) ? choices : [];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Select$1, {
				id,
				size,
				invalid,
				value: value === void 0 || value === null ? "" : String(value),
				disabled,
				"aria-label": ariaLabel,
				onChange: (event) => onChange?.(event.target.value === "" ? void 0 : event.target.value),
				children: [allowUnset ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
					value: "",
					children: unsetLabel ?? t(unsetKey)
				}) : null, items.map((choice) => {
					const optionValue = typeof choice === "string" ? choice : choice.value;
					const label = typeof choice === "string" ? choiceKeyPrefix ? t(choiceKeyPrefix + "." + choice) : choice : choice.label ?? (choice.labelKey ? t(choice.labelKey, choice.labelVars) : choiceKeyPrefix ? t(choiceKeyPrefix + "." + optionValue) : optionValue);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
						value: optionValue,
						children: label
					}, optionValue);
				})]
			});
		}
		function ProtocolSelect({ schema, view, value, onChange, disabled = false, allowUnset = false, ariaLabel }) {
			const derived = schema ? protocolChoices(schema, view) : [];
			const choices = derived.length > 0 ? derived : PROTOCOLS;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
				value: value ?? "openai-completions",
				onChange,
				disabled,
				allowUnset,
				choices: [...choices],
				choiceKeyPrefix: "controls.protocol",
				ariaLabel
			});
		}
		// src/client/controls/modalities.tsx
		function Modalities({ value, onChange, disabled = false }) {
			const { t } = useI18n();
			const selected = Array.isArray(value) ? value : [];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-ma-checks",
				children: MODALITIES.map((item) => {
					const checked = selected.includes(item);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						className: "dsh-ma-check-chip",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Checkbox, {
							checked,
							disabled,
							ariaLabel: t("controls.modality." + item),
							onChange: (nextChecked) => {
								const next = nextChecked ? [...selected.filter((entry) => entry !== item), item] : selected.filter((entry) => entry !== item);
								onChange?.(next);
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("controls.modality." + item) })]
					}, item);
				})
			});
		}
		// src/client/controls/key-value-list.tsx
		function KeyValueList({ kind, value, onChange, disabled = false, levels = [], values }) {
			const { t } = useI18n();
			const record = isObject(value) ? value : {};
			const isEfforts = kind === "efforts";
			const levelChoices = isEfforts ? [...levels] : [];
			const entries = isEfforts ? Object.entries(record).sort(([a], [b]) => {
				const indexA = levelChoices.indexOf(a);
				const indexB = levelChoices.indexOf(b);
				return (indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA) - (indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB);
			}) : Object.entries(record);
			const sortEfforts = (nextRecord) => {
				const sorted = {};
				for (const level of levelChoices) if (Object.prototype.hasOwnProperty.call(nextRecord, level)) sorted[level] = nextRecord[level];
				for (const [key, entry] of Object.entries(nextRecord)) if (!Object.prototype.hasOwnProperty.call(sorted, key)) sorted[key] = entry;
				return sorted;
			};
			const setEntry = (from, to, nextValue) => {
				const targetKey = to ?? "";
				const next = {};
				for (const [key, entryValue] of entries) next[key === from ? targetKey : key] = key === from ? nextValue ?? null : entryValue;
				onChange?.(isEfforts ? sortEfforts(next) : next);
			};
			const add = () => {
				if (isEfforts) {
					const available = levelChoices.find((level) => !Object.prototype.hasOwnProperty.call(record, level));
					if (available !== void 0) onChange?.(sortEfforts({
						...record,
						[available]: available === "off" ? null : available
					}));
					return;
				}
				let index = 1;
				let name = "X-Custom-" + String(index);
				while (Object.prototype.hasOwnProperty.call(record, name)) {
					index += 1;
					name = "X-Custom-" + String(index);
				}
				onChange?.({
					...record,
					[name]: ""
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ma-kv-list",
				children: [entries.map(([key, entryValue], index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-kv-row",
					children: [
						isEfforts ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
							value: key,
							disabled,
							allowUnset: false,
							choices: levelChoices,
							choiceKeyPrefix: "controls.reasoningLevel",
							onChange: (nextKey) => setEntry(key, nextKey, entryValue)
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
							value: key,
							disabled,
							mono: true,
							placeholder: t("controls.keyValue.headers.keyPlaceholder"),
							ariaLabel: t("controls.keyValue.headers.keyPlaceholder"),
							onChange: (nextKey) => setEntry(key, nextKey === void 0 ? "" : String(nextKey), entryValue)
						}),
						isEfforts && values !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
							value: entryValue === null ? "" : String(entryValue),
							disabled,
							allowUnset: key === "off",
							unsetLabel: t("controls.keyValue.efforts.offValuePlaceholder"),
							choices: [...values],
							onChange: (nextValue) => setEntry(key, key, nextValue ?? null)
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
							value: entryValue === null ? "" : entryValue,
							disabled,
							type: kind === "budgets" ? "number" : "text",
							min: kind === "budgets" ? 0 : void 0,
							placeholder: isEfforts ? key === "off" ? t("controls.keyValue.efforts.offValuePlaceholder") : t("controls.keyValue.efforts.valuePlaceholder") : t("controls.keyValue.headers.valuePlaceholder"),
							ariaLabel: isEfforts ? t("controls.keyValue.efforts.valuePlaceholder") : t("controls.keyValue.headers.valuePlaceholder"),
							onChange: (nextValue) => {
								const nextText = nextValue === void 0 ? "" : String(nextValue);
								setEntry(key, key, isEfforts && key === "off" && nextText === "" ? null : kind === "budgets" ? nextValue : nextText);
							}
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconButton, {
							danger: true,
							disabled,
							title: t("controls.keyValue.remove"),
							"aria-label": t("controls.keyValue.remove"),
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrash, { size: 14 }),
							onClick: () => {
								const next = { ...record };
								delete next[key];
								onChange?.(next);
							}
						})
					]
				}, key + "-" + String(index))), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					size: "sm",
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPlus, { size: 14 }),
					disabled: disabled || isEfforts && entries.length >= levelChoices.length,
					onClick: add,
					children: isEfforts ? t("controls.keyValue.efforts.add") : kind === "headers" ? t("controls.keyValue.headers.add") : t("addEffort")
				}) })]
			});
		}
		// src/client/compat.ts
		/**
		* Every compat field the pi-ai adapter offers, in the schema's declaration
		* order. `COMPAT_PROTOCOL_FIELDS` below names which protocol offers which.
		*/
		const COMPAT_FIELDS = [
			{
				key: "supportsStore",
				kind: "boolean"
			},
			{
				key: "supportsDeveloperRole",
				kind: "boolean"
			},
			{
				key: "supportsReasoningEffort",
				kind: "boolean"
			},
			{
				key: "supportsUsageInStreaming",
				kind: "boolean"
			},
			{
				key: "supportsFinishReason",
				kind: "boolean"
			},
			{
				key: "maxTokensField",
				kind: "enum",
				choices: MAX_TOKENS_FIELDS
			},
			{
				key: "requiresToolResultName",
				kind: "boolean"
			},
			{
				key: "requiresAssistantAfterToolResult",
				kind: "boolean"
			},
			{
				key: "requiresNonNullAssistantContent",
				kind: "boolean"
			},
			{
				key: "requiresToolsWithToolHistory",
				kind: "boolean"
			},
			{
				key: "requiresThinkingAsText",
				kind: "boolean"
			},
			{
				key: "requiresReasoningContentOnAssistantMessages",
				kind: "boolean"
			},
			{
				key: "thinkingFormat",
				kind: "enum",
				choices: THINKING_FORMATS
			},
			{
				key: "chatTemplateKwargs",
				kind: "json",
				wide: true
			},
			{
				key: "chatTemplateArgs",
				kind: "json",
				wide: true
			},
			{
				key: "supportsThinkingTokenBudget",
				kind: "boolean"
			},
			{
				key: "thinkingTokenBudgetField",
				kind: "enum",
				choices: THINKING_TOKEN_BUDGET_FIELDS
			},
			{
				key: "vllmPriority",
				kind: "integer"
			},
			{
				key: "supportsMaxOutputTokens",
				kind: "boolean"
			},
			{
				key: "supportsStrictMode",
				kind: "boolean"
			},
			{
				key: "thinkingConfig",
				kind: "enum",
				choices: GOOGLE_THINKING_CONFIGS
			},
			{
				key: "requiresToolCallId",
				kind: "boolean"
			},
			{
				key: "cacheControlFormat",
				kind: "enum",
				choices: CACHE_CONTROL_FORMATS
			},
			{
				key: "promptCacheKeyMode",
				kind: "enum",
				choices: PROMPT_CACHE_KEY_MODES
			},
			{
				key: "supportsLongCacheRetention",
				kind: "boolean"
			},
			{
				key: "supportsEagerToolInputStreaming",
				kind: "boolean"
			},
			{
				key: "supportsCacheControlOnTools",
				kind: "boolean"
			},
			{
				key: "supportsTemperature",
				kind: "boolean"
			},
			{
				key: "forceAdaptiveThinking",
				kind: "boolean"
			},
			{
				key: "allowEmptySignature",
				kind: "boolean"
			},
			{
				key: "supportsStrictTools",
				kind: "boolean"
			},
			{
				key: "supportsMessageThreads",
				kind: "boolean"
			},
			{
				key: "supportsMidConvoSystemMessages",
				kind: "boolean"
			},
			{
				key: "supportsMidConvoToolChanges",
				kind: "boolean"
			}
		];
		/** Compat keys each wire protocol accepts, in declaration order. */
		const COMPAT_PROTOCOL_FIELDS = {
			"openai-completions": [
				"thinkingFormat",
				"supportsReasoningEffort",
				"supportsDeveloperRole",
				"supportsStore",
				"supportsUsageInStreaming",
				"supportsFinishReason",
				"maxTokensField",
				"requiresToolResultName",
				"requiresAssistantAfterToolResult",
				"requiresNonNullAssistantContent",
				"requiresToolsWithToolHistory",
				"requiresThinkingAsText",
				"requiresReasoningContentOnAssistantMessages",
				"chatTemplateKwargs",
				"chatTemplateArgs",
				"supportsThinkingTokenBudget",
				"thinkingTokenBudgetField",
				"vllmPriority",
				"supportsStrictMode",
				"cacheControlFormat",
				"promptCacheKeyMode",
				"supportsLongCacheRetention"
			],
			"openai-responses": [
				"supportsDeveloperRole",
				"supportsMaxOutputTokens",
				"supportsStrictMode",
				"promptCacheKeyMode",
				"supportsLongCacheRetention"
			],
			"anthropic-messages": [
				"supportsTemperature",
				"forceAdaptiveThinking",
				"supportsEagerToolInputStreaming",
				"supportsCacheControlOnTools",
				"allowEmptySignature",
				"supportsStrictTools",
				"supportsMessageThreads",
				"supportsMidConvoSystemMessages",
				"supportsMidConvoToolChanges",
				"supportsLongCacheRetention"
			],
			"google-generative-ai": [
				"supportsStrictMode",
				"thinkingConfig",
				"requiresToolCallId"
			]
		};
		/**
		* The compat fields one route's protocol offers, in table order.
		* @param api - the route's wire protocol. An unset protocol takes
		*   {@link DEFAULT_PROTOCOL}; an unknown protocol has no compat type, so it
		*   offers no fields (the adapter refuses or ignores them).
		* @returns the offered fields; empty when the protocol declares no compat type.
		*/
		function compatFields(api) {
			const key = api ?? "openai-completions";
			if (!Object.prototype.hasOwnProperty.call(COMPAT_PROTOCOL_FIELDS, key)) return [];
			const allowed = COMPAT_PROTOCOL_FIELDS[key];
			return COMPAT_FIELDS.filter((field) => allowed.includes(field.key));
		}
		/**
		* Report whether a compat entry carries a value at all. An absent key, an empty
		* string, and an empty object all mean "not configured": schemastery materializes
		* an absent dict as `{}`, so an empty one states nothing.
		* @param value - one compat entry's value.
		* @returns whether the entry should be treated as configured.
		*/
		function compatValueConfigured(value) {
			if (value === void 0 || value === null || value === "") return false;
			if (typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0) return false;
			return true;
		}
		/**
		* Reduce one compat dict to the keys the route's protocol accepts, dropping
		* entries that state nothing. The editor, the page and the save path all use
		* this so a protocol switch cannot leave a key behind that will be rejected.
		* @param compat - the drafted compat dict.
		* @param api - the route's wire protocol as currently drafted.
		* @returns the accepted entries, or undefined when none survive.
		*/
		function filterCompatForProtocol(compat, api) {
			if (compat === void 0) return void 0;
			const allowed = new Set(compatFields(api).map((field) => field.key));
			const filtered = {};
			for (const [key, value] of Object.entries(compat)) if (allowed.has(key) && compatValueConfigured(value)) filtered[key] = value;
			return Object.keys(filtered).length === 0 ? void 0 : filtered;
		}
		// src/client/controls/compat-editor.tsx
		function parseJsonObject(text) {
			if (text.trim().length === 0) return { ok: false };
			try {
				return {
					ok: true,
					value: JSON.parse(text)
				};
			} catch {
				return { ok: false };
			}
		}
		function formatJsonObject(value) {
			return value === void 0 ? "" : JSON.stringify(value, null, 2);
		}
		function JsonObjectField({ field, value, disabled, onChange }) {
			const { t } = useI18n();
			const label = t("controls.compat." + field.key);
			const [text, setText] = (0, react.useState)(() => formatJsonObject(value));
			(0, react.useEffect)(() => {
				setText((current) => {
					if (current.trim().length === 0) return value === void 0 ? current : formatJsonObject(value);
					const currentParsed = parseJsonObject(current);
					return currentParsed.ok && equal(currentParsed.value, value) ? current : formatJsonObject(value);
				});
			}, [value]);
			const parsed = parseJsonObject(text);
			const blank = text.trim().length === 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
				full: field.wide === true,
				label,
				error: blank || parsed.ok ? void 0 : t("validation.json"),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Textarea, {
					mono: true,
					rows: 4,
					spellCheck: false,
					value: text,
					disabled,
					placeholder: t("controls.compat." + field.key + "Placeholder"),
					"aria-label": label,
					onChange: (event) => {
						const next = event.target.value;
						setText(next);
						if (next.trim().length === 0) {
							onChange(void 0);
							return;
						}
						const result = parseJsonObject(next);
						if (result.ok) onChange(result.value);
					}
				})
			});
		}
		/**
		* Protocol-driven compatibility editor: field set and control kinds come
		* from compatFields(api), covering Google thinkingConfig and requiresToolCallId.
		*/
		function CompatEditor({ value, onChange, disabled = false, api, titleKey = "controls.compat.title", defaultOpen = false }) {
			const { t } = useI18n();
			const [open, setOpen] = (0, react.useState)(defaultOpen);
			const compat = isObject(value) ? value : {};
			const fields = compatFields(api);
			if (fields.length === 0) return null;
			const set = (field, nextValue) => {
				const next = { ...compat };
				if (nextValue === void 0 || nextValue === "") delete next[field];
				else next[field] = nextValue;
				onChange?.(filterCompatForProtocol(next, api));
			};
			const configuredCount = Object.entries(compat).filter(([key, entryValue]) => fields.some((field) => field.key === key) && compatValueConfigured(entryValue)).length;
			const control = (field) => {
				const label = t("controls.compat." + field.key);
				const current = compat[field.key];
				if (field.kind === "boolean") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label,
					full: field.wide === true,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
						value: typeof current === "boolean" ? String(current) : void 0,
						choices: [{
							value: "true",
							label: t("controls.boolean.supported")
						}, {
							value: "false",
							label: t("controls.boolean.unsupported")
						}],
						disabled,
						unsetKey: "controls.select.auto",
						onChange: (next) => set(field.key, next === void 0 ? void 0 : next === "true")
					})
				}, field.key);
				if (field.kind === "enum") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label,
					full: field.wide === true,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
						value: typeof current === "string" ? current : void 0,
						choices: [...field.choices ?? []],
						choiceKeyPrefix: "controls." + field.key,
						disabled,
						unsetKey: "controls.select.auto",
						onChange: (next) => set(field.key, next)
					})
				}, field.key);
				if (field.kind === "integer") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label,
					full: field.wide === true,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
						type: "number",
						step: 1,
						value: typeof current === "number" ? current : void 0,
						placeholder: t("controls.compat." + field.key + "Placeholder"),
						disabled,
						onChange: (next) => set(field.key, typeof next === "number" && Number.isFinite(next) ? Math.trunc(next) : void 0)
					})
				}, field.key);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(JsonObjectField, {
					field,
					value: current,
					disabled,
					onChange: (next) => set(field.key, next)
				}, field.key);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ma-subpanel",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-subpanel-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-subpanel-title",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(titleKey) }), configuredCount > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
							variant: "info",
							children: t("controls.compat.configuredCount", { count: configuredCount })
						}) : null]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						disabled,
						"aria-expanded": open,
						onClick: () => setOpen((prev) => !prev),
						children: t(open ? "action.collapse" : "action.expand")
					})]
				}), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsh-ma-subpanel-body",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormGrid, {
						columns: 2,
						children: fields.map((field) => control(field))
					})
				}) : null]
			});
		}
		// src/client/controls/reasoning-efforts-editor.tsx
		function ReasoningEffortsEditor({ value, onChange, disabled = false, titleKey = "models.field.reasoningEfforts", defaultOpen = false, api, levels }) {
			const { t } = useI18n();
			const [open, setOpen] = (0, react.useState)(defaultOpen);
			const schemaLevels = levels !== void 0 && levels.length > 0 ? levels : THINKING_LEVELS;
			const isCustom = isObject(value);
			const mode = value === false ? "disabled" : isCustom ? "custom" : "inherit";
			const configuredCount = isCustom ? Object.keys(value).length : 0;
			const badgeText = mode === "disabled" ? t("models.reasoning.disabled") : mode === "custom" ? t("models.reasoning.customCount", { count: configuredCount }) : t("models.reasoning.inherit");
			const handleModeChange = (nextMode) => {
				if (nextMode === "inherit") onChange(void 0);
				else if (nextMode === "disabled") onChange(false);
				else if (nextMode === "custom") onChange(createDefaultReasoningEfforts(api, schemaLevels));
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ma-subpanel",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-subpanel-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-subpanel-title",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(titleKey) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
							variant: mode === "custom" ? "info" : "neutral",
							children: badgeText
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						disabled,
						"aria-expanded": open,
						onClick: () => setOpen((prev) => !prev),
						children: t(open ? "action.collapse" : "action.expand")
					})]
				}), open ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-subpanel-body",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("models.field.reasoningEfforts"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
							value: mode,
							disabled,
							allowUnset: false,
							choices: [
								{
									value: "inherit",
									label: t("models.reasoning.inherit")
								},
								{
									value: "disabled",
									label: t("models.reasoning.disabled")
								},
								{
									value: "custom",
									label: t("models.reasoning.custom")
								}
							],
							onChange: handleModeChange
						})
					}), isCustom ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyValueList, {
						kind: "efforts",
						value,
						disabled,
						levels: protocolReasoningLevels(api, schemaLevels),
						...api === "google-generative-ai" ? { values: GEMINI_REASONING_LEVELS } : {},
						onChange: (nextValue) => onChange(nextValue)
					}) : null]
				}) : null]
			});
		}
		// src/client/controls/retry-policy.tsx
		function RetryPolicy({ value, onChange, disabled = false }) {
			const { t } = useI18n();
			const stored = isObject(value) ? value : {};
			const mode = stored.mode === "always" ? "always" : "normal";
			const maxRetries = typeof stored.maxRetries === "number" ? stored.maxRetries : void 0;
			const retryableCodes = Array.isArray(stored.retryableCodes) ? stored.retryableCodes.filter((code) => typeof code === "string") : void 0;
			const backoff = isObject(stored.backoff) ? stored.backoff : {};
			const emit = (next) => onChange?.(next.mode === "always" ? {
				mode: "always",
				backoff: next.backoff ?? backoff
			} : {
				mode: "normal",
				maxRetries: next.maxRetries ?? 5,
				retryableCodes: next.retryableCodes ?? [...DEFAULT_RETRYABLE_CODES],
				backoff: next.backoff ?? backoff
			});
			const setBackoff = (field, next) => emit({
				mode,
				backoff: {
					...backoff,
					[field]: next
				}
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
				columns: 2,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("controls.retry.modeLabel"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
							value: mode,
							allowUnset: false,
							disabled,
							choices: [{
								value: "normal",
								label: t("controls.retry.mode.normal")
							}, {
								value: "always",
								label: t("controls.retry.mode.always")
							}],
							onChange: (next) => emit({ mode: next === "always" ? "always" : "normal" })
						})
					}),
					mode === "normal" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("controls.retry.maxRetries"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
							type: "number",
							min: 0,
							step: 1,
							value: maxRetries,
							disabled,
							onChange: (next) => emit({
								mode: "normal",
								maxRetries: typeof next === "number" ? next : void 0
							})
						})
					}) : null,
					mode === "normal" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("controls.retry.retryableCodes"),
						full: true,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
							value: retryableCodes ? retryableCodes.join(", ") : "",
							disabled,
							onChange: (next) => emit({
								mode: "normal",
								retryableCodes: String(next ?? "").split(/[,\s]+/).map((item) => item.trim()).filter(Boolean)
							})
						})
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("controls.retry.initialDelayMs"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
							type: "number",
							min: 1,
							max: MAX_TIMER_DELAY_MS,
							value: backoff.initialDelayMs,
							disabled,
							onChange: (next) => setBackoff("initialDelayMs", next)
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("controls.retry.maxDelayMs"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
							type: "number",
							min: 1,
							max: MAX_TIMER_DELAY_MS,
							value: backoff.maxDelayMs,
							disabled,
							onChange: (next) => setBackoff("maxDelayMs", next)
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label: t("controls.retry.jitterRatio"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
							type: "number",
							min: 0,
							max: 1,
							step: .01,
							value: backoff.jitterRatio,
							disabled,
							onChange: (next) => setBackoff("jitterRatio", next)
						})
					})
				]
			});
		}
		// src/client/providers/deepseek-shared.tsx
		function num(value) {
			return typeof value === "number" ? value : void 0;
		}
		function str(value) {
			return typeof value === "string" ? value : void 0;
		}
		/**
		* The 22 DeepSeek Messages/listing protocol fields shared by llm-deepseek and
		* llm-deepseek-account (everything except apiKeyEnv, models, and modelOverrides).
		*/
		function DeepSeekProtocolFields({ draft, onSet, disabled = false, connectionExtra }) {
			const { t } = useI18n();
			const record = draft;
			const capacity = (field, placeholderKey) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
				label: t("field." + field),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityInput, {
					value: num(record[field]),
					disabled,
					ariaLabel: t("field." + field),
					placeholderKey,
					onChange: (next) => onSet(field, next)
				})
			}, field);
			const counter = (field, min, max, placeholderKey) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
				label: t("field." + field),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
					type: "number",
					value: num(record[field]),
					min,
					max,
					step: 1,
					disabled,
					ariaLabel: t("field." + field),
					placeholder: placeholderKey ? t(placeholderKey) : void 0,
					onChange: (next) => onSet(field, next)
				})
			}, field);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ma-provider-form",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
							className: "dsh-ma-group-title",
							children: t("group.connection")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
							columns: 2,
							children: [connectionExtra, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
								label: t("field.baseURL"),
								full: true,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									mono: true,
									value: str(record.baseURL) ?? "",
									disabled,
									placeholder: t("placeholder.officialBaseURL"),
									onChange: (event) => onSet("baseURL", event.target.value === "" ? void 0 : event.target.value)
								})
							})]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
							className: "dsh-ma-group-title",
							children: t("group.officialReasoning")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
							columns: 2,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("field.thinking"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
										value: str(record.thinking),
										choices: [...OFFICIAL_THINKING],
										choiceKeyPrefix: "option.thinking",
										disabled,
										onChange: (next) => onSet("thinking", next)
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("field.reasoningEffort"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
										value: str(record.reasoningEffort),
										choices: [...OFFICIAL_REASONING],
										choiceKeyPrefix: "option.thinking",
										disabled,
										onChange: (next) => onSet("reasoningEffort", next)
									})
								}),
								capacity("defaultContextWindow", "placeholder.officialDefaultContextWindow"),
								capacity("maxTokens", "placeholder.officialMaxTokens")
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
							className: "dsh-ma-group-title",
							children: t("group.vision")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
							columns: 2,
							children: [
								capacity("maxRequestFilesBytes", "placeholder.maxRequestFilesBytes"),
								capacity("maxInlineRequestImageBytes", "placeholder.maxInlineRequestImageBytes"),
								counter("maxImagesPerRequest", 1, Number.MAX_SAFE_INTEGER, "placeholder.maxImagesPerRequest"),
								counter("filesApiTimeoutMs", 1, MAX_TIMER_DELAY_MS, "placeholder.filesApiTimeoutMs"),
								capacity("imageOffloadByteQuantum", "placeholder.imageOffloadByteQuantum"),
								capacity("inlineImageOffloadByteQuantum", "placeholder.inlineImageOffloadByteQuantum"),
								counter("imageOffloadCountQuantum", 1, Number.MAX_SAFE_INTEGER, "placeholder.imageOffloadCountQuantum"),
								counter("fileExpiresAfterSeconds", 3600, 2592e3, "placeholder.fileExpiresAfterSeconds"),
								counter("fileRefreshMarginSeconds", 0, Number.MAX_SAFE_INTEGER, "placeholder.fileRefreshMarginSeconds"),
								counter("fileQuotaCleanupBatch", 1, 1e3, "placeholder.fileQuotaCleanupBatch"),
								counter("fileUploadConcurrency", 1, 3, "placeholder.fileUploadConcurrency"),
								counter("fileUploadMaxRetries", 0, 2, "placeholder.fileUploadMaxRetries"),
								counter("fileUploadRetryDelayMs", 1, MAX_TIMER_DELAY_MS, "placeholder.fileUploadRetryDelayMs")
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
							className: "dsh-ma-group-title",
							children: t("group.flowRetry")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
							columns: 2,
							children: [
								counter("streamIdleTimeoutMs", 1, MAX_TIMER_DELAY_MS),
								counter("modelsTimeoutMs", 1, MAX_TIMER_DELAY_MS, "placeholder.modelsTimeoutMs"),
								counter("modelsMaxAgeMs", 0, MAX_TIMER_DELAY_MS, "placeholder.modelsMaxAgeMs"),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("field.retryPolicy"),
									full: true,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RetryPolicy, {
										value: record.retryPolicy,
										disabled,
										onChange: (next) => onSet("retryPolicy", next)
									})
								})
							]
						})]
					})
				]
			});
		}
		// src/client/commit.ts
		/**
		* Apply one draft: write the profile, then the credential, then reload.
		*
		* The order is the point. The profile write is the one the Host fences with a
		* revision and validates against the namespace schema, so a refusal there means
		* nothing else should happen; the credential write is a separate store that is
		* idempotent, so it goes second and its failure leaves a provider whose model
		* list is already saved and only the key outstanding. Doing it the other way
		* round used to leave a stored key on a profile the Host had refused.
		* @param request - the batch, its credential follow-up, and the reload.
		* @returns the outcome the caller renders.
		*/
		async function commit(request) {
			if (!await writeOps(request.form, request.ops)) return { kind: "conflict" };
			if (request.credential !== void 0) try {
				const response = await request.api.credentials.set({
					ref: request.credential.ref,
					value: request.credential.value
				});
				if (!response.ok) return {
					kind: "credential-failed",
					message: remoteErrorMessage(response.error)
				};
			} catch (error) {
				return {
					kind: "credential-failed",
					message: responseMessage(error)
				};
			}
			try {
				await request.reload();
			} catch (error) {
				return {
					kind: "failed",
					message: responseMessage(error)
				};
			}
			return { kind: "written" };
		}
		/**
		* Remove one provider profile and the credential it owns.
		*
		* The credential goes first, matching the Host's own page: both unsets are
		* idempotent, so a second-step failure leaves the row visible and the whole
		* delete safely retryable.
		* @param request - the path to clear, its credential, and the reload.
		* @returns the outcome the caller renders.
		*/
		async function removeProfile(request) {
			if (request.credentialRef !== void 0) try {
				const response = await request.api.credentials.unset({ ref: request.credentialRef });
				if (!response.ok) return {
					kind: "failed",
					message: remoteErrorMessage(response.error)
				};
			} catch (error) {
				return {
					kind: "failed",
					message: responseMessage(error)
				};
			}
			if (!await writeOps(request.form, [{
				op: "unset",
				path: [...request.path]
			}])) return { kind: "conflict" };
			try {
				await request.reload();
			} catch (error) {
				return {
					kind: "failed",
					message: responseMessage(error)
				};
			}
			return { kind: "written" };
		}
		/**
		* The message a caller shows for one outcome, or undefined when it succeeded.
		* @param outcome - what {@link commit} or {@link removeProfile} returned.
		* @param t - translator for the active language; defaults to English.
		* @returns the localized failure text.
		*/
		function outcomeMessage(outcome, t = translateEnglish) {
			if (outcome.kind === "written") return void 0;
			if (outcome.kind === "conflict") return t("validation.writeConflict");
			return outcome.message;
		}
		/**
		* Diff one drafted subtree against the user layer it came from, naming only the
		* fields that differ. A field present in the draft but absent from the baseline
		* becomes a set; a field the baseline had and the draft dropped becomes an
		* unset. Fields absent from both produce no op.
		* @param path - path of the subtree inside the namespace's user layer.
		* @param baseline - the user layer as loaded.
		* @param draft - the subtree as edited.
		* @returns ordered path operations; empty when nothing changed.
		*/
		function diffProfile(path, baseline, draft) {
			const previous = isRecord(baseline) ? baseline : {};
			const current = draft;
			const ops = [];
			for (const [field, value] of Object.entries(current)) {
				if (value === void 0) continue;
				if (!owns(previous, field) || !equal(previous[field], value)) ops.push({
					op: "set",
					path: [...path, field],
					value: clone(value)
				});
			}
			for (const field of Object.keys(previous)) if (!owns(current, field) || current[field] === void 0) ops.push({
				op: "unset",
				path: [...path, field]
			});
			return ops;
		}
		/**
		* Narrow untrusted wire data to a plain object.
		* @param value - candidate value.
		* @returns whether it is a non-array object.
		*/
		function isRecord(value) {
			return value !== null && typeof value === "object" && !Array.isArray(value);
		}
		// src/client/listing.ts
		/** The official origin `/models` is requested from. */
		const OFFICIAL_ORIGIN = "https://api.deepseek.com";
		/**
		* Whether one endpoint string addresses the official origin.
		*
		* The adapter compares the Messages origin, and an unset `baseURL` falls back
		* to `$DEEPSEEK_BASE_URL` and then the public API. The environment layer is
		* invisible from the browser, so an unset field is read as the official
		* default — the same assumption the adapter starts from on a stock install.
		* @param baseURL - the route's drafted `baseURL`, when it sets one.
		* @returns whether the route is expected to use the official origin.
		*/
		function onOfficialOrigin(baseURL) {
			if (typeof baseURL !== "string" || baseURL.trim().length === 0) return true;
			try {
				return new URL(baseURL.trim()).origin === OFFICIAL_ORIGIN;
			} catch {
				return false;
			}
		}
		/**
		* Classify the official route's catalog against the schema's built-in default.
		*
		* The comparison is structural and order-sensitive, the same way the adapter's
		* own `isBuiltInCatalog` compares the resolved catalog with the built-in one.
		* The adapter normalizes before comparing (it fills `inputModalities`), while
		* this reader compares the stored JSON; that makes the page marginally
		* stricter — a hand-written list spelling out the defaults reads as customized
		* — which is the safe direction: the page never claims the listing is off when
		* it is on, only the reverse, and the "Restore defaults" action clears it.
		* @param user - the namespace's raw user layer.
		* @param builtIn - the schema default for the route's `models` field.
		* @returns the listing relationship the editor describes.
		*/
		function listingFollow(user, builtIn) {
			const stored = isObject(user) ? user : {};
			if (!owns(stored, "models")) return "following";
			if (builtIn === void 0) return "customized";
			return equal(stored.models, builtIn) ? "following" : "customized";
		}
		/**
		* Classify one route and its endpoint together.
		* @param view - the official namespace view.
		* @param baseURL - the drafted `baseURL`.
		* @param builtIn - the schema default for `models`.
		* @returns the listing relationship, endpoint condition included.
		*/
		function listingStateFor(view, baseURL, builtIn) {
			if (!onOfficialOrigin(baseURL)) return "not-applicable";
			return listingFollow(view?.user, builtIn);
		}
		/**
		* The write that returns a customized route to the listing.
		*
		* Removing `models` from the user layer lets the schema default resolve again,
		* which is what the adapter reads as "not customized" and what makes the next
		* access request the listing even while a cached answer is still fresh.
		* @param path - the profile's path inside the namespace user layer.
		* @returns one ordered path operation.
		*/
		function restoreDefaultOps(path) {
			return [{
				op: "unset",
				path: [...path, "models"]
			}];
		}
		// src/client/state.ts
		/**
		* The disclosed input types we can actually store, in wire order. An endpoint
		* may echo anything; narrowing here keeps a malformed value out of the draft.
		* @param candidate - one discovered model.
		* @returns the recognized modalities, empty when none were disclosed.
		*/
		function disclosedModalities(candidate) {
			return Array.isArray(candidate.inputModalities) ? candidate.inputModalities.filter((item) => MODALITIES.includes(item)) : [];
		}
		/**
		* Project one discovered candidate onto the model shape a pi-ai route stores.
		* `description` is deliberately dropped: it exists only in the official
		* catalog's model entry, not in `PiAiModelProfile`.
		* @param candidate - one discovered model.
		* @returns the profile fields the discovered facts can fill.
		*/
		function discoveredModelProfile(candidate) {
			const modalities = disclosedModalities(candidate);
			return {
				...candidate.id ? { id: candidate.id } : {},
				...candidate.name ? { name: candidate.name } : {},
				...typeof candidate.contextWindow === "number" ? { contextWindow: candidate.contextWindow } : {},
				...typeof candidate.maxTokens === "number" ? { maxTokens: candidate.maxTokens } : {},
				...modalities.length > 0 ? { input: modalities } : {}
			};
		}
		/**
		* Initial editor state for one profile path.
		* @param namespace - namespace view carrying the resolved value and user layer.
		* @param path - path of the profile inside the namespace.
		* @param fields - the schema-derived field list to mark inherited/overridden;
		*   omitted, the keys present in the profile and user layer are used.
		* @returns the cloned profile and its per-field explicit map.
		*/
		function initialEditorState(namespace, path, fields = []) {
			const profile = clone(at(namespace?.value, path) || {});
			const user = at(namespace?.user, path) || {};
			const names = /* @__PURE__ */ new Set([
				...fields,
				...Object.keys(profile),
				...isObject(user) ? Object.keys(user) : []
			]);
			return {
				profile,
				explicit: Object.fromEntries([...names].map((field) => [field, owns(user, field)]))
			};
		}
		function hasUserProfile(namespace, path) {
			return isObject(at(namespace?.user, path));
		}
		/**
		* Filter one model entry's `compat` to the fields its protocol accepts,
		* returning a new entry when anything is dropped.
		*/
		function filterEntryCompat(entry, api) {
			if (!owns(entry, "compat")) return entry;
			const cleaned = filterCompatForProtocol(entry.compat, api);
			const next = { ...entry };
			if (cleaned === void 0) delete next.compat;
			else next.compat = cleaned;
			return next;
		}
		/**
		* Filter model-level and route-level `compat` to only retain fields supported
		* by the route's drafted protocol. When `api` is undefined, keep `compat`
		* untouched.
		* @param profile - the profile about to be saved.
		* @param api - the route's protocol as currently drafted.
		* @returns a profile with every `compat` entry filtered to valid fields for `api`.
		*/
		function stripModelCompat(profile, api) {
			if (api === void 0) return profile;
			const next = { ...profile };
			if (owns(next, "compat")) {
				const cleaned = filterCompatForProtocol(next.compat, api);
				if (cleaned === void 0) delete next.compat;
				else next.compat = cleaned;
			}
			if (Array.isArray(next.models)) next.models = next.models.map((model) => filterEntryCompat(model, api));
			if (isObject(next.modelOverrides)) {
				const overrides = {};
				for (const [id, model] of Object.entries(next.modelOverrides)) overrides[id] = filterEntryCompat(model, api);
				next.modelOverrides = overrides;
			}
			return next;
		}
		// src/client/plan.ts
		/**
		* Turn one drafted profile into the batch a commit writes, the profile a
		* validator judges, and the credential step that follows.
		*
		* This is the module the old save path was missing: it built `ops` from one
		* projection and handed a second projection to the validator, so a field could
		* pass validation and never be written (or the reverse). Both now come from the
		* same cleaned draft, and the two tests below assert they agree.
		* @param input - the draft, its baseline, and the credential the user typed.
		* @returns the ops, the profile they describe, and the optional credential.
		*/
		function planSave(input) {
			const cleaned = stripModelCompat(input.draft, input.draft.api);
			const since = stripModelCompat(input.baseline.profile, input.baseline.profile.api);
			const wasExplicit = input.baseline.explicit;
			const ops = [];
			const fieldOrder = input.chosen.includes("apiKeyEnv") ? input.chosen : [...input.chosen, "apiKeyEnv"];
			for (const field of fieldOrder) {
				const value = at(cleaned, [field]);
				const present = input.explicit[field] === true;
				if (wasExplicit[field] === true && !present) {
					ops.push({
						op: "unset",
						path: [...input.row.settingsPath, field]
					});
					continue;
				}
				if (value === void 0) continue;
				if (!present) continue;
				if (wasExplicit[field] === true && equal(at(since, [field]), value)) continue;
				ops.push({
					op: "set",
					path: [...input.row.settingsPath, field],
					value: clone(value)
				});
			}
			const namesApiKey = typeof cleaned.apiKeyEnv === "string";
			const credential = input.keyValue ? {
				ref: input.keyRef,
				value: input.keyValue
			} : void 0;
			if (credential !== void 0 && !namesApiKey) ops.push({
				op: "set",
				path: [...input.row.settingsPath, "apiKeyEnv"],
				value: input.keyRef
			});
			return {
				ops,
				profile: Object.fromEntries(input.chosen.filter((name) => name === "api" && (input.row.declared === true || input.explicit.api === true || cleaned.api !== void 0) || (name === "apiKeyEnv" ? namesApiKey || credential !== void 0 : input.explicit[name] === true)).map((name) => [name, name === "apiKeyEnv" && !namesApiKey ? input.keyRef : at(cleaned, [name])])),
				...credential === void 0 ? {} : { credential }
			};
		}
		/**
		* Diff a profile against its baseline without the explicit-tracking layer.
		* The official editor has no override checkboxes: every field is always the
		* user's, so presence alone decides.
		* @param path - path of the profile inside the namespace's user layer.
		* @param baseline - the user layer as loaded.
		* @param draft - the drafted profile.
		* @returns ordered operations; empty when nothing changed.
		*/
		function planReplace(path, baseline, draft) {
			return diffProfile(path, baseline, draft);
		}
		// src/client/models/discovery-dialog.tsx
		function ModelDiscoveryDialog({ open = true, probe, existing, onApply, onClose }) {
			const { t } = useI18n();
			const [status, setStatus] = (0, react.useState)("loading");
			const [candidates, setCandidates] = (0, react.useState)([]);
			const [picked, setPicked] = (0, react.useState)(() => /* @__PURE__ */ new Set());
			const [query, setQuery] = (0, react.useState)("");
			const [failure, setFailure] = (0, react.useState)("");
			const searchRef = (0, react.useRef)(null);
			const settingsNs = probe.settingsNs ?? "llm-pi-ai";
			const { provider, baseURL, api, apiKey } = probe;
			(0, react.useEffect)(() => {
				if (!open) return;
				let active = true;
				setStatus("loading");
				setFailure("");
				setQuery("");
				setPicked(/* @__PURE__ */ new Set());
				const load = async () => {
					try {
						const models = valueOf(await probe.clientApi.llm.discoverModels({
							settingsNs,
							...provider ? { provider } : {},
							...baseURL ? { baseURL } : {},
							...api ? { api } : {},
							...apiKey ? { apiKey } : {}
						}));
						if (active) {
							setCandidates(Array.isArray(models) ? models : []);
							setStatus("ready");
						}
					} catch (error) {
						if (active) {
							setFailure(responseMessage(error));
							setStatus("error");
						}
					}
				};
				load();
				return () => {
					active = false;
				};
			}, [
				open,
				probe.clientApi,
				settingsNs,
				provider,
				baseURL,
				api,
				apiKey
			]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const onKeyDown = (event) => {
					if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
					const target = event.target;
					if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
					event.preventDefault();
					searchRef.current?.focus();
				};
				document.addEventListener("keydown", onKeyDown);
				return () => document.removeEventListener("keydown", onKeyDown);
			}, [open]);
			const needle = query.trim().toLowerCase();
			const filtered = candidates.filter((candidate) => !needle || String(candidate.id).toLowerCase().includes(needle) || String(candidate.name ?? "").toLowerCase().includes(needle));
			const selectable = filtered.filter((candidate) => !existing.has(candidate.id ?? ""));
			const selectedCount = selectable.filter((candidate) => picked.has(candidate.id ?? "")).length;
			const allSelected = selectable.length > 0 && selectedCount === selectable.length;
			const someSelected = selectedCount > 0;
			const toggleAll = (checked) => setPicked((current) => {
				const next = new Set(current);
				for (const candidate of selectable) if (checked) next.add(candidate.id);
				else next.delete(candidate.id);
				return next;
			});
			const toggleOne = (id) => setPicked((current) => {
				const next = new Set(current);
				if (!next.delete(id)) next.add(id);
				return next;
			});
			const selected = candidates.filter((candidate) => !existing.has(candidate.id) && picked.has(candidate.id));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
				open,
				onClose,
				size: "lg",
				title: t("models.discovery.title"),
				closeLabel: t("models.discovery.close"),
				description: existing.size > 0 ? t("discoverOverwrite", { count: existing.size }) : t("models.discovery.description"),
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					onClick: onClose,
					children: t("models.discovery.cancel")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "primary",
					disabled: selected.length === 0,
					onClick: () => onApply(selected),
					children: selected.length > 0 ? t("models.discovery.confirm", { count: selected.length }) : t("models.discovery.pickRequired")
				})] }),
				children: [
					status === "loading" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkeletonList, {
						rows: 4,
						ariaLabel: t("models.discovery.loading")
					}) : null,
					status === "error" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
						variant: "error",
						title: failure
					}) : null,
					status === "ready" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchInput, {
							ref: searchRef,
							value: query,
							onChange: setQuery,
							placeholder: t("models.discovery.searchPlaceholder"),
							"aria-label": t("models.discovery.searchLabel"),
							clearLabel: t("close")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-ma-discovery-bar",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "dsh-ma-check-chip",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Checkbox, {
									checked: allSelected,
									indeterminate: someSelected && !allSelected,
									disabled: selectable.length === 0,
									ariaLabel: t("models.discovery.selectFiltered"),
									onChange: toggleAll
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("models.discovery.selectFiltered") })]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ma-model-summary",
								children: t("models.discovery.confirm", { count: selected.length })
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListShell, { children: filtered.map((candidate) => {
							const id = candidate.id;
							const exists = existing.has(id);
							const modalities = disclosedModalities(candidate);
							const facts = [
								typeof candidate.contextWindow === "number" ? t("models.discovery.contextWindow", { value: formatCapacity(candidate.contextWindow) }) : null,
								typeof candidate.maxTokens === "number" ? t("models.discovery.maxTokens", { value: formatCapacity(candidate.maxTokens) }) : null,
								modalities.length > 0 ? t("models.discovery.inputModalities", { value: modalities.map((item) => t("controls.modality." + item)).join(", ") }) : null
							].filter(Boolean).join(" · ");
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-discovery-row" + (exists ? " dsh-ma-discovery-row--disabled" : ""),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "dsh-ma-row",
									style: { flex: 1 },
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Checkbox, {
										checked: picked.has(id),
										disabled: exists,
										ariaLabel: id,
										onChange: () => toggleOne(id)
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "dsh-ma-discovery-text",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-ma-discovery-name",
											children: candidate.name ? candidate.name + " (" + id + ")" : id
										}), facts ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsh-ma-discovery-facts",
											children: facts
										}) : null]
									})]
								}), exists ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: t("models.discovery.existing")
								}) : null]
							}, id);
						}) })
					] }) : null
				]
			});
		}
		// src/client/models/model-fields.tsx
		const PI_AI_MODEL_FIELDS = [
			{
				key: "id",
				labelKey: "models.field.id"
			},
			{
				key: "name",
				labelKey: "models.field.name"
			},
			{
				key: "contextWindow",
				labelKey: "models.field.contextWindow"
			},
			{
				key: "maxTokens",
				labelKey: "models.field.maxTokens"
			},
			{
				key: "input",
				labelKey: "models.field.input"
			},
			{
				key: "reasoningEfforts",
				labelKey: "models.field.reasoningEfforts",
				wide: true
			},
			{
				key: "compat",
				labelKey: "models.field.compat",
				wide: true
			}
		];
		const OFFICIAL_MODEL_FIELDS = [
			{
				key: "id",
				labelKey: "models.field.id"
			},
			{
				key: "name",
				labelKey: "models.field.name"
			},
			{
				key: "description",
				labelKey: "models.field.description",
				wide: true
			},
			{
				key: "contextWindow",
				labelKey: "models.field.contextWindow"
			},
			{
				key: "maxTokens",
				labelKey: "models.field.maxTokens"
			},
			{
				key: "inputModalities",
				labelKey: "models.field.inputModalities"
			},
			{
				key: "imagePixelBudget",
				labelKey: "models.field.imagePixelBudget"
			},
			{
				key: "imageTargetBytes",
				labelKey: "models.field.imageTargetBytes"
			},
			{
				key: "systemPromptUpdate",
				labelKey: "models.field.systemPromptUpdate"
			},
			{
				key: "toolUpdate",
				labelKey: "models.field.toolUpdate"
			}
		];
		function textOf(value) {
			return typeof value === "string" ? value : void 0;
		}
		function numberOf(value) {
			return typeof value === "number" ? value : void 0;
		}
		function ModelFields({ model, fields, api, disabled = false, levels, omitKeys = [], isOverride = false, onChange }) {
			const { t } = useI18n();
			const record = model;
			const omitted = new Set(omitKeys);
			const set = (field, value) => {
				const next = clone({ ...record });
				if (value === void 0) delete next[field];
				else next[field] = clone(value);
				if (field === "inputModalities") {
					const selected = Array.isArray(value) ? value : [];
					if (!selected.includes("image")) {
						if (selected.length > 0 || !isOverride) {
							delete next.imagePixelBudget;
							delete next.imageTargetBytes;
						}
					}
				}
				onChange(next);
			};
			const visible = fields.filter((field) => !omitted.has(field.key));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FormGrid, {
				columns: 2,
				children: visible.map((field) => {
					if (field.key === "reasoningEfforts") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: { gridColumn: "1 / -1" },
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ReasoningEffortsEditor, {
							value: model.reasoningEfforts,
							api,
							levels,
							disabled,
							titleKey: field.labelKey,
							onChange: (next) => set("reasoningEfforts", next)
						})
					}, field.key);
					if (field.key === "compat") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: { gridColumn: "1 / -1" },
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompatEditor, {
							value: model.compat,
							api,
							disabled,
							titleKey: field.labelKey,
							onChange: (next) => set("compat", next)
						})
					}, field.key);
					const label = t(field.labelKey);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
						label,
						full: field.wide === true,
						children: renderControl(field.key, label, record[field.key], disabled, t, set)
					}, field.key);
				})
			});
		}
		function renderControl(key, label, value, disabled, t, set) {
			if (key === "contextWindow" || key === "maxTokens") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityInput, {
				value: numberOf(value),
				disabled,
				ariaLabel: label,
				placeholderKey: key === "contextWindow" ? "placeholder.contextWindow" : "placeholder.maxTokens",
				onChange: (next) => set(key, next)
			});
			if (key === "imagePixelBudget") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityInput, {
				allowLow: true,
				value: typeof value === "number" || value === "low" ? value : void 0,
				disabled,
				ariaLabel: label,
				placeholderKey: "placeholder.imagePixelBudget",
				onChange: (next) => set(key, next)
			});
			if (key === "imageTargetBytes") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityInput, {
				value: numberOf(value),
				disabled,
				ariaLabel: label,
				placeholderKey: "placeholder.imageTargetBytes",
				onChange: (next) => set(key, next)
			});
			if (key === "input") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modalities, {
				value: Array.isArray(value) ? value : void 0,
				disabled,
				onChange: (next) => set("input", next.length === 0 ? void 0 : next)
			});
			if (key === "inputModalities") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modalities, {
				value: Array.isArray(value) ? value : void 0,
				disabled,
				onChange: (next) => set("inputModalities", next.length === 0 ? void 0 : next)
			});
			if (key === "systemPromptUpdate") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
				value: textOf(value),
				disabled,
				choices: [{
					value: "in-history",
					label: t("models.systemPromptUpdate.inHistory")
				}],
				unsetLabel: t("models.systemPromptUpdate.default"),
				onChange: (next) => set("systemPromptUpdate", next)
			});
			if (key === "toolUpdate") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
				value: textOf(value),
				disabled,
				choices: [{
					value: "in-history",
					label: t("models.toolUpdate.inHistory")
				}, {
					value: "addition-only",
					label: t("models.toolUpdate.additionOnly")
				}],
				unsetLabel: t("models.toolUpdate.default"),
				onChange: (next) => set("toolUpdate", next)
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
				mono: key === "id",
				value: textOf(value),
				disabled,
				ariaLabel: label,
				onChange: (next) => set(key, next)
			});
		}
		// src/client/models/model-list.tsx
		function uniqueCopyId(base, taken) {
			const stem = base.length > 0 ? base : "model";
			let candidate = stem + "-copy";
			let counter = 2;
			while (taken.has(candidate)) {
				candidate = stem + "-copy-" + String(counter);
				counter += 1;
			}
			return candidate;
		}
		function OverrideKeyInput({ recordKey, taken, disabled, onRename }) {
			const { t } = useI18n();
			const [buffer, setBuffer] = (0, react.useState)(recordKey);
			(0, react.useEffect)(() => {
				setBuffer(recordKey);
			}, [recordKey]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsh-ma-model-key",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("models.field.id"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
						mono: true,
						value: buffer,
						disabled,
						placeholder: t("models.override.idPlaceholder"),
						"aria-label": t("models.override.idPlaceholder"),
						onBlur: () => setBuffer(recordKey),
						onChange: (event) => {
							const next = event.target.value;
							setBuffer(next);
							const trimmed = next.trim();
							if (trimmed.length > 0 && !taken.has(trimmed)) onRename(trimmed);
						}
					})
				})
			});
		}
		function ModelList({ value, onChange, shape, fields, disabled = false, api, probe, addKey, levels }) {
			const { t } = useI18n();
			const [discovering, setDiscovering] = (0, react.useState)(false);
			const [expandedKey, setExpandedKey] = (0, react.useState)(null);
			const list = Array.isArray(value) ? value : [];
			const record = isObject(value) ? value : {};
			const entries = shape === "record" ? Object.entries(record).map(([key, model]) => ({
				key,
				model
			})) : list.map((model, index) => ({
				key: String(index),
				model
			}));
			const takenKeys = new Set(entries.map((entry) => entry.key));
			const takenIds = new Set(shape === "record" ? entries.map((entry) => entry.key).filter(Boolean) : entries.map((entry) => entry.model.id).filter((id) => Boolean(id)));
			const replaceAt = (key, model) => {
				if (shape === "record") {
					onChange({
						...record,
						[key]: model
					});
					return;
				}
				onChange(list.map((item, index) => String(index) === key ? model : item));
			};
			const cloneAt = (key, model) => {
				const copied = clone(model);
				if (shape === "record") {
					const copyId = uniqueCopyId(key, takenKeys);
					delete copied.id;
					const next = {};
					for (const [id, entry] of Object.entries(record)) {
						next[id] = entry;
						if (id === key) next[copyId] = copied;
					}
					onChange(next);
					setExpandedKey(copyId);
					return;
				}
				if (copied.id) copied.id = uniqueCopyId(copied.id, takenIds);
				const index = Number(key);
				onChange([
					...list.slice(0, index + 1),
					copied,
					...list.slice(index + 1)
				]);
				setExpandedKey(String(index + 1));
			};
			const removeAt = (key) => {
				if (expandedKey === key) setExpandedKey(null);
				if (shape === "record") {
					const next = { ...record };
					delete next[key];
					onChange(next);
					return;
				}
				onChange(list.filter((_, index) => String(index) !== key));
			};
			const add = () => {
				if (shape === "record") {
					const newKey = uniqueCopyId("model", takenKeys);
					onChange({
						...record,
						[newKey]: {}
					});
					setExpandedKey(newKey);
					return;
				}
				onChange([...list, { id: "" }]);
				setExpandedKey(String(list.length));
			};
			const renameRecordKey = (from, to) => {
				if (from === to || !to || takenKeys.has(to)) return;
				const next = {};
				for (const [id, entry] of Object.entries(record)) next[id === from ? to : id] = entry;
				onChange(next);
				if (expandedKey === from) setExpandedKey(to);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ma-wide",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-model-toolbar",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dsh-ma-model-summary",
							children: entries.length === 0 ? t("models.summaryEmpty") : t("models.summary", { count: entries.length })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-ma-model-actions",
							children: [shape === "array" && probe ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								size: "sm",
								disabled: disabled || !probe.provider && !probe.baseURL,
								onClick: () => setDiscovering(true),
								children: t("models.discovery.open")
							}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPlus, { size: 14 }),
								disabled,
								onClick: add,
								children: t(addKey ?? (shape === "record" ? "addOverride" : "models.action.add"))
							})]
						})]
					}),
					entries.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListShell, { children: entries.map(({ key, model }, index) => {
						const expanded = expandedKey === key;
						const modalities = shape === "record" ? model.inputModalities : model.input ?? model.inputModalities;
						const facts = [];
						if (typeof model.contextWindow === "number") facts.push(t("models.field.contextWindow") + " " + formatCapacity(model.contextWindow));
						if (typeof model.maxTokens === "number") facts.push(t("models.field.maxTokens") + " " + formatCapacity(model.maxTokens));
						const displayId = shape === "record" ? key : model.id || t("models.item.fallback", { index: index + 1 });
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListRow, {
							interactive: true,
							expanded,
							onToggle: () => setExpandedKey((current) => current === key ? null : key),
							expandLabel: displayId,
							title: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ma-mono",
								children: displayId
							}),
							badge: modalities && modalities.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: modalities.map((modality) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: t("controls.modality." + modality)
							}, modality)) }) : void 0,
							meta: facts.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dsh-ma-num",
								children: facts.join(" · ")
							}) : void 0,
							actions: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconButton, {
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCopy, { size: 14 }),
								disabled,
								title: t("models.action.cloneTooltip"),
								"aria-label": t("models.action.clone"),
								onClick: () => cloneAt(key, model)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconButton, {
								danger: true,
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrash, { size: 14 }),
								disabled,
								title: t("models.action.removeTooltip"),
								"aria-label": shape === "record" ? t("models.action.removeOverride") : t("models.action.remove"),
								onClick: () => removeAt(key)
							})] })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ListDrawer, {
							open: expanded,
							children: [shape === "record" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OverrideKeyInput, {
								recordKey: key,
								taken: takenKeys,
								disabled,
								onRename: (nextKey) => renameRecordKey(key, nextKey)
							}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelFields, {
								model,
								fields,
								api,
								disabled,
								levels,
								isOverride: shape === "record",
								omitKeys: shape === "record" ? ["id"] : void 0,
								onChange: (next) => replaceAt(key, next)
							})]
						})] }, key + "-" + String(index));
					}) }) : null,
					probe ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelDiscoveryDialog, {
						open: discovering,
						probe,
						existing: takenIds,
						onClose: () => setDiscovering(false),
						onApply: (models) => {
							const known = new Set(takenIds);
							const additions = [];
							for (const model of models) {
								if (!model.id || known.has(model.id)) continue;
								known.add(model.id);
								additions.push(discoveredModelProfile(model));
							}
							onChange([...list, ...additions]);
							setDiscovering(false);
						}
					}) : null
				]
			});
		}
		// src/client/validation.ts
		const CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
		function numberError(value, key, errors, min, max, integer, t) {
			if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max || integer && !Number.isInteger(value)) errors.push(t("validation.number", { field: t(key) }));
		}
		function validateApiKeyEnv(profile, errors, t) {
			if (owns(profile, "apiKeyEnv") && !CREDENTIAL_REF_PATTERN.test(String(profile.apiKeyEnv))) errors.push(t("validation.credentialRef"));
		}
		/**
		* Validate one route's `compat` dict against the protocol it will run on.
		*
		* The field set and each field's kind come from `./compat.ts`, the same table
		* the editor renders and the save path filters with, so a field cannot be
		* offered, written and then rejected (or accepted for a protocol that ignores
		* it, which is what a protocol-blind validator let through).
		* @param value - the drafted compat dict.
		* @param path - field label used in the messages.
		* @param errors - collected failures.
		* @param api - the route's wire protocol; unset takes the adapter's default.
		* @param t - translator for the returned messages.
		*/
		function validateCompat(value, path, errors, api, t = translateEnglish) {
			if (!isObject(value)) {
				errors.push(t("validation.object", { field: path }));
				return;
			}
			const fields = compatFields(api);
			for (const field of fields) {
				if (!owns(value, field.key)) continue;
				const entry = value[field.key];
				const label = `${path}.${field.key}`;
				if (field.kind === "boolean") {
					if (typeof entry !== "boolean") errors.push(t("validation.invalid", { field: label }));
				} else if (field.kind === "enum") {
					if (!(field.choices ?? []).includes(String(entry))) errors.push(t("validation.invalid", { field: label }));
				} else if (field.kind === "integer") numberError(entry, label, errors, -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, true, t);
				else if (!isObject(entry)) errors.push(t("validation.object", { field: label }));
			}
			const allowedKeys = new Set(fields.map((field) => field.key));
			if (allowedKeys.has("supportsMidConvoToolChanges") && allowedKeys.has("supportsMidConvoSystemMessages") && value.supportsMidConvoToolChanges === true && value.supportsMidConvoSystemMessages === false) errors.push(t("validation.midConvoToolsRequireSystemMessages"));
		}
		/**
		* Validate one `reasoningEfforts` map.
		*
		* The schema's own rules apply everywhere: levels come from the namespace
		* schema when supplied, every level but `off` needs a wire value, and `off`
		* may leave it empty because absence is how "send nothing" travels. A protocol
		* that accepts fewer levels narrows this further — see
		* {@link validateProtocolReasoningEfforts} — which is a rule the schema cannot
		* state because it is one protocol's implementation detail.
		* @param value - the drafted efforts, `false`, or a non-map.
		* @param path - field label used in the messages.
		* @param errors - collected failures.
		* @param levels - the schema's accepted levels; omitted skips membership.
		* @param t - translator for the returned messages.
		*/
		function validateReasoningEfforts(value, path, errors, levels, t = translateEnglish) {
			if (value === false) return;
			if (!isObject(value) || Object.keys(value).length === 0) {
				errors.push(t("validation.efforts"));
				return;
			}
			for (const [level, wire] of Object.entries(value)) {
				if (levels !== void 0 && !levels.includes(level)) errors.push(t("validation.invalid", { field: `${path}.${level}` }));
				if (level === "off") {
					if (wire !== null && typeof wire !== "string") errors.push(t("validation.invalid", { field: `${path}.off` }));
				} else if (typeof wire !== "string" || wire.trim().length === 0) errors.push(t("validation.invalid", { field: `${path}.${level}` }));
			}
			if (!Object.keys(value).some((level) => level !== "off")) errors.push(t("validation.effortsNeedsLevel"));
		}
		/**
		* Validate a `reasoningEfforts` map against the protocol that will send it.
		*
		* pi-ai's Gemini implementation resolves a level through the model's
		* `thinkingLevelMap` and throws unless the result is `minimal`, `low`,
		* `medium`, `high`, or `xhigh`. A level or a wire value outside that vocabulary is
		* therefore a configuration that saves and then fails every request, so it is
		* refused here — in the route's own card and in the create form alike.
		* @param value - the drafted efforts, `false`, or a non-map.
		* @param path - field label used in the messages.
		* @param errors - collected failures.
		* @param api - the route's wire protocol; only Gemini narrows anything.
		* @param t - translator for the returned messages.
		*/
		function validateProtocolReasoningEfforts(value, path, errors, api, t = translateEnglish) {
			if (api !== "google-generative-ai" || value === false || !isObject(value)) return;
			const levels = GEMINI_REASONING_LEVELS;
			for (const [level, wire] of Object.entries(value)) {
				if (!levels.includes(level)) {
					errors.push(t("validation.geminiLevel", { level }));
					continue;
				}
				if (typeof wire !== "string" || !levels.includes(wire.toLowerCase())) errors.push(t("validation.geminiValue", { level }));
			}
		}
		/**
		* Validate one pi-ai model entry.
		* @param model - the drafted model entry.
		* @param path - field label used in the messages.
		* @param options - id requirement, route protocol, schema-derived levels, translator.
		* @returns the localized failures; empty when valid.
		*/
		function validateModel(model, path, options = {}) {
			const t = options.t ?? translateEnglish;
			const errors = [];
			if (!isObject(model)) return [t("validation.object", { field: path })];
			if ((options.requireId ?? true) && (typeof model.id !== "string" || model.id.trim().length === 0)) errors.push(t("validation.modelId", { index: path }));
			for (const field of ["contextWindow", "maxTokens"]) if (owns(model, field)) numberError(model[field], `field.${field}`, errors, 1, Number.MAX_SAFE_INTEGER, true, t);
			if (owns(model, "input") && (!Array.isArray(model.input) || model.input.some((item) => !MODALITIES.includes(item)))) errors.push(t("validation.modalities"));
			if (owns(model, "reasoningEfforts")) {
				const choices = options.schema !== void 0 && options.view !== void 0 ? reasoningLevelChoices(options.schema, options.view) : [];
				const levels = choices.length > 0 ? choices : void 0;
				validateReasoningEfforts(model.reasoningEfforts, `${path}.reasoningEfforts`, errors, levels, t);
				validateProtocolReasoningEfforts(model.reasoningEfforts, `${path}.reasoningEfforts`, errors, options.api, t);
			}
			if (owns(model, "compat")) validateCompat(model.compat, `${path}.compat`, errors, options.api, t);
			return errors;
		}
		function validateRetryPolicy(value, t = translateEnglish) {
			const errors = [];
			if (!isObject(value) || value.mode !== "normal" && value.mode !== "always") return [t("validation.retry")];
			if (value.backoff !== void 0 && !isObject(value.backoff)) return [t("validation.retry")];
			const backoff = isObject(value.backoff) ? value.backoff : {};
			for (const [field, min, max] of [
				[
					"initialDelayMs",
					Number.MIN_VALUE,
					MAX_TIMER_DELAY_MS
				],
				[
					"maxDelayMs",
					Number.MIN_VALUE,
					MAX_TIMER_DELAY_MS
				],
				[
					"jitterRatio",
					0,
					1
				]
			]) if (owns(backoff, field)) numberError(backoff[field], `field.${field}`, errors, min, max, false, t);
			if (owns(backoff, "initialDelayMs") && owns(backoff, "maxDelayMs") && Number(backoff.initialDelayMs) > Number(backoff.maxDelayMs)) errors.push(t("validation.backoffOrder"));
			if (value.mode === "normal") {
				if (owns(value, "maxRetries")) numberError(value.maxRetries, "field.maxRetries", errors, 0, Number.MAX_SAFE_INTEGER, true, t);
				if (owns(value, "retryableCodes") && (!Array.isArray(value.retryableCodes) || value.retryableCodes.length === 0 || value.retryableCodes.some((code) => typeof code !== "string" || code.trim().length === 0) || new Set(value.retryableCodes).size !== value.retryableCodes.length)) errors.push(t("validation.retryCodes"));
			}
			return errors;
		}
		/**
		* Validate one pi-ai provider profile before a write.
		*
		* `apiKeyEnv` stays optional by design: the provider directory reports the
		* authentication a route performs without a credential reference
		* (`nativeAuth`), so a keyless route is a complete configuration, not an
		* unfinished one. Only a reference that IS present must be a legal
		* environment-variable name. Pass `{ schema, view }` so the protocol and
		* reasoning-level choices are judged against the namespace schema.
		* @param profile - the profile about to be written.
		* @param options - schema/view for choice checks and translator for messages.
		* @returns the localized failures; empty when the profile may be saved.
		*/
		function validateProfile(profile, options = {}) {
			const t = options.t ?? translateEnglish;
			const errors = [];
			if (!isObject(profile)) return [t("validation.object", { field: t("provider.label") })];
			/** The drafted protocol: `compat` is judged against the route that will run it. */
			const api = typeof profile.api === "string" ? profile.api : void 0;
			const protocolList = options.schema !== void 0 && options.view !== void 0 ? protocolChoices(options.schema, options.view) : [];
			const protocols = protocolList.length > 0 ? protocolList : void 0;
			const levelList = options.schema !== void 0 && options.view !== void 0 ? reasoningLevelChoices(options.schema, options.view) : [];
			const levels = levelList.length > 0 ? levelList : void 0;
			validateApiKeyEnv(profile, errors, t);
			for (const field of ["displayName", "baseURL"]) if (owns(profile, field) && (typeof profile[field] !== "string" || profile[field].trim().length === 0)) errors.push(t("validation.invalid", { field: t(`field.${field}`) }));
			if (owns(profile, "api") && (typeof profile.api !== "string" || profile.api.trim().length === 0 || protocols !== void 0 && !protocols.includes(profile.api))) errors.push(t("validation.protocol"));
			for (const field of ["defaultContextWindow", "defaultMaxTokens"]) if (owns(profile, field)) numberError(profile[field], `field.${field}`, errors, 1, Number.MAX_SAFE_INTEGER, true, t);
			if (owns(profile, "defaultInput") && (!Array.isArray(profile.defaultInput) || profile.defaultInput.length === 0 || profile.defaultInput.some((item) => !MODALITIES.includes(item)))) errors.push(t("validation.modalitiesRequired"));
			if (owns(profile, "headers") && (!isObject(profile.headers) || Object.entries(profile.headers).some(([key, value]) => key.trim().length === 0 || typeof value !== "string"))) errors.push(t("validation.headers"));
			if (owns(profile, "reasoning")) {
				if (typeof profile.reasoning !== "string" || profile.reasoning.trim().length === 0 || levels !== void 0 && !levels.includes(profile.reasoning)) errors.push(t("validation.reasoning"));
			}
			if (owns(profile, "thinkingBudgets")) {
				if (!isObject(profile.thinkingBudgets)) errors.push(t("validation.budgets"));
				else for (const [level, value] of Object.entries(profile.thinkingBudgets)) if (!BUDGET_LEVELS.includes(level)) errors.push(t("validation.budgetLevel", { level }));
				else numberError(value, `field.${level}`, errors, 0, Number.MAX_SAFE_INTEGER, true, t);
			}
			if (owns(profile, "cacheRetention") && !CACHE_RETENTIONS.includes(profile.cacheRetention)) errors.push(t("validation.cacheRetention"));
			if (owns(profile, "transport") && !TRANSPORTS.includes(profile.transport)) errors.push(t("validation.transport"));
			for (const field of ["timeoutMs", "websocketConnectTimeoutMs"]) if (owns(profile, field)) numberError(profile[field], `field.${field}`, errors, 0, Number.MAX_SAFE_INTEGER, true, t);
			if (owns(profile, "streamIdleTimeoutMs")) numberError(profile.streamIdleTimeoutMs, "field.streamIdleTimeoutMs", errors, Number.MIN_VALUE, MAX_TIMER_DELAY_MS, false, t);
			for (const field of [
				"maxRequestImageBytes",
				"maxRequestImages",
				"imageOffloadCountQuantum",
				"requestImageBudgetCount",
				"requestImagePixelBudget",
				"requestImageMaxDimension",
				"requestImageMaxBytes"
			]) if (owns(profile, field)) numberError(profile[field], `field.${field}`, errors, 1, Number.MAX_SAFE_INTEGER, true, t);
			if (owns(profile, "maxRequestImageBytes") && owns(profile, "requestImageBudgetCount") && typeof profile.maxRequestImageBytes === "number" && typeof profile.requestImageBudgetCount === "number" && Number.isSafeInteger(profile.maxRequestImageBytes) && Number.isSafeInteger(profile.requestImageBudgetCount) && profile.maxRequestImageBytes >= 1 && profile.requestImageBudgetCount >= 1 && profile.requestImageBudgetCount > Math.floor(profile.maxRequestImageBytes / 4)) errors.push(t("validation.imageBudgetExceedsBytes"));
			if (owns(profile, "imageOffloadCountQuantum") && owns(profile, "maxRequestImages") && typeof profile.imageOffloadCountQuantum === "number" && typeof profile.maxRequestImages === "number" && profile.imageOffloadCountQuantum > profile.maxRequestImages) errors.push(t("validation.quantumExceedsMax", {
				field: t("field.imageOffloadCountQuantum"),
				max: t("field.maxRequestImages")
			}));
			if (owns(profile, "compat")) validateCompat(profile.compat, t("field.compat"), errors, api, t);
			if (owns(profile, "retryPolicy")) errors.push(...validateRetryPolicy(profile.retryPolicy, t));
			if (owns(profile, "models")) {
				if (!Array.isArray(profile.models)) errors.push(t("validation.models"));
				else {
					const ids = /* @__PURE__ */ new Set();
					profile.models.forEach((entry, index) => {
						errors.push(...validateModel(entry, t("modelIndex", { index: index + 1 }), {
							requireId: true,
							api,
							schema: options.schema,
							view: options.view,
							t
						}));
						if (isObject(entry) && typeof entry.id === "string") {
							if (ids.has(entry.id)) errors.push(t("validation.duplicateModel", { id: entry.id }));
							ids.add(entry.id);
						}
					});
				}
			}
			if (owns(profile, "modelOverrides")) {
				if (!isObject(profile.modelOverrides)) errors.push(t("validation.overrides"));
				else for (const [id, entry] of Object.entries(profile.modelOverrides)) errors.push(...validateModel(entry, t("overrideId", { id }), {
					requireId: false,
					api,
					schema: options.schema,
					view: options.view,
					t
				}));
			}
			if (owns(profile, "models") && owns(profile, "modelOverrides")) errors.push(t("validation.catalogConflict"));
			return errors;
		}
		/**
		* Validate the DeepSeek Messages protocol fields shared by the official
		* (`llm-deepseek`) and account (`llm-deepseek-account`) sections: the 20
		* protocol fields, the two listing-timing fields, and the retry policy.
		*/
		function validateDeepSeekProtocolFields(profile, errors, t) {
			if (owns(profile, "baseURL") && (typeof profile.baseURL !== "string" || profile.baseURL.trim().length === 0)) errors.push(t("validation.invalid", { field: t("field.baseURL") }));
			if (owns(profile, "thinking") && !OFFICIAL_THINKING.includes(String(profile.thinking))) errors.push(t("validation.invalid", { field: t("field.thinking") }));
			if (owns(profile, "reasoningEffort") && !OFFICIAL_REASONING.includes(String(profile.reasoningEffort))) errors.push(t("validation.invalid", { field: t("field.reasoningEffort") }));
			if (profile.thinking === "disabled" && owns(profile, "reasoningEffort") && profile.reasoningEffort !== "off") errors.push(t("validation.thinkingDisabledReasoning"));
			for (const field of [
				"maxTokens",
				"defaultContextWindow",
				"maxRequestFilesBytes",
				"maxInlineRequestImageBytes",
				"maxImagesPerRequest",
				"imageOffloadByteQuantum",
				"inlineImageOffloadByteQuantum",
				"imageOffloadCountQuantum"
			]) if (owns(profile, field)) numberError(profile[field], `field.${field}`, errors, 1, Number.MAX_SAFE_INTEGER, true, t);
			if (owns(profile, "imageOffloadByteQuantum") && owns(profile, "maxRequestFilesBytes") && typeof profile.imageOffloadByteQuantum === "number" && typeof profile.maxRequestFilesBytes === "number" && profile.imageOffloadByteQuantum > profile.maxRequestFilesBytes) errors.push(t("validation.quantumExceedsMax", {
				field: t("field.imageOffloadByteQuantum"),
				max: t("field.maxRequestFilesBytes")
			}));
			if (owns(profile, "inlineImageOffloadByteQuantum") && owns(profile, "maxInlineRequestImageBytes") && typeof profile.inlineImageOffloadByteQuantum === "number" && typeof profile.maxInlineRequestImageBytes === "number" && profile.inlineImageOffloadByteQuantum > profile.maxInlineRequestImageBytes) errors.push(t("validation.quantumExceedsMax", {
				field: t("field.inlineImageOffloadByteQuantum"),
				max: t("field.maxInlineRequestImageBytes")
			}));
			if (owns(profile, "imageOffloadCountQuantum") && owns(profile, "maxImagesPerRequest") && typeof profile.imageOffloadCountQuantum === "number" && typeof profile.maxImagesPerRequest === "number" && profile.imageOffloadCountQuantum > profile.maxImagesPerRequest) errors.push(t("validation.quantumExceedsMax", {
				field: t("field.imageOffloadCountQuantum"),
				max: t("field.maxImagesPerRequest")
			}));
			if (owns(profile, "fileUploadConcurrency")) numberError(profile.fileUploadConcurrency, "field.fileUploadConcurrency", errors, 1, 3, true, t);
			if (owns(profile, "fileUploadMaxRetries")) numberError(profile.fileUploadMaxRetries, "field.fileUploadMaxRetries", errors, 0, 2, true, t);
			if (owns(profile, "fileUploadRetryDelayMs")) numberError(profile.fileUploadRetryDelayMs, "field.fileUploadRetryDelayMs", errors, 1, MAX_TIMER_DELAY_MS, true, t);
			if (owns(profile, "modelsMaxAgeMs")) numberError(profile.modelsMaxAgeMs, "field.modelsMaxAgeMs", errors, 0, Number.MAX_SAFE_INTEGER, true, t);
			for (const field of [
				"streamIdleTimeoutMs",
				"modelsTimeoutMs",
				"filesApiTimeoutMs"
			]) if (owns(profile, field)) numberError(profile[field], `field.${field}`, errors, Number.MIN_VALUE, MAX_TIMER_DELAY_MS, false, t);
			if (owns(profile, "fileExpiresAfterSeconds")) numberError(profile.fileExpiresAfterSeconds, "field.fileExpiresAfterSeconds", errors, 3600, 2592e3, true, t);
			if (owns(profile, "fileRefreshMarginSeconds")) numberError(profile.fileRefreshMarginSeconds, "field.fileRefreshMarginSeconds", errors, 0, Number.MAX_SAFE_INTEGER, true, t);
			if (owns(profile, "fileRefreshMarginSeconds") && owns(profile, "fileExpiresAfterSeconds") && typeof profile.fileRefreshMarginSeconds === "number" && typeof profile.fileExpiresAfterSeconds === "number" && profile.fileRefreshMarginSeconds >= profile.fileExpiresAfterSeconds) errors.push(t("validation.fileRefreshOrder"));
			if (owns(profile, "fileQuotaCleanupBatch")) numberError(profile.fileQuotaCleanupBatch, "field.fileQuotaCleanupBatch", errors, 1, 1e3, true, t);
			if (owns(profile, "retryPolicy")) errors.push(...validateRetryPolicy(profile.retryPolicy, t));
		}
		/**
		* Validate one DeepSeek catalog model or model-override entry.
		*
		* A catalog entry requires `id` and defaults absent `inputModalities` to
		* text-only; an override entry is keyed by its dict key, rejects `id` and
		* `input`, and inherits unknown modalities when it declares none.
		*/
		function validateCatalogEntry(entry, path, options) {
			const t = options.t;
			const errors = [];
			if (!isObject(entry)) return [t("validation.object", { field: path })];
			if (options.requireId && (typeof entry.id !== "string" || entry.id.trim().length === 0)) errors.push(t("validation.modelId", { index: path }));
			if (options.overrideEntry === true && owns(entry, "id")) errors.push(t("validation.overrideIdForbidden"));
			if (owns(entry, "input")) {
				if (options.overrideEntry === true) errors.push(t("validation.overrideInputForbidden"));
				else errors.push(t("validation.invalid", { field: `${path}.input` }));
			}
			if (owns(entry, "name") && (typeof entry.name !== "string" || entry.name.trim().length === 0)) errors.push(t("validation.invalid", { field: `${path}.name` }));
			if (owns(entry, "description") && typeof entry.description !== "string") errors.push(t("validation.invalid", { field: `${path}.description` }));
			if (owns(entry, "systemPromptUpdate") && entry.systemPromptUpdate !== "in-history") errors.push(t("validation.invalid", { field: `${path}.systemPromptUpdate` }));
			if (owns(entry, "toolUpdate") && !TOOL_UPDATES.includes(entry.toolUpdate)) errors.push(t("validation.invalid", { field: `${path}.toolUpdate` }));
			for (const field of ["contextWindow", "maxTokens"]) if (owns(entry, field)) numberError(entry[field], `field.${field}`, errors, 1, Number.MAX_SAFE_INTEGER, true, t);
			const modalities = owns(entry, "inputModalities") ? entry.inputModalities : void 0;
			if (modalities !== void 0) {
				const list = Array.isArray(modalities) ? modalities : void 0;
				if (!(list !== void 0 && (options.allowEmptyModalities === true || list.length > 0) && list.every((item) => MODALITIES.includes(item)) && new Set(list).size === list.length)) errors.push(t("validation.modalities"));
			}
			const list = Array.isArray(modalities) ? modalities : void 0;
			const declared = list !== void 0 && list.length > 0 ? list : void 0;
			if (!(declared !== void 0 ? declared.includes("image") : options.inheritedImage === true)) {
				if (owns(entry, "imagePixelBudget") || owns(entry, "imageTargetBytes")) errors.push(t("validation.textOnlyImageLimits"));
			} else {
				if (owns(entry, "imagePixelBudget") && entry.imagePixelBudget !== "low") numberError(entry.imagePixelBudget, "field.imagePixelBudget", errors, 1, Number.MAX_SAFE_INTEGER, true, t);
				if (owns(entry, "imageTargetBytes")) numberError(entry.imageTargetBytes, "field.imageTargetBytes", errors, 1, MAX_IMAGE_BYTES, true, t);
			}
			return errors;
		}
		/**
		* Validate the official DeepSeek API-key section (`llm-deepseek`) before a write.
		* @param profile - the section about to be written.
		* @param options - translator for messages (schema/view accepted for uniformity).
		* @returns the localized failures; empty when the section may be saved.
		*/
		function validateOfficialProfile(profile, options = {}) {
			const t = options.t ?? translateEnglish;
			const errors = [];
			if (!isObject(profile)) return [t("validation.object", { field: t("official.title") })];
			validateApiKeyEnv(profile, errors, t);
			validateDeepSeekProtocolFields(profile, errors, t);
			if (owns(profile, "models")) {
				if (!Array.isArray(profile.models)) errors.push(t("validation.models"));
				else {
					const seenIds = /* @__PURE__ */ new Set();
					profile.models.forEach((entry, index) => {
						const path = t("modelIndex", { index: index + 1 });
						errors.push(...validateCatalogEntry(entry, path, {
							requireId: true,
							allowEmptyModalities: false,
							inheritedImage: false,
							t
						}));
						if (isObject(entry) && typeof entry.id === "string" && entry.id.trim().length > 0) {
							if (seenIds.has(entry.id)) errors.push(t("validation.duplicateModel", { id: entry.id }));
							seenIds.add(entry.id);
						}
					});
				}
			}
			return errors;
		}
		/**
		* Validate the DeepSeek account section (`llm-deepseek-account`) before a write.
		*
		* The account route shares the 22 Messages/listing fields with the official
		* route, supplies its own catalog from the account `/models` listing, and
		* authenticates through the account service: `models` and `apiKeyEnv` are
		* explicitly refused, and each `modelOverrides` entry is keyed by model ID and
		* may not set `id` or `input`.
		* @param profile - the section about to be written.
		* @param options - translator for messages (schema/view accepted for uniformity).
		* @returns the localized failures; empty when the section may be saved.
		*/
		function validateAccountProfile(profile, options = {}) {
			const t = options.t ?? translateEnglish;
			const errors = [];
			if (!isObject(profile)) return [t("validation.object", { field: t("account.title") })];
			if (owns(profile, "models")) errors.push(t("validation.accountModels"));
			if (owns(profile, "apiKeyEnv")) errors.push(t("validation.accountApiKey"));
			validateDeepSeekProtocolFields(profile, errors, t);
			if (owns(profile, "modelOverrides")) {
				if (!isObject(profile.modelOverrides)) errors.push(t("validation.overrides"));
				else for (const [id, entry] of Object.entries(profile.modelOverrides)) {
					const path = t("overrideId", { id });
					if (id.trim().length === 0) errors.push(t("validation.overrideKey"));
					errors.push(...validateCatalogEntry(entry, path, {
						requireId: false,
						overrideEntry: true,
						allowEmptyModalities: true,
						inheritedImage: true,
						t
					}));
				}
			}
			return errors;
		}
		// src/client/providers/official-editor.tsx
		function OfficialProviderEditor({ namespace, builtInCatalog, api, form, writable, reload, notify }) {
			const { t } = useI18n();
			const initial = clone(namespace.value || {});
			const [open, setOpen] = (0, react.useState)(false);
			const [draft, setDraft] = (0, react.useState)(initial);
			const [baseline, setBaseline] = (0, react.useState)(initial);
			const [keyDraft, setKeyDraft] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)("");
			(0, react.useEffect)(() => {
				const next = clone(namespace.value || {});
				setDraft(next);
				setBaseline(next);
				setKeyDraft("");
			}, [namespace.revision]);
			const setField = (field, value) => {
				setFailure("");
				setDraft((current) => setIn(current, field, value));
			};
			const keyRef = draft.apiKeyEnv || deriveKeyRef("deepseek");
			const keyValue = keyDraft.trim();
			const ops = planReplace([], baseline, draft);
			if (keyValue && !draft.apiKeyEnv) ops.push({
				op: "set",
				path: ["apiKeyEnv"],
				value: keyRef
			});
			const dirty = ops.length > 0 || keyValue.length > 0;
			const readOnly = !writable || busy;
			const listing = listingStateFor(namespace, draft.baseURL, builtInCatalog);
			const save = async () => {
				const errors = validateOfficialProfile({
					...draft,
					...keyValue && !draft.apiKeyEnv ? { apiKeyEnv: keyRef } : {}
				}, { t });
				if (errors.length > 0) {
					setFailure(errors[0]);
					return;
				}
				setBusy(true);
				setFailure("");
				const outcome = await commit({
					form,
					ops,
					api,
					...keyValue ? { credential: {
						ref: keyRef,
						value: keyValue
					} } : {},
					reload
				});
				if (outcome.kind === "written") {
					setKeyDraft("");
					notify?.(t("toast.saved"), true);
				}
				const message = outcomeMessage(outcome, t);
				if (message !== void 0) setFailure(message);
				setBusy(false);
			};
			const restore = async () => {
				setBusy(true);
				setFailure("");
				const message = outcomeMessage(await commit({
					form,
					ops: restoreDefaultOps([]),
					api,
					reload
				}), t);
				if (message !== void 0) {
					setFailure(message);
					notify?.(t("toast.restoreFailed"), false);
				} else notify?.(t("toast.defaultsRestored"), true);
				setBusy(false);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListRow, {
				interactive: true,
				expanded: open,
				onToggle: () => setOpen((value) => !value),
				expandLabel: t("official.title"),
				title: t("official.title"),
				badge: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
					variant: "neutral",
					children: t("official.fixed")
				}), dirty ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
					variant: "warn",
					children: t("changeBar.label")
				}) : null] }),
				meta: OFFICIAL_NS
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListDrawer, {
				open,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-provider-form",
					"data-settings-ns": OFFICIAL_NS,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeepSeekProtocolFields, {
							draft,
							onSet: setField,
							disabled: readOnly,
							connectionExtra: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CredentialField, {
								api,
								keyRef,
								revision: namespace.revision,
								value: keyDraft,
								disabled: readOnly,
								hasNamedRef: typeof draft.apiKeyEnv === "string" && draft.apiKeyEnv.length > 0,
								onChange: setKeyDraft
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
								label: t("field.apiKeyEnv"),
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									mono: true,
									value: draft.apiKeyEnv ?? "",
									disabled: readOnly,
									placeholder: t("placeholder.apiKeyEnv"),
									onChange: (event) => setField("apiKeyEnv", event.target.value === "" ? void 0 : event.target.value)
								})
							})] })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-ma-group",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
									className: "dsh-ma-group-title",
									children: t("group.models")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
									variant: listing === "customized" ? "warn" : "info",
									title: t("listing.title"),
									description: t("listing." + listing),
									actions: listing === "customized" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
										variant: "secondary",
										size: "sm",
										disabled: readOnly,
										onClick: () => void restore(),
										children: t("listing.restore")
									}) : void 0
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelList, {
									value: draft.models,
									shape: "array",
									fields: OFFICIAL_MODEL_FIELDS,
									disabled: readOnly,
									onChange: (next) => setField("models", Array.isArray(next) ? next : [])
								})
							]
						}),
						failure ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
							variant: "error",
							title: failure
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChangeBar, {
							visible: dirty,
							count: ops.length,
							busy,
							label: t("changeBar.label"),
							discardLabel: t("changeBar.discard"),
							saveLabel: t("changeBar.save"),
							regionLabel: t("changeBar.label"),
							onDiscard: () => {
								setDraft(clone(baseline));
								setKeyDraft("");
								setFailure("");
							},
							onSave: () => void save()
						})
					]
				})
			})] });
		}
		// src/client/providers/account-editor.tsx
		function AccountProviderEditor({ namespace, api, form, writable, reload, notify }) {
			const { t } = useI18n();
			const initial = clone(namespace.value || {});
			const [open, setOpen] = (0, react.useState)(false);
			const [draft, setDraft] = (0, react.useState)(initial);
			const [baseline, setBaseline] = (0, react.useState)(initial);
			const [busy, setBusy] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)("");
			(0, react.useEffect)(() => {
				const next = clone(namespace.value || {});
				setDraft(next);
				setBaseline(next);
			}, [namespace.revision]);
			const setField = (field, value) => {
				setFailure("");
				setDraft((current) => setIn(current, field, value));
			};
			const ops = planReplace([], baseline, draft);
			const dirty = ops.length > 0;
			const readOnly = !writable || busy;
			const save = async () => {
				const errors = validateAccountProfile(draft, { t });
				if (errors.length > 0) {
					setFailure(errors[0]);
					return;
				}
				setBusy(true);
				setFailure("");
				const message = outcomeMessage(await commit({
					form,
					ops,
					api,
					reload
				}), t);
				if (message !== void 0) setFailure(message);
				else notify?.(t("toast.saved"), true);
				setBusy(false);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListRow, {
				interactive: true,
				expanded: open,
				onToggle: () => setOpen((value) => !value),
				expandLabel: t("account.title"),
				title: t("account.title"),
				badge: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
					variant: "info",
					children: t("account.authBadge")
				}), dirty ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
					variant: "warn",
					children: t("changeBar.label")
				}) : null] }),
				meta: ACCOUNT_NS
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListDrawer, {
				open,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsh-ma-provider-form",
					"data-settings-ns": ACCOUNT_NS,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
							variant: "info",
							title: t("account.authTitle"),
							description: t("account.authReadOnly")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeepSeekProtocolFields, {
							draft,
							onSet: setField,
							disabled: readOnly
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-ma-group",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
									className: "dsh-ma-group-title",
									children: t("group.accountCatalog")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dsh-ma-group-hint",
									children: t("account.catalogDescription")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("field.modelOverrides"),
									hint: t("account.modelOverridesDescription"),
									full: true,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelList, {
										value: draft.modelOverrides,
										shape: "record",
										fields: OFFICIAL_MODEL_FIELDS,
										addKey: "account.addOverride",
										disabled: readOnly,
										onChange: (next) => setField("modelOverrides", Array.isArray(next) ? {} : next)
									})
								})
							]
						}),
						failure ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
							variant: "error",
							title: failure
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChangeBar, {
							visible: dirty,
							count: ops.length,
							busy,
							label: t("changeBar.label"),
							discardLabel: t("changeBar.discard"),
							saveLabel: t("changeBar.save"),
							regionLabel: t("changeBar.label"),
							onDiscard: () => {
								setDraft(clone(baseline));
								setFailure("");
							},
							onSave: () => void save()
						})
					]
				})
			})] });
		}
		// src/client/providers/provider-editor.tsx
		function inheritedEndpoint(row) {
			if (row.defaultBaseURL !== void 0) return row.defaultBaseURL;
			if (row.baseURLEnv !== void 0 && row.baseURLEnv.length > 0) return row.baseURLEnv.map((name) => "${" + name + "}").join(" / ");
		}
		function ProviderEditor({ row, api, namespace, schema, form, writable, reload, notify }) {
			const { t } = useI18n();
			const chosen = profileFieldChoices(schema, namespace);
			const protocolList = protocolChoices(schema, namespace);
			const protocols = protocolList.length > 0 ? protocolList : PROTOCOLS;
			const levels = reasoningLevelChoices(schema, namespace);
			const [open, setOpen] = (0, react.useState)(false);
			const [draft, setDraft] = (0, react.useState)(() => initialEditorState(namespace, row.settingsPath, chosen).profile);
			const [explicit, setExplicit] = (0, react.useState)(() => initialEditorState(namespace, row.settingsPath, chosen).explicit);
			const [baseline, setBaseline] = (0, react.useState)(() => initialEditorState(namespace, row.settingsPath, chosen));
			const [failure, setFailure] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const [deleting, setDeleting] = (0, react.useState)(false);
			const [deleteConfirm, setDeleteConfirm] = (0, react.useState)(false);
			const [keyDraft, setKeyDraft] = (0, react.useState)("");
			(0, react.useEffect)(() => {
				const next = initialEditorState(namespace, row.settingsPath, chosen);
				setDraft(next.profile);
				setExplicit(next.explicit);
				setBaseline(next);
				setKeyDraft("");
			}, [namespace.revision, row.provider]);
			const readOnly = !writable || busy || deleting;
			const keyRef = typeof draft.apiKeyEnv === "string" && draft.apiKeyEnv ? draft.apiKeyEnv : deriveKeyRef(row.provider);
			const keyValue = keyDraft.trim();
			const read = (name) => draft[name];
			const setField = (field, value) => {
				setFailure("");
				setDraft((current) => setIn(current, field, value));
				setExplicit((current) => ({
					...current,
					[field]: true
				}));
			};
			const field = (name, child, wide = false) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OverrideField, {
				label: t("field." + name),
				full: wide,
				overridden: explicit[name] === true,
				readOnly,
				onOverrideChange: (enabled) => setExplicit((current) => ({
					...current,
					[name]: enabled
				})),
				children: child
			}, name);
			const plan = planSave({
				row,
				draft,
				baseline,
				explicit,
				keyValue,
				keyRef,
				chosen
			});
			const dirty = plan.ops.length > 0 || plan.credential !== void 0;
			const save = async () => {
				const errors = validateProfile(plan.profile, {
					schema,
					view: namespace,
					t
				});
				if (errors.length > 0) {
					setFailure(errors[0]);
					return;
				}
				setBusy(true);
				setFailure("");
				const outcome = await commit({
					form,
					ops: plan.ops,
					api,
					...plan.credential === void 0 ? {} : { credential: plan.credential },
					reload
				});
				if (outcome.kind === "written") {
					setKeyDraft("");
					notify?.(t("toast.saved"), true);
				}
				const message = outcomeMessage(outcome, t);
				if (message !== void 0) setFailure(message);
				setBusy(false);
			};
			const remove = async () => {
				setDeleting(true);
				setFailure("");
				const outcome = await removeProfile({
					form,
					api,
					path: row.settingsPath,
					...typeof draft.apiKeyEnv === "string" && draft.apiKeyEnv ? { credentialRef: draft.apiKeyEnv } : {},
					reload
				});
				setDeleting(false);
				const message = outcomeMessage(outcome, t);
				if (message !== void 0) {
					setFailure(message);
					setOpen(true);
					setDeleteConfirm(false);
					notify?.(t("toast.deleteFailed"), false);
				} else {
					setDeleteConfirm(false);
					notify?.(t("toast.providerDeleted"), true);
				}
			};
			const endpointPlaceholder = inheritedEndpoint(row);
			const budgets = isObject(draft.thinkingBudgets) ? draft.thinkingBudgets : {};
			const canDelete = row.declared === true || row.userAdded === true;
			const credentialRef = draft.apiKeyEnv;
			const credentialHint = credentialRef ? t("confirm.credentialHint", { ref: credentialRef }) : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListRow, {
					interactive: true,
					expanded: open,
					onToggle: () => setOpen((value) => !value),
					expandLabel: row.displayName,
					title: row.displayName,
					badge: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
							variant: row.declared === true ? "info" : "neutral",
							children: t(row.declared === true ? "provider.custom" : "provider.builtIn")
						}),
						row.userAdded ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: t("provider.userAdded")
						}) : null,
						dirty ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Badge, {
							variant: "warn",
							children: t("changeBar.label")
						}) : null
					] }),
					meta: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dsh-ma-mono",
						children: [row.provider, row.defaultBaseURL ? " · " + row.defaultBaseURL : ""]
					}),
					actions: canDelete ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconButton, {
						danger: true,
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconTrash, { size: 14 }),
						disabled: readOnly,
						title: t("action.delete"),
						"aria-label": t("action.delete"),
						onClick: () => setDeleteConfirm(true)
					}) : void 0
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListDrawer, {
					open,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsh-ma-provider-form",
						"data-settings-ns": SETTINGS_NS,
						children: [
							row.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
								variant: "error",
								title: t("error.title"),
								description: row.error
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
									className: "dsh-ma-group-title",
									children: t("group.connection")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
									columns: 2,
									children: [
										field("displayName", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
											value: typeof read("displayName") === "string" ? String(read("displayName")) : void 0,
											disabled: !explicit.displayName || readOnly,
											placeholder: t("placeholder.displayName"),
											onChange: (value) => setField("displayName", value)
										})),
										field("apiKeyEnv", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
											mono: true,
											value: typeof read("apiKeyEnv") === "string" ? String(read("apiKeyEnv")) : void 0,
											disabled: !explicit.apiKeyEnv || readOnly,
											placeholder: t("placeholder.credentialRef"),
											onChange: (value) => setField("apiKeyEnv", value)
										})),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(CredentialField, {
											api,
											keyRef,
											revision: namespace.revision,
											value: keyDraft,
											disabled: readOnly,
											nativeAuth: row.nativeAuth,
											credentialChecks: row.credentialChecks,
											hasNamedRef: typeof draft.apiKeyEnv === "string" && draft.apiKeyEnv.length > 0,
											onChange: setKeyDraft
										}),
										field("api", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
											value: draft.api ?? "openai-completions",
											choices: [...protocols],
											choiceKeyPrefix: "controls.protocol",
											allowUnset: false,
											disabled: !explicit.api || readOnly,
											ariaLabel: t("field.api"),
											onChange: (value) => setField("api", value)
										})),
										field("baseURL", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
											mono: true,
											value: typeof read("baseURL") === "string" ? String(read("baseURL")) : void 0,
											disabled: !explicit.baseURL || readOnly,
											placeholder: endpointPlaceholder ?? t("placeholder.baseURL"),
											onChange: (value) => setField("baseURL", value)
										}), true)
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
									className: "dsh-ma-group-title",
									children: t("group.capacity")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
									columns: 3,
									children: [
										field("defaultContextWindow", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("defaultContextWindow"),
											disabled: !explicit.defaultContextWindow || readOnly,
											placeholder: t("placeholder.defaultContextWindow"),
											onChange: (v) => setField("defaultContextWindow", v)
										})),
										field("defaultMaxTokens", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("defaultMaxTokens"),
											disabled: !explicit.defaultMaxTokens || readOnly,
											placeholder: t("placeholder.defaultMaxTokens"),
											onChange: (v) => setField("defaultMaxTokens", v)
										})),
										field("defaultInput", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modalities, {
											value: Array.isArray(read("defaultInput")) ? read("defaultInput") : void 0,
											disabled: !explicit.defaultInput || readOnly,
											onChange: (value) => setField("defaultInput", value.length > 0 ? value : void 0)
										})),
										field("maxRequestImageBytes", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("maxRequestImageBytes"),
											disabled: !explicit.maxRequestImageBytes || readOnly,
											placeholder: t("placeholder.maxRequestImageBytes"),
											onChange: (v) => setField("maxRequestImageBytes", v)
										})),
										field("requestImagePixelBudget", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("requestImagePixelBudget"),
											disabled: !explicit.requestImagePixelBudget || readOnly,
											placeholder: t("placeholder.requestImagePixelBudget"),
											onChange: (v) => setField("requestImagePixelBudget", v)
										})),
										field("requestImageMaxBytes", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("requestImageMaxBytes"),
											disabled: !explicit.requestImageMaxBytes || readOnly,
											placeholder: t("placeholder.requestImageMaxBytes"),
											onChange: (v) => setField("requestImageMaxBytes", v)
										})),
										field("maxRequestImages", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("maxRequestImages"),
											disabled: !explicit.maxRequestImages || readOnly,
											placeholder: t("placeholder.maxRequestImages"),
											onChange: (v) => setField("maxRequestImages", v)
										})),
										field("imageOffloadCountQuantum", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("imageOffloadCountQuantum"),
											disabled: !explicit.imageOffloadCountQuantum || readOnly,
											placeholder: t("placeholder.imageOffloadCountQuantum"),
											onChange: (v) => setField("imageOffloadCountQuantum", v)
										})),
										field("requestImageBudgetCount", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("requestImageBudgetCount"),
											disabled: !explicit.requestImageBudgetCount || readOnly,
											placeholder: t("placeholder.requestImageBudgetCount"),
											onChange: (v) => setField("requestImageBudgetCount", v)
										})),
										field("requestImageMaxDimension", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityOrText, {
											value: read("requestImageMaxDimension"),
											disabled: !explicit.requestImageMaxDimension || readOnly,
											placeholder: t("placeholder.requestImageMaxDimension"),
											onChange: (v) => setField("requestImageMaxDimension", v)
										}))
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
									className: "dsh-ma-group-title",
									children: t("group.reasoning")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
									columns: 2,
									children: [
										field("reasoning", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
											value: typeof read("reasoning") === "string" ? String(read("reasoning")) : void 0,
											choices: [...levels],
											choiceKeyPrefix: "controls.reasoningLevel",
											disabled: !explicit.reasoning || readOnly,
											onChange: (value) => setField("reasoning", value)
										})),
										field("cacheRetention", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
											value: typeof read("cacheRetention") === "string" ? String(read("cacheRetention")) : void 0,
											choices: [...CACHE_RETENTIONS],
											choiceKeyPrefix: "option.cache",
											disabled: !explicit.cacheRetention || readOnly,
											onChange: (value) => setField("cacheRetention", value)
										})),
										field("thinkingBudgets", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dsh-ma-budgets",
											children: BUDGET_LEVELS.map((level) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
												label: t("option.thinking." + level),
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
													type: "number",
													min: 0,
													step: 1,
													value: budgets[level],
													disabled: !explicit.thinkingBudgets || readOnly,
													onChange: (value) => {
														const next = { ...budgets };
														if (typeof value !== "number") delete next[level];
														else next[level] = value;
														setField("thinkingBudgets", next);
													}
												})
											}, level))
										}), true),
										field("compat", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CompatEditor, {
											value: draft.compat,
											api: draft.api,
											titleKey: "field.compat",
											disabled: !explicit.compat || readOnly,
											onChange: (value) => setField("compat", value)
										}), true)
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-group",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
									className: "dsh-ma-group-title",
									children: t("group.transport")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
									columns: 2,
									children: [field("transport", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select, {
										value: typeof read("transport") === "string" ? String(read("transport")) : void 0,
										choices: [...TRANSPORTS],
										choiceKeyPrefix: "option.transport",
										disabled: !explicit.transport || readOnly,
										onChange: (value) => setField("transport", value)
									})), [
										"timeoutMs",
										"websocketConnectTimeoutMs",
										"streamIdleTimeoutMs"
									].map((name) => field(name, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
										type: "number",
										min: name === "streamIdleTimeoutMs" ? 1 : 0,
										value: typeof read(name) === "number" ? read(name) : void 0,
										disabled: !explicit[name] || readOnly,
										onChange: (value) => setField(name, value)
									})))]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-ma-group",
								children: field("headers", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyValueList, {
									kind: "headers",
									value: draft.headers,
									disabled: !explicit.headers || readOnly,
									onChange: (value) => setField("headers", Object.fromEntries(Object.entries(value).map(([k, v]) => [k, v === null ? "" : String(v)])))
								}), true)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-ma-group",
								children: field("retryPolicy", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RetryPolicy, {
									value: draft.retryPolicy,
									disabled: !explicit.retryPolicy || readOnly,
									onChange: (value) => setField("retryPolicy", value)
								}), true)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-ma-group",
								children: field("models", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelList, {
									value: draft.models,
									shape: "array",
									fields: PI_AI_MODEL_FIELDS,
									levels,
									disabled: !explicit.models || readOnly,
									api: draft.api,
									probe: {
										clientApi: api,
										settingsNs: SETTINGS_NS,
										provider: row.provider,
										...draft.baseURL ? { baseURL: draft.baseURL } : {},
										...draft.api ? { api: draft.api } : {},
										...keyValue ? { apiKey: keyValue } : {}
									},
									onChange: (value) => setField("models", Array.isArray(value) ? value : [])
								}), true)
							}),
							row.declared === true ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsh-ma-group",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
										className: "dsh-ma-group-title",
										children: t("group.overrides")
									}),
									explicit.models && explicit.modelOverrides ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
										variant: "warn",
										title: t("validation.catalogConflict")
									}) : null,
									field("modelOverrides", /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelList, {
										shape: "record",
										fields: PI_AI_MODEL_FIELDS,
										levels,
										addKey: "models.action.addOverride",
										value: draft.modelOverrides,
										disabled: !explicit.modelOverrides || explicit.models || readOnly,
										api: draft.api,
										onChange: (value) => setField("modelOverrides", Array.isArray(value) ? {} : value)
									}), true)
								]
							}),
							failure ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
								variant: "error",
								title: failure
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ChangeBar, {
								visible: dirty,
								count: plan.ops.length,
								busy,
								label: t("changeBar.label"),
								discardLabel: t("changeBar.discard"),
								saveLabel: t("changeBar.save"),
								regionLabel: t("changeBar.label"),
								onDiscard: () => {
									setDraft(clone(baseline.profile));
									setExplicit({ ...baseline.explicit });
									setKeyDraft("");
									setFailure("");
								},
								onSave: () => void save()
							})
						]
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmDialog, {
					open: deleteConfirm,
					variant: "danger",
					title: t("confirm.deleteTitle"),
					description: t("confirm.deleteDescription"),
					details: [{
						label: row.displayName,
						value: row.provider
					}],
					note: credentialHint,
					cancelLabel: t("confirm.cancel"),
					confirmLabel: t("confirm.deleteAction"),
					closeLabel: t("close"),
					busy: deleting,
					onCancel: () => {
						if (!deleting) setDeleteConfirm(false);
					},
					onConfirm: () => void remove()
				})
			] });
		}
		function CapacityOrText({ value, disabled, placeholder, onChange }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CapacityInput, {
				value: typeof value === "number" ? value : void 0,
				disabled,
				placeholder,
				onChange: (next) => onChange(typeof next === "number" ? next : void 0)
			});
		}
		// src/client/providers/custom-provider.tsx
		function CreateCustomProvider({ rows, form, writable, schema, view, api, reload, close, notify }) {
			const { t } = useI18n();
			const initialProtocol = protocolChoices(schema, view)[0] ?? "openai-completions";
			const [route, setRoute] = (0, react.useState)("");
			const [displayName, setDisplayName] = (0, react.useState)("");
			const [protocol, setProtocol] = (0, react.useState)(initialProtocol);
			const [baseURL, setBaseURL] = (0, react.useState)("");
			const [catalog, setCatalog] = (0, react.useState)([{ id: "" }]);
			const [failure, setFailure] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const disabled = !writable || busy;
			const submit = async () => {
				const profile = stripModelCompat({
					api: protocol,
					baseURL,
					models: catalog
				}, protocol);
				if (displayName.trim()) profile.displayName = displayName.trim();
				const errors = [
					.../^[a-z][a-z0-9-]*$/.test(route) ? [] : [t("validation.route")],
					...rows.some((row) => row.provider === route) ? [t("validation.duplicateProvider")] : [],
					...validateProfile(profile, {
						schema,
						...view ? { view } : {},
						t
					})
				];
				if (errors.length > 0) {
					setFailure(errors[0]);
					return;
				}
				setBusy(true);
				setFailure("");
				try {
					if (!await writeOps(form, [{
						op: "set",
						path: ["providers", route],
						value: profile
					}])) {
						setFailure(conflictMessage(t));
						return;
					}
					await reload();
					notify?.(t("toast.providerAdded"), true);
					close();
				} catch (error) {
					setFailure(responseMessage(error));
					notify?.(t("toast.addFailed"), false);
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
				open: true,
				onClose: close,
				size: "md",
				busy,
				dismissible: !busy,
				title: t("custom.title"),
				closeLabel: t("close"),
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					disabled: busy,
					onClick: close,
					children: t("action.cancel")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "primary",
					loading: busy,
					disabled,
					onClick: () => void submit(),
					children: busy ? t("action.creating") : t("action.createProvider")
				})] }),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(FormGrid, {
					columns: 2,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("field.routeId"),
							required: true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
								value: route,
								disabled,
								mono: true,
								placeholder: t("placeholder.providerId"),
								onChange: (value) => setRoute(String(value ?? ""))
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("field.displayName"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
								value: displayName,
								disabled,
								placeholder: t("placeholder.displayName"),
								onChange: (value) => setDisplayName(String(value ?? ""))
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("field.api"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProtocolSelect, {
								schema,
								view,
								value: protocol,
								disabled,
								onChange: (value) => setProtocol(value ?? initialProtocol)
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("field.baseURL"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextInput, {
								value: baseURL,
								disabled,
								mono: true,
								placeholder: protocol === "google-generative-ai" ? t("placeholder.baseURLGemini") : t("placeholder.baseURL"),
								onChange: (value) => setBaseURL(String(value ?? ""))
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("field.models"),
							full: true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelList, {
								value: catalog,
								shape: "array",
								fields: PI_AI_MODEL_FIELDS,
								disabled,
								api: protocol,
								...api ? { probe: {
									clientApi: api,
									settingsNs: SETTINGS_NS,
									...route ? { provider: route } : {},
									...baseURL ? { baseURL } : {},
									api: protocol
								} } : {},
								onChange: (value) => setCatalog(Array.isArray(value) ? value : [])
							})
						})
					]
				}), failure ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
					variant: "error",
					title: failure
				}) : null]
			});
		}
		// src/client/providers/builtin-provider.tsx
		function AddBuiltInProvider({ rows, form, writable, reload, close, notify }) {
			const { t } = useI18n();
			const available = rows.filter((row) => !row.declared && row.userAdded !== true);
			const [provider, setProvider] = (0, react.useState)(available[0]?.provider || "");
			const [failure, setFailure] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const selected = available.find((row) => row.provider === provider);
			const disabled = !writable || busy;
			const submit = async () => {
				if (!selected) {
					setFailure(t("validation.noBuiltIn"));
					return;
				}
				setBusy(true);
				setFailure("");
				try {
					if (!await writeOps(form, [{
						op: "set",
						path: [...selected.settingsPath],
						value: {}
					}])) {
						setFailure(conflictMessage(t));
						return;
					}
					await reload();
					notify?.(t("toast.providerAdded"), true);
					close();
				} catch (error) {
					setFailure(responseMessage(error));
					notify?.(t("toast.addFailed"), false);
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
				open: true,
				onClose: close,
				size: "md",
				busy,
				dismissible: !busy,
				title: t("builtin.title"),
				closeLabel: t("close"),
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					disabled: busy,
					onClick: close,
					children: t("action.cancel")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "primary",
					loading: busy,
					disabled: !writable || !selected,
					onClick: () => void submit(),
					children: busy ? t("action.adding") : t("action.addProvider")
				})] }),
				children: [available.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconLayers, { size: 20 }),
					title: t("noBuiltIn"),
					description: t("validation.noBuiltIn")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label: t("field.builtInProvider"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Select$1, {
						value: selected?.provider ?? provider,
						disabled,
						onChange: (event) => setProvider(event.target.value),
						children: available.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: row.provider,
							children: row.displayName
						}, row.provider))
					})
				}), failure ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
					variant: "error",
					title: failure
				}) : null]
			});
		}
		// src/client/page.tsx
		async function fetchCredentialChecks(api, refs) {
			if (refs.length === 0) return {};
			try {
				return valueOf(await api.credentials.describe(refs));
			} catch {
				return {};
			}
		}
		function AdvancedModelsPage({ api, describe, configForms, settingsSchema, notify }) {
			const { t } = useI18n();
			const [state, setState] = (0, react.useState)({
				status: "loading",
				writable: true,
				rows: [],
				namespace: void 0,
				officialNamespace: void 0,
				accountNamespace: void 0,
				credentialChecks: {},
				error: ""
			});
			const [refreshing, setRefreshing] = (0, react.useState)(false);
			const [createMode, setCreateMode] = (0, react.useState)();
			const hasLoadedRef = (0, react.useRef)(false);
			const requestRef = (0, react.useRef)(0);
			const load = (0, react.useCallback)(async () => {
				const requestId = ++requestRef.current;
				const snapshot = describe.getSnapshot();
				if (snapshot.view === void 0) {
					if (!hasLoadedRef.current) setState((current) => ({
						...current,
						status: snapshot.error !== null ? "error" : "loading",
						error: snapshot.error ?? ""
					}));
					return;
				}
				const namespace = namespaceView(describe, SETTINGS_NS);
				const officialNamespace = namespaceView(describe, OFFICIAL_NS);
				const accountNamespace = namespaceView(describe, ACCOUNT_NS);
				const writable = snapshot.view.writable === true;
				setRefreshing(true);
				try {
					let rows = [];
					let credentialChecks = {};
					if (namespace) {
						rows = valueOf(await api.llm.providers()).filter((entry) => entry.settingsNs === SETTINGS_NS).map((entry) => ({
							...entry,
							settingsPath: [...entry.settingsPath],
							userAdded: hasUserProfile(namespace, [...entry.settingsPath])
						}));
						const refs = /* @__PURE__ */ new Set();
						for (const row of rows) {
							for (const name of row.nativeAuth?.env ?? []) refs.add(name);
							const named = at(namespace.user, [...row.settingsPath, "apiKeyEnv"]);
							if (typeof named === "string" && named.length > 0) refs.add(named);
						}
						credentialChecks = await fetchCredentialChecks(api, [...refs]);
					}
					const officialKey = officialNamespace?.value;
					const officialRef = isObject(officialKey) && typeof officialKey.apiKeyEnv === "string" ? officialKey.apiKeyEnv : "DEEPSEEK_API_KEY";
					if (officialNamespace) {
						const extra = await fetchCredentialChecks(api, [officialRef]);
						credentialChecks = {
							...credentialChecks,
							...extra
						};
					}
					if (requestId !== requestRef.current) return;
					hasLoadedRef.current = true;
					setState({
						status: "ready",
						writable,
						rows,
						namespace,
						officialNamespace,
						accountNamespace,
						credentialChecks,
						error: ""
					});
				} catch (error) {
					if (requestId !== requestRef.current) return;
					if (!hasLoadedRef.current) setState((current) => ({
						...current,
						status: "error",
						error: responseMessage(error)
					}));
					else setState((current) => ({
						...current,
						error: responseMessage(error)
					}));
				} finally {
					if (requestId === requestRef.current) setRefreshing(false);
				}
			}, [api, describe]);
			(0, react.useEffect)(() => {
				ensureDescribe(describe);
				load();
				return describe.subscribe(() => {
					load();
				});
			}, [describe, load]);
			const reload = (0, react.useCallback)(async () => {
				await describe.ensure({ refresh: true });
				await load();
			}, [describe, load]);
			const retry = () => {
				describe.ensure({ refresh: true }).then(() => load());
			};
			const openBuiltin = () => {
				setCreateMode("builtin");
			};
			const openCustom = () => {
				setCreateMode("custom");
			};
			const { rows, namespace, officialNamespace, accountNamespace } = state;
			const builtInRows = rows.filter((row) => !row.declared);
			const customRows = rows.filter((row) => row.declared === true);
			const hasOfficialGroup = Boolean(officialNamespace || accountNamespace);
			const configuredCredentials = Object.values(state.credentialChecks).filter((info) => info.configured === true).length;
			let customModels = 0;
			if (namespace && isObject(namespace.user)) for (const row of rows) {
				const models = at(namespace.user, [...row.settingsPath, "models"]);
				if (Array.isArray(models)) customModels += models.length;
			}
			const officialModels = at(officialNamespace?.user, ["models"]);
			if (Array.isArray(officialModels)) customModels += officialModels.length;
			const providerCount = rows.length + (officialNamespace ? 1 : 0) + (accountNamespace ? 1 : 0);
			const canAdd = state.writable && namespace !== void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-ma-root",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SummaryStrip, {
						ariaLabel: t("summary.label"),
						items: [
							{
								label: t("summary.providers"),
								value: providerCount
							},
							{
								label: t("summary.credentials"),
								value: configuredCredentials
							},
							{
								label: t("summary.models"),
								value: customModels
							}
						],
						actions: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								size: "sm",
								loading: refreshing,
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconRefresh, { size: 14 }),
								onClick: () => void load(),
								children: t("action.refresh")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPlus, { size: 14 }),
								disabled: !canAdd || state.status !== "ready",
								onClick: openBuiltin,
								children: t("action.addBuiltIn")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "primary",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPlus, { size: 14 }),
								disabled: !canAdd || state.status !== "ready",
								onClick: openCustom,
								children: t("action.addCustom")
							})
						] })
					}),
					state.status === "ready" && !state.writable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
						variant: "warn",
						description: t("readOnly")
					}) : null,
					state.status === "loading" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkeletonList, {
						rows: 5,
						ariaLabel: t("skeleton.label")
					}) : null,
					state.status === "error" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
						variant: "error",
						title: t("error.title"),
						description: state.error || t("error.description"),
						actions: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							size: "sm",
							onClick: retry,
							children: t("error.retry")
						})
					}) : null,
					state.status === "ready" && state.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Banner, {
						variant: "error",
						description: state.error,
						actions: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							size: "sm",
							onClick: retry,
							children: t("error.retry")
						})
					}) : null,
					state.status === "ready" && !hasOfficialGroup && rows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyState, {
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconLayers, { size: 20 }),
						title: t("emptyState.title"),
						description: t("emptyState.description"),
						action: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsh-ma-model-actions",
							children: [namespace ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								onClick: openBuiltin,
								children: t("action.addBuiltIn")
							}) : null, namespace ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "primary",
								onClick: openCustom,
								children: t("emptyState.action")
							}) : null]
						})
					}) : null,
					state.status === "ready" && hasOfficialGroup ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-ma-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionHeader, {
							title: t("group.official"),
							count: (officialNamespace ? 1 : 0) + (accountNamespace ? 1 : 0),
							description: t("official.description")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(ListShell, { children: [officialNamespace ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OfficialProviderEditor, {
							namespace: officialNamespace,
							builtInCatalog: schemaDefault(settingsSchema, officialNamespace, ["models"]),
							api,
							form: configForms.get(OFFICIAL_NS),
							writable: state.writable,
							reload,
							...notify ? { notify } : {}
						}) : null, accountNamespace ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AccountProviderEditor, {
							namespace: accountNamespace,
							api,
							form: configForms.get(ACCOUNT_NS),
							writable: state.writable,
							reload,
							...notify ? { notify } : {}
						}) : null] })]
					}) : null,
					state.status === "ready" && namespace && builtInRows.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-ma-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionHeader, {
							title: t("group.builtIn"),
							count: builtInRows.length
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListShell, { children: builtInRows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderEditor, {
							row,
							api,
							namespace,
							schema: settingsSchema,
							form: configForms.get(SETTINGS_NS),
							writable: state.writable,
							reload,
							...notify ? { notify } : {}
						}, row.provider)) })]
					}) : null,
					state.status === "ready" && namespace && customRows.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dsh-ma-group",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SectionHeader, {
							title: t("group.custom"),
							count: customRows.length
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ListShell, { children: customRows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderEditor, {
							row,
							api,
							namespace,
							schema: settingsSchema,
							form: configForms.get(SETTINGS_NS),
							writable: state.writable,
							reload,
							...notify ? { notify } : {}
						}, row.provider)) })]
					}) : null,
					createMode === "builtin" && namespace ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AddBuiltInProvider, {
						rows,
						form: configForms.get(SETTINGS_NS),
						writable: state.writable,
						reload,
						close: () => setCreateMode(void 0),
						...notify ? { notify } : {}
					}) : null,
					createMode === "custom" && namespace ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CreateCustomProvider, {
						rows,
						form: configForms.get(SETTINGS_NS),
						writable: state.writable,
						schema: settingsSchema,
						view: namespace,
						api,
						reload,
						close: () => setCreateMode(void 0),
						...notify ? { notify } : {}
					}) : null
				]
			});
		}
		// src/client/view-styles.ts
		/** Supplementary view-layer styles composed with the shared UI kit CSS. */
		const VIEW_CSS = `
.dsh-ma-provider-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.dsh-ma-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.dsh-ma-group-title {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-group-hint {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-subpanel {
  min-width: 0;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-base);
  overflow: hidden;
}

.dsh-ma-subpanel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-ma-subpanel-title {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-subpanel-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l3);
  min-width: 0;
}

.dsh-ma-kv-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-kv-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto;
  align-items: center;
  gap: 8px;
}

.dsh-ma-checks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.dsh-ma-check-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out), border-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-check-chip:has(input:checked) {
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
}

.dsh-ma-check-chip:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (hover: hover) {
  .dsh-ma-check-chip:hover:not(:has(input:disabled)) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-budgets {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px 12px;
}

.dsh-ma-model-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 8px;
}

.dsh-ma-model-summary {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}

.dsh-ma-model-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.dsh-ma-model-key {
  margin-bottom: 4px;
}

.dsh-ma-discovery-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.dsh-ma-discovery-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  cursor: pointer;
}

.dsh-ma-discovery-row--disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (hover: hover) {
  .dsh-ma-discovery-row:hover:not(.dsh-ma-discovery-row--disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-discovery-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
}

.dsh-ma-discovery-name {
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}

.dsh-ma-discovery-facts {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}

.dsh-ma-list-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

@container (max-width: 560px) {
  .dsh-ma-kv-row {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .dsh-ma-kv-row > :nth-child(2) {
    grid-column: 1 / -1;
    grid-row: 2;
  }
  .dsh-ma-kv-row > :nth-child(3) {
    grid-column: 2;
    grid-row: 1;
  }
  .dsh-ma-budgets {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
`;
		// src/client/index.ts
		const LOCALE_KEY = "@local/dsh-advanced-model-editor";
		const ROW_CONFIG_KEY = "@local/dsh-advanced-model-editor#model-advanced";
		const inject = [
			"slots",
			"locale",
			"remote",
			"remote:credentials",
			"remote:llm",
			"configForms",
			"settingsSchema"
		];
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(LOCALE_KEY, {
				zh: flattenDictionary(zh),
				en: flattenDictionary(en)
			}), "model-advanced: locale");
			ctx.effect(() => {
				const style = document.createElement("style");
				style.dataset.plugin = "@local/dsh-advanced-model-editor";
				style.textContent = composeStyles(VIEW_CSS);
				document.head.appendChild(style);
				return () => {
					style.remove();
				};
			}, "model-advanced: styles");
			const api = createModelApi(ctx);
			const describe = ctx.configForms.describe();
			const configForms = ctx.configForms;
			const settingsSchema = ctx.settingsSchema;
			ctx.effect(() => {
				const disposers = [
					ctx.remote.$on("credentials/reference-updated", () => {
						describe.ensure();
					}),
					ctx.remote.$on("credentials/record-updated", () => {
						describe.ensure();
					}),
					ctx.remote.$on("llm/adapters-updated", () => {
						describe.ensure();
					}),
					ctx.remote.$on("llm/models-updated", () => {
						describe.ensure();
					}),
					ctx.on("connection/reset", () => {
						describe.ensure();
					})
				];
				return () => {
					for (const dispose of disposers) dispose();
				};
			}, "model-advanced: invalidations");
			const notify = (text, success) => {
				ctx.get("contextMenus")?.notify(text, success);
			};
			function RowConfig({ t, view, useDocumentPortal, notify: notifyProp }) {
				if (view === "summary") return (0, react.createElement)("span", null, t("page.summary"));
				return (0, react.createElement)(PortalProvider, {
					useDocumentPortal,
					children: (0, react.createElement)(I18nProvider, {
						translator: t,
						children: (0, react.createElement)(AdvancedModelsPage, {
							api,
							describe,
							configForms,
							settingsSchema,
							notify: notifyProp ?? notify
						})
					})
				});
			}
			ctx.effect(() => ctx.configForms.whileServed([
				SETTINGS_NS,
				OFFICIAL_NS,
				ACCOUNT_NS
			], () => ctx.slots.inject("plugins.row.config", () => ctx.slots.register({
				name: "plugins.row.config",
				key: ROW_CONFIG_KEY,
				locale: LOCALE_KEY,
				inject: () => ({ notify })
			}, RowConfig))), "model-advanced: row config");
		}
		exports.LOCALE_NS = LOCALE_NS;
		exports.ROW_CONFIG_KEY = ROW_CONFIG_KEY;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map