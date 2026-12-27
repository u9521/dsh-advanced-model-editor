import type {
  CredentialInfo,
  LlmConfigurableProvider,
  LlmDiscoveredModel,
  LlmModelDiscoveryRequest,
  LlmNativeAuth,
  RemoteResult,
  SettingsNamespaceView,
  SettingsPathOpView,
} from '@deepseek-ai/dsh-api-remotes/client'

export type {
  CredentialInfo,
  LlmConfigurableProvider,
  LlmDiscoveredModel,
  LlmModelDiscoveryRequest,
  LlmNativeAuth,
  RemoteResult,
  SettingsNamespaceView,
  SettingsPathOpView,
}

export type { Translator } from './locales/index.ts'

export type Modality = 'text' | 'image'

export type ThinkingLevel =
  'off' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max'

export type Protocol =
  | 'openai-completions'
  | 'openai-responses'
  | 'anthropic-messages'
  | 'google-generative-ai'

export type Transport = 'sse' | 'websocket' | 'websocket-cached' | 'auto'

export type CacheRetention = 'none' | 'short' | 'long'

export type ToolUpdate = 'in-history' | 'addition-only'

export type BudgetLevel = 'minimal' | 'low' | 'medium' | 'high'

export type PromptCacheKeyMode = 'auto' | 'enabled' | 'disabled'

/** pi-ai reasoning-dispatch wire formats (`SUPPORTED_THINKING_FORMATS`). */
export type ThinkingFormat =
  | 'openai'
  | 'deepseek'
  | 'openrouter'
  | 'together'
  | 'baseten'
  | 'zai'
  | 'qwen'
  | 'chat-template'
  | 'qwen-chat-template'
  | 'string-thinking'
  | 'ant-ling'

/** Output-cap field spellings pi-ai accepts (`MAX_TOKENS_FIELDS`). */
export type MaxTokensField = 'max_completion_tokens' | 'max_tokens'

/** Reasoning-budget field spellings pi-ai accepts. */
export type ThinkingTokenBudgetField =
  'thinking_token_budget' | 'thinking_budget' | 'thinking_budget_tokens'

/** Prompt-cache marker conventions pi-ai accepts. */
export type CacheControlFormat = 'anthropic'

/** Gemini thinking controls pi-ai accepts (`GOOGLE_THINKING_CONFIGS`). */
export type GoogleThinkingConfig = 'level' | 'budget'

export type OfficialThinking = 'enabled' | 'disabled'
export type OfficialReasoning = 'off' | 'low' | 'high' | 'max'

export type ChatTemplateKwargValue =
  | string
  | number
  | boolean
  | null
  | {
      $var: 'thinking.enabled' | 'thinking.effort' | 'thinking.budget'
      omitWhenOff?: boolean
    }

/**
 * pi-ai wire-compatibility switches, set on the route (its models' default) or
 * per model (winning over the route, field by field). The field set is
 * `COMPAT_FIELDS` in ./compat.ts and the protocol gates live in
 * `COMPAT_PROTOCOL_FIELDS` there.
 */
export interface CompatProfile {
  supportsStore?: boolean
  supportsDeveloperRole?: boolean
  supportsReasoningEffort?: boolean
  supportsUsageInStreaming?: boolean
  supportsFinishReason?: boolean
  maxTokensField?: MaxTokensField
  requiresToolResultName?: boolean
  requiresAssistantAfterToolResult?: boolean
  requiresNonNullAssistantContent?: boolean
  requiresToolsWithToolHistory?: boolean
  requiresThinkingAsText?: boolean
  requiresReasoningContentOnAssistantMessages?: boolean
  thinkingFormat?: ThinkingFormat
  chatTemplateKwargs?: Record<string, ChatTemplateKwargValue>
  chatTemplateArgs?: Record<string, ChatTemplateKwargValue>
  supportsThinkingTokenBudget?: boolean
  thinkingTokenBudgetField?: ThinkingTokenBudgetField
  vllmPriority?: number
  supportsMaxOutputTokens?: boolean
  supportsStrictMode?: boolean
  thinkingConfig?: GoogleThinkingConfig
  requiresToolCallId?: boolean
  cacheControlFormat?: CacheControlFormat
  promptCacheKeyMode?: PromptCacheKeyMode
  supportsLongCacheRetention?: boolean
  supportsEagerToolInputStreaming?: boolean
  supportsCacheControlOnTools?: boolean
  supportsTemperature?: boolean
  forceAdaptiveThinking?: boolean
  allowEmptySignature?: boolean
  supportsStrictTools?: boolean
  supportsMessageThreads?: boolean
  supportsMidConvoSystemMessages?: boolean
  supportsMidConvoToolChanges?: boolean
}

