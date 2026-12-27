import type {
  BudgetLevel,
  CacheRetention,
  Modality,
  PromptCacheKeyMode,
  Protocol,
  ThinkingLevel,
  ToolUpdate,
  Transport,
} from './types.ts'

export const SETTINGS_NS: string = 'llm-pi-ai'
export const OFFICIAL_NS: string = 'llm-deepseek'
export const ACCOUNT_NS: string = 'llm-deepseek-account'
export const LOCALE_NS: string = '@local/dsh-advanced-model-editor'

/**
 * The protocol a route starts on when it names none. Declaration order in
 * {@link PROTOCOLS} puts it first, matching the adapter's own table.
 */
export const DEFAULT_PROTOCOL: Protocol = 'openai-completions'

/** Every field the llm-pi-ai provider profile schema declares. */
export const PROFILE_FIELDS: string[] = [
  'apiKeyEnv',
  'displayName',
  'api',
  'baseURL',
  'models',
  'modelOverrides',
  'compat',
  'defaultContextWindow',
  'defaultMaxTokens',
  'defaultInput',
  'headers',
  'reasoning',
  'thinkingBudgets',
  'cacheRetention',
  'transport',
  'timeoutMs',
  'websocketConnectTimeoutMs',
  'streamIdleTimeoutMs',
  'maxRequestImageBytes',
  'maxRequestImages',
  'imageOffloadCountQuantum',
  'requestImageBudgetCount',
  'requestImagePixelBudget',
  'requestImageMaxDimension',
  'requestImageMaxBytes',
  'retryPolicy',
]

/** Every field the llm-deepseek (API-key) section schema declares. */
export const OFFICIAL_FIELDS: string[] = [
  'apiKeyEnv',
  'baseURL',
  'thinking',
  'reasoningEffort',
  'maxTokens',
  'defaultContextWindow',
  'models',
  'streamIdleTimeoutMs',
  'modelsTimeoutMs',
  'modelsMaxAgeMs',
  'maxRequestFilesBytes',
  'maxInlineRequestImageBytes',
  'maxImagesPerRequest',
  'imageOffloadByteQuantum',
  'inlineImageOffloadByteQuantum',
  'imageOffloadCountQuantum',
  'fileUploadConcurrency',
  'fileUploadMaxRetries',
  'fileUploadRetryDelayMs',
  'filesApiTimeoutMs',
  'fileExpiresAfterSeconds',
  'fileRefreshMarginSeconds',
  'fileQuotaCleanupBatch',
  'retryPolicy',
]

/**
 * Every field the llm-deepseek-account section schema declares, in declaration
 * order. The account route shares the DeepSeek Messages protocol fields with
 * the official route but has no `models` (the account listing supplies the
 * catalog) and no `apiKeyEnv` (authentication comes from the account service);
 * it adds the listing timing and `modelOverrides` instead.
 */
export const ACCOUNT_FIELDS: string[] = [
  'baseURL',
  'thinking',
  'reasoningEffort',
  'maxTokens',
  'defaultContextWindow',
  'streamIdleTimeoutMs',
  'maxRequestFilesBytes',
  'maxInlineRequestImageBytes',
  'maxImagesPerRequest',
  'imageOffloadByteQuantum',
  'inlineImageOffloadByteQuantum',
  'imageOffloadCountQuantum',
  'fileUploadConcurrency',
  'fileUploadMaxRetries',
  'fileUploadRetryDelayMs',
  'filesApiTimeoutMs',
  'fileExpiresAfterSeconds',
  'fileRefreshMarginSeconds',
  'fileQuotaCleanupBatch',
  'retryPolicy',
  'modelsTimeoutMs',
  'modelsMaxAgeMs',
  'modelOverrides',
]

export const THINKING_LEVELS: ThinkingLevel[] = [
  'off',
  'minimal',
  'low',
  'medium',
  'high',
  'xhigh',
  'max',
]

export const BUDGET_LEVELS: BudgetLevel[] = ['minimal', 'low', 'medium', 'high']
export const MODALITIES: Modality[] = ['text', 'image']

export const THINKING_FORMATS: string[] = [
  'openai',
  'deepseek',
  'openrouter',
  'together',
  'baseten',
  'zai',
  'qwen',
  'chat-template',
  'qwen-chat-template',
  'string-thinking',
  'ant-ling',
]

// Declaration order is the adapter's own, which is what a select shows.
export const MAX_TOKENS_FIELDS: string[] = [
  'max_completion_tokens',
  'max_tokens',
]

export const THINKING_TOKEN_BUDGET_FIELDS: string[] = [
  'thinking_token_budget',
  'thinking_budget',
  'thinking_budget_tokens',
]

export const CACHE_CONTROL_FORMATS: string[] = ['anthropic']

export const PROMPT_CACHE_KEY_MODES: PromptCacheKeyMode[] = [
  'auto',
  'enabled',
  'disabled',
]

/** The Gemini thinking controls a profile may name (0.4 `GOOGLE_THINKING_CONFIGS`). */
export const GOOGLE_THINKING_CONFIGS: string[] = ['level', 'budget']

// The compat field set lives in ./compat.ts, which also carries each field's
// control kind. Keeping a second allow-list here is what let the editor fall
// two fields behind the adapter it was supposed to offer.

// Declaration order is the adapter's own table, which is what a select shows
// and why the first entry is the default a new route starts on.
export const PROTOCOLS: Protocol[] = [
  'openai-completions',
  'openai-responses',
  'anthropic-messages',
  'google-generative-ai',
]

/**
 * The one protocol whose reasoning levels come from a fixed vocabulary: pi-ai's
 * Gemini implementation maps a level through `thinkingLevelMap` and then throws
 * unless the result is `minimal`, `low`, `medium`, `high`, or `xhigh`. A
 * route on it offers only these, and its form of "off" is a disabled thinking
 * configuration rather than a level name.
 */
export const GEMINI_PROTOCOL: Protocol = 'google-generative-ai'

/** Reasoning levels pi-ai's Gemini implementation accepts as a wire value. */
export const GEMINI_REASONING_LEVELS: ThinkingLevel[] = [
  'minimal',
  'low',
  'medium',
  'high',
  'xhigh',
]

export const TRANSPORTS: Transport[] = [
  'sse',
  'websocket',
  'websocket-cached',
  'auto',
]

export const CACHE_RETENTIONS: CacheRetention[] = ['none', 'short', 'long']
export const OFFICIAL_THINKING: string[] = ['enabled', 'disabled']
export const OFFICIAL_REASONING: string[] = ['off', 'low', 'high', 'max']
export const TOOL_UPDATES: ToolUpdate[] = ['in-history', 'addition-only']

// The adapter's own defaults for the fields a normal policy may omit. Kept
// beside the codes because both describe the same shape, and read by the
// control so a policy the user builds matches one the adapter would build.
export const DEFAULT_MAX_RETRIES = 5

export const DEFAULT_RETRYABLE_CODES: string[] = [
  'EMPTY_RESPONSE',
  'RATE_LIMIT',
  'SERVER',
  'TIMEOUT',
  'TRANSPORT',
]

export const MAX_TIMER_DELAY_MS: number = 2147483647
export const MAX_IMAGE_BYTES: number = 32 * 1024 * 1024