export interface ReasoningEfforts {
  [level: string]: string | null
}

/** One entry of a pi-ai route's own model list (`PiAiModelProfile`). */
export interface ModelProfile {
  id?: string
  name?: string
  contextWindow?: number
  maxTokens?: number
  input?: Modality[]
  reasoningEfforts?: false | ReasoningEfforts
  compat?: CompatProfile
}

/** One pi-ai `modelOverrides` entry: a model profile without the key id. */
export type ModelOverride = Omit<ModelProfile, 'id'>

/** One entry of the official DeepSeek catalog (`DeepSeekCatalogModel`). */
export interface CatalogModel {
  id: string
  name?: string
  description?: string
  contextWindow?: number
  maxTokens?: number
  inputModalities?: Modality[]
  imagePixelBudget?: number | 'low'
  imageTargetBytes?: number
  systemPromptUpdate?: 'in-history'
  toolUpdate?: ToolUpdate
}

/** One DeepSeek `modelOverrides` entry: a catalog model without the key id. */
export type CatalogModelOverride = Omit<CatalogModel, 'id'>

/** One model an endpoint disclosed through `llm/discoverModels`. */
export type DiscoveredModel = LlmDiscoveredModel

export interface BackoffConfig {
  initialDelayMs?: number
  maxDelayMs?: number
  jitterRatio?: number
}

/** Retry only the configured transient failure codes. */
export interface NormalRetryPolicyConfig {
  mode: 'normal'
  maxRetries?: number
  retryableCodes?: string[]
  backoff?: BackoffConfig
}

/** Retry every model-request failure until success, cancellation, or disposal. */
export interface AlwaysRetryPolicyConfig {
  mode: 'always'
  backoff?: BackoffConfig
}

/** Provider-owned model-request retry policy; `mode` discriminates the two shapes. */
export type RetryPolicyConfig =
  NormalRetryPolicyConfig | AlwaysRetryPolicyConfig

export type RetryMode = RetryPolicyConfig['mode']

/** One pi-ai provider route (`PiAiProviderProfile`). */
export interface ProviderProfile {
  apiKeyEnv?: string
  displayName?: string
  api?: Protocol
  baseURL?: string
  models?: ModelProfile[]
  modelOverrides?: Record<string, ModelOverride>
  compat?: CompatProfile
  defaultContextWindow?: number
  defaultMaxTokens?: number
  defaultInput?: Modality[]
  headers?: Record<string, string>
  reasoning?: ThinkingLevel
  thinkingBudgets?: Partial<Record<BudgetLevel, number>>
  cacheRetention?: CacheRetention
  transport?: Transport
  timeoutMs?: number
  websocketConnectTimeoutMs?: number
  streamIdleTimeoutMs?: number
  maxRequestImageBytes?: number
  /** Maximum retained image occurrences per request; a longer one must offload first. */
  maxRequestImages?: number
  /** Oldest occurrences offloaded per count overflow; at most {@link maxRequestImages}. */
  imageOffloadCountQuantum?: number
  /** Equal-share image count used to derive the per-image byte budget. */
  requestImageBudgetCount?: number
  requestImagePixelBudget?: number
  /** Maximum normalized pixel edge for one request image. */
  requestImageMaxDimension?: number
  requestImageMaxBytes?: number
  retryPolicy?: RetryPolicyConfig
}

/** The official DeepSeek API-key section (`llm-deepseek`). */
export interface OfficialProfile {
  apiKeyEnv?: string
  baseURL?: string
  thinking?: OfficialThinking
  reasoningEffort?: OfficialReasoning
  maxTokens?: number
  defaultContextWindow?: number
  models?: CatalogModel[]
  streamIdleTimeoutMs?: number
  /** Deadline of one model-listing request; also bounds a first-use wait. */
  modelsTimeoutMs?: number
  /** Listing refresh interval after first use; zero refreshes on every access and disables automatic refresh. */
  modelsMaxAgeMs?: number
  maxRequestFilesBytes?: number
  maxInlineRequestImageBytes?: number
  maxImagesPerRequest?: number
  imageOffloadByteQuantum?: number
  inlineImageOffloadByteQuantum?: number
  imageOffloadCountQuantum?: number
  fileUploadConcurrency?: number
  fileUploadMaxRetries?: number
  fileUploadRetryDelayMs?: number
  filesApiTimeoutMs?: number
  fileExpiresAfterSeconds?: number
  fileRefreshMarginSeconds?: number
  fileQuotaCleanupBatch?: number
  retryPolicy?: RetryPolicyConfig
}

/**
 * The DeepSeek account section (`llm-deepseek-account`). Shares the 20
 * Messages protocol fields with the official route (without `models` and
 * `apiKeyEnv`), adds the two listing-timing fields and `modelOverrides`.
 */
export interface AccountProfile {
  baseURL?: string
  thinking?: OfficialThinking
  reasoningEffort?: OfficialReasoning
  maxTokens?: number
  defaultContextWindow?: number
  streamIdleTimeoutMs?: number
  maxRequestFilesBytes?: number
  maxInlineRequestImageBytes?: number
  maxImagesPerRequest?: number
  imageOffloadByteQuantum?: number
  inlineImageOffloadByteQuantum?: number
  imageOffloadCountQuantum?: number
  fileUploadConcurrency?: number
  fileUploadMaxRetries?: number
  fileUploadRetryDelayMs?: number
  filesApiTimeoutMs?: number
  fileExpiresAfterSeconds?: number
  fileRefreshMarginSeconds?: number
  fileQuotaCleanupBatch?: number
  retryPolicy?: RetryPolicyConfig
  modelsTimeoutMs?: number
  modelsMaxAgeMs?: number
  modelOverrides?: Record<string, CatalogModelOverride>
}

export interface EditorState {
  profile: ProviderProfile
  explicit: Record<string, boolean>
}

/** One path-addressed write operation, as the shared settings queue accepts it. */
export type SettingsPathOp = SettingsPathOpView

/** JSON value carried by a `set` operation. */
export type JsonValue = Extract<SettingsPathOpView, { op: 'set' }>['value']

export interface ModelDiscoveryInput extends LlmModelDiscoveryRequest {
  /** Settings namespace whose adapter answers; defaults to `SETTINGS_NS`. */
  settingsNs?: string
}

/**
 * One provider row the page renders: the official configurable-provider
 * directory entry (`LlmConfigurableProvider`) plus live route state and the
 * page's own credential reads. The directory fields are spelled out rather than
 * inherited because this workspace's install does not carry the transitive
 * `@deepseek-ai/dsh-llm` type package, which would leave an `extends` clause
 * empty; they match `LlmConfigurableProvider` field for field.
 */
export interface ProviderRow {
  provider: string
  displayName: string
  settingsNs: string
  settingsPath: readonly string[]
  active: boolean
  declared?: boolean
  /** Route endpoint used when the profile sets no `baseURL`; absent when none is fixed. */
  defaultBaseURL?: string
  /** Environment variables the route uses to construct its endpoint. */
  baseURLEnv?: readonly string[]
  /** Provider-native authentication the route performs without a credential reference. */
  nativeAuth?: LlmNativeAuth
  /** Configuration diagnostic for repair; unaffected models may remain serviceable. */
  error?: string
  /** Whether the user layer carries this route's profile. */
  userAdded?: boolean
  /** Redacted state per native-auth reference, when the page read it. */
  credentialChecks?: Readonly<Record<string, CredentialInfo>>
}

/** The directory half of a {@link ProviderRow}, before live state is joined. */
export type ProviderRowSeed = Omit<
  ProviderRow,
  'active' | 'userAdded' | 'credentialChecks'
>

/**
 * The LLM and credential Web API surface used by the advanced model pages.
 * Adapted from `ctx.remote` by `createModelApi`. Settings reads and writes
 * are deliberately absent: the shared services route them through the
 * `ctx.configForms` mirror and write queue (see ./settings.ts).
 */
export interface ModelApi {
  llm: {
    providers(): Promise<RemoteResult<ProviderRow[]>>
    discoverModels(
      input?: ModelDiscoveryInput,
    ): Promise<RemoteResult<DiscoveredModel[]>>
  }
  credentials: {
    describe(
      input?: readonly string[],
    ): Promise<RemoteResult<Record<string, CredentialInfo>>>
    set(input: { ref: string; value: string }): Promise<RemoteResult<void>>
    unset(input: { ref: string }): Promise<RemoteResult<void>>
  }
}
