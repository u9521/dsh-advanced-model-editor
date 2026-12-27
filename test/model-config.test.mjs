import test from 'node:test'
import assert from 'node:assert/strict'

import {
  ACCOUNT_FIELDS,
  MAX_IMAGE_BYTES,
  OFFICIAL_FIELDS,
  OFFICIAL_REASONING,
  PROFILE_FIELDS,
  SETTINGS_NS,
  THINKING_LEVELS,
  TOOL_UPDATES,
} from '../src/client/constants.ts'
import { planSave } from '../src/client/plan.ts'
import {
  listingFollow,
  listingStateFor,
  onOfficialOrigin,
  restoreDefaultOps,
} from '../src/client/listing.ts'
import {
  disclosedModalities,
  discoveredModelProfile,
  hasUserProfile,
  initialEditorState,
  stripModelCompat,
} from '../src/client/state.ts'
import {
  createDefaultReasoningEfforts,
  profileFieldChoices,
  protocolReasoningLevels,
} from '../src/client/choices.ts'
import { formatCapacity, parseCapacity } from '../src/client/utils.ts'
import {
  validateAccountProfile,
  validateModel,
  validateOfficialProfile,
  validateProfile,
  validateProtocolReasoningEfforts,
  validateRetryPolicy,
} from '../src/client/validation.ts'

/**
 * A provider row with only the fields the save plan reads.
 * @param provider - route id.
 * @param declared - whether the user declared the route.
 * @returns the row.
 */
function rowFor(provider, declared = true) {
  return {
    provider,
    displayName: provider,
    settingsNs: SETTINGS_NS,
    settingsPath: ['providers', provider],
    declared,
  }
}

test('filters model compat precisely per protocol including openai-completions', () => {
  const profile = {
    api: 'anthropic-messages',
    models: [
      {
        id: 'one',
        compat: { thinkingFormat: 'openai', supportsTemperature: true },
        contextWindow: 64000,
      },
      { id: 'two', compat: { supportsReasoningEffort: true } },
    ],
    modelOverrides: { builtin: { compat: { thinkingFormat: 'openai' } } },
  }
  const stripped = stripModelCompat(profile, 'anthropic-messages')
  assert.deepEqual(stripped.models, [
    { id: 'one', compat: { supportsTemperature: true }, contextWindow: 64000 },
    { id: 'two' },
  ])
  assert.deepEqual(stripped.modelOverrides, { builtin: {} })
  assert.equal(stripped.api, 'anthropic-messages')

  // unset protocol keeps profile untouched
  assert.equal(stripModelCompat(profile, undefined), profile)

  // openai-completions filters fields to completions-supported fields only
  const completionsProfile = {
    models: [
      {
        id: 'one',
        compat: { thinkingFormat: 'openai', supportsTemperature: true },
      },
    ],
  }
  const completions = stripModelCompat(completionsProfile, 'openai-completions')
  assert.deepEqual(completions.models[0].compat, { thinkingFormat: 'openai' })

  // Original profile is never mutated.
  assert.equal(profile.models[0].compat.thinkingFormat, 'openai')
  assert.ok(profile.models[0].compat)
})

test('parses K/M/G/B/T and Ki/Mi/Gi/Ti capacity spellings into numbers', () => {
  assert.equal(parseCapacity(''), undefined)
  assert.equal(parseCapacity('   '), undefined)
  assert.equal(parseCapacity('256K'), 256000)
  assert.equal(parseCapacity('256k'), 256000)
  assert.equal(parseCapacity('256KB'), 256000)
  assert.equal(parseCapacity('1M'), 1000000)
  assert.equal(parseCapacity('1m'), 1000000)
  assert.equal(parseCapacity('1MB'), 1000000)
  assert.equal(parseCapacity('1.5K'), 1500)
  assert.equal(parseCapacity('2.3M'), 2300000)
  assert.equal(parseCapacity('1G'), 1000000000)
  assert.equal(parseCapacity('1B'), 1000000000)
  assert.equal(parseCapacity('1T'), 1000000000000)
  assert.equal(parseCapacity('128MiB'), 134217728)
  assert.equal(parseCapacity('128Mi'), 134217728)
  assert.equal(parseCapacity('128mi'), 134217728)
  assert.equal(parseCapacity('20MiB'), 20971520)
  assert.equal(parseCapacity('1Mi'), 1048576)
  assert.equal(parseCapacity('64KiB'), 65536)
  assert.equal(parseCapacity('128Ki'), 131072)
  assert.equal(parseCapacity('131072'), 131072)
  assert.equal(parseCapacity(' 64K '), 64000)
  assert.equal(parseCapacity(' 128 MiB '), 134217728)
  assert.ok(Number.isNaN(parseCapacity('abc')))
  assert.ok(Number.isNaN(parseCapacity('12K3')))
})

test('formats stored counts back in the shortest unit spelling', () => {
  assert.equal(formatCapacity(256000), '256K')
  assert.equal(formatCapacity(1000000), '1M')
  assert.equal(formatCapacity(2000000), '2M')
  assert.equal(formatCapacity(2300000), '2300K')
  assert.equal(formatCapacity(134217728), '128Mi')
  assert.equal(formatCapacity(20971520), '20Mi')
  assert.equal(formatCapacity(1048576), '1Mi')
  assert.equal(formatCapacity(131072), '128Ki')
  assert.equal(formatCapacity(262144), '256Ki')
  assert.equal(formatCapacity(0), '0')
  assert.equal(formatCapacity(1), '1')
  // Round trips through parseCapacity for all whole multiples.
  for (const value of [
    1000, 64000, 262144, 1000000, 2000000, 131072, 134217728, 20971520, 1048576,
  ]) {
    assert.equal(parseCapacity(formatCapacity(value)), value)
  }
})

test('declares every llm-pi-ai provider field', () => {
  assert.equal(SETTINGS_NS, 'llm-pi-ai')
  assert.deepEqual(PROFILE_FIELDS, [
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
  ])
  // The field lists are what the page writes when a namespace schema is
  // momentarily unreadable; they must stay a subset of what DSH declares so a
  // fallback write can never invent a key the adapter would reject.
  const dshProfileFields = [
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
  assert.deepEqual([...PROFILE_FIELDS].sort(), [...dshProfileFields].sort())
  const dshOfficialFields = [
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
  assert.deepEqual([...OFFICIAL_FIELDS].sort(), [...dshOfficialFields].sort())
})

test('preserves untouched fields and emits only profile field operations', () => {
  const namespace = {
    value: {
      providers: {
        cpa: {
          baseURL: 'https://old.example/v1',
          headers: { 'X-Trace': 'before' },
          transport: 'auto',
        },
      },
    },
    user: {
      providers: {
        cpa: {
          baseURL: 'https://old.example/v1',
          headers: { 'X-Trace': 'before' },
        },
      },
    },
  }
  const initial = initialEditorState(namespace, ['providers', 'cpa'])
  const draft = {
    ...initial.profile,
    headers: { 'X-Trace': 'after' },
    transport: 'sse',
  }
  const explicit = { ...initial.explicit, transport: true }

  assert.deepEqual(
    planSave({
      row: rowFor('cpa'),
      draft,
      baseline: initial,
      explicit,
      keyValue: '',
      keyRef: 'CPA_API_KEY',
      chosen: PROFILE_FIELDS,
    }).ops,
    [
      {
        op: 'set',
        path: ['providers', 'cpa', 'headers'],
        value: { 'X-Trace': 'after' },
      },
      { op: 'set', path: ['providers', 'cpa', 'transport'], value: 'sse' },
    ],
  )
})

test('unchecking an inherited override emits a field-scoped unset', () => {
  const initial = {
    profile: { timeoutMs: 5000, models: [{ id: 'one' }] },
    explicit: { timeoutMs: true, models: true },
  }
  const explicit = { timeoutMs: false, models: true }
  assert.deepEqual(
    planSave({
      row: rowFor('cpa'),
      draft: initial.profile,
      baseline: initial,
      explicit,
      keyValue: '',
      keyRef: 'CPA_API_KEY',
      chosen: PROFILE_FIELDS,
    }).ops,
    [{ op: 'unset', path: ['providers', 'cpa', 'timeoutMs'] }],
  )
})

test('accepts an advanced profile covering transport, budgets, headers and retry', () => {
  const profile = {
    api: 'openai-completions',
    baseURL: 'https://gateway.example/v1',
    defaultContextWindow: 262144,
    defaultMaxTokens: 32768,
    defaultInput: ['text', 'image'],
    headers: { 'X-Provider': 'routing' },
    reasoning: 'high',
    thinkingBudgets: { low: 1024, high: 8192 },
    cacheRetention: 'long',
    transport: 'websocket-cached',
    timeoutMs: 30000,
    websocketConnectTimeoutMs: 5000,
    streamIdleTimeoutMs: 300000,
    compat: { thinkingFormat: 'openai', supportsReasoningEffort: true },
    retryPolicy: {
      mode: 'normal',
      maxRetries: 3,
      retryableCodes: ['RATE_LIMIT', 'SERVER'],
      backoff: { initialDelayMs: 500, maxDelayMs: 10000, jitterRatio: 0.1 },
    },
    models: [
      {
        id: 'gateway-model',
        input: ['text', 'image'],
        reasoningEfforts: { off: null, high: 'high' },
        compat: { thinkingFormat: 'openai' },
      },
    ],
  }
  assert.deepEqual(validateProfile(profile), [])
})

test('rejects invalid retry, simultaneous catalog modes, and invalid model reasoning', () => {
  assert.match(
    validateRetryPolicy({
      mode: 'normal',
      maxRetries: 1,
      retryableCodes: [],
      backoff: { initialDelayMs: 20, maxDelayMs: 10, jitterRatio: 2 },
    }).join(' '),
    /Retryable codes|Initial delay/,
  )
  assert.match(
    validateProfile({
      models: [{ id: 'one' }],
      modelOverrides: { one: {} },
    }).join(' '),
    /Custom models and model overrides cannot both be enabled/,
  )
  assert.match(
    validateModel({ id: 'one', reasoningEfforts: { high: '' } }).join(' '),
    /is invalid/,
  )
  // A map that declares only `off` offers no thinking level, which the adapter
  // refuses rather than reading as "reasoning available but never sent".
  assert.match(
    validateModel({ id: 'one', reasoningEfforts: { off: null } }).join(' '),
    /at least one level besides off/,
  )
})

test('only user-layer profiles count as user-added rows', () => {
  const namespace = {
    user: {
      providers: {
        deepseek: {},
        cpa: { baseURL: 'https://gateway.example/v1' },
      },
    },
  }
  assert.equal(hasUserProfile(namespace, ['providers', 'deepseek']), true)
  assert.equal(hasUserProfile(namespace, ['providers', 'openai']), false)
  assert.equal(hasUserProfile({ user: {} }, ['providers', 'deepseek']), false)
  assert.equal(hasUserProfile(undefined, ['providers', 'deepseek']), false)
})

test('a native-auth route needs no credential reference', () => {
  // The provider directory reports the authentication a keyless route performs, so an
  // empty apiKeyEnv is a complete profile rather than an unfinished one.
  assert.deepEqual(
    validateProfile({
      api: 'anthropic-messages',
      baseURL: 'https://api.anthropic.com',
      models: [{ id: 'claude', contextWindow: 200000, maxTokens: 8192 }],
    }),
    [],
  )
  // A reference that IS present must still be a legal environment name.
  assert.match(
    validateProfile({ apiKeyEnv: 'not a ref' }).join(' '),
    /Credential reference/,
  )
})

test('accepts valid official profile with vision and Files API settings', () => {
  assert.deepEqual(OFFICIAL_REASONING, ['off', 'low', 'high', 'max'])
  assert.ok(OFFICIAL_FIELDS.includes('maxRequestFilesBytes'))
  assert.ok(OFFICIAL_FIELDS.includes('fileExpiresAfterSeconds'))

  const profile = {
    apiKeyEnv: 'DEEPSEEK_API_KEY',
    baseURL: 'https://api.deepseek.com',
    thinking: 'enabled',
    reasoningEffort: 'low',
    maxTokens: 256000,
    defaultContextWindow: 1000000,
    streamIdleTimeoutMs: 300000,
    maxRequestFilesBytes: 134217728,
    maxInlineRequestImageBytes: 20971520,
    maxImagesPerRequest: 600,
    imageOffloadByteQuantum: 67108864,
    inlineImageOffloadByteQuantum: 10485760,
    imageOffloadCountQuantum: 20,
    filesApiTimeoutMs: 60000,
    fileExpiresAfterSeconds: 604800,
    fileRefreshMarginSeconds: 3600,
    fileQuotaCleanupBatch: 100,
    retryPolicy: {
      mode: 'always',
      backoff: { initialDelayMs: 500, maxDelayMs: 10000, jitterRatio: 0.1 },
    },
    models: [
      {
        id: 'deepseek-flash',
        name: 'DeepSeek-V41-Flash',
        contextWindow: 1000000,
        inputModalities: ['text', 'image'],
        imagePixelBudget: 4194304,
        imageTargetBytes: 1048576,
        systemPromptUpdate: 'in-history',
      },
      {
        id: 'deepseek-v4-flash',
        name: 'DeepSeek-V4-Flash',
        contextWindow: 1000000,
      },
      {
        id: 'deepseek-v4-flash-vision-exp',
        name: 'DeepSeek-V4-Flash-Vision-Exp',
        inputModalities: ['text', 'image'],
        imagePixelBudget: 'low',
        imageTargetBytes: 1048576,
      },
    ],
  }
  assert.deepEqual(validateOfficialProfile(profile), [])
})

test('rejects invalid official profile vision, file, thinking, and model configurations', () => {
  // Official model cannot declare pi-ai input field
  assert.match(
    validateOfficialProfile({
      models: [
        {
          id: 'vision-model',
          input: ['text', 'image'],
        },
      ],
    }).join(' '),
    /invalid/,
  )

  // Thinking disabled but reasoningEffort is not off
  assert.match(
    validateOfficialProfile({
      thinking: 'disabled',
      reasoningEffort: 'high',
    }).join(' '),
    /Reasoning effort must be off when thinking is disabled/,
  )

  // Text-only model cannot declare image parameters
  assert.match(
    validateOfficialProfile({
      models: [
        {
          id: 'text-model',
          inputModalities: ['text'],
          imagePixelBudget: 640000,
        },
      ],
    }).join(' '),
    /Text-only models cannot declare image parameters/,
  )

  // Quantum exceeds max
  assert.match(
    validateOfficialProfile({
      maxRequestFilesBytes: 1000,
      imageOffloadByteQuantum: 2000,
    }).join(' '),
    /cannot exceed its corresponding limit/,
  )

  // File refresh margin must be less than file expires
  assert.match(
    validateOfficialProfile({
      fileExpiresAfterSeconds: 3600,
      fileRefreshMarginSeconds: 3600,
    }).join(' '),
    /File refresh margin must be less than file expiry/,
  )

  // File expiry below minimum (3600s)
  assert.match(
    validateOfficialProfile({
      fileExpiresAfterSeconds: 100,
    }).join(' '),
    /is invalid/,
  )

  // Duplicate model id
  assert.match(
    validateOfficialProfile({
      models: [{ id: 'dup' }, { id: 'dup' }],
    }).join(' '),
    /is duplicated/,
  )

  // Invalid systemPromptUpdate (only in-history allowed)
  assert.match(
    validateOfficialProfile({
      models: [{ id: 'm', systemPromptUpdate: 'invalid-mode' }],
    }).join(' '),
    /invalid/,
  )
})

test('accepts and validates compat fields (thinkingTokenBudgetField, vllmPriority, supportsMaxOutputTokens)', () => {
  const completionsProfile = {
    api: 'openai-completions',
    compat: {
      supportsThinkingTokenBudget: true,
      thinkingTokenBudgetField: 'thinking_token_budget',
      vllmPriority: 10,
    },
    models: [
      {
        id: 'vllm-model',
        compat: {
          thinkingTokenBudgetField: 'thinking_budget_tokens',
          vllmPriority: -1,
        },
      },
    ],
  }
  assert.deepEqual(validateProfile(completionsProfile), [])

  const responsesProfile = {
    api: 'openai-responses',
    compat: {
      supportsDeveloperRole: true,
      supportsStrictMode: true,
      supportsMaxOutputTokens: false,
    },
    models: [
      {
        id: 'responses-model',
        compat: {
          supportsMaxOutputTokens: true,
          thinkingFormat: 'openai', // should be stripped for openai-responses
        },
      },
    ],
  }
  assert.deepEqual(validateProfile(responsesProfile), [])

  const strippedResponses = stripModelCompat(
    responsesProfile,
    'openai-responses',
  )
  assert.equal(strippedResponses.compat.supportsMaxOutputTokens, false)
  assert.equal(strippedResponses.models[0].compat.supportsMaxOutputTokens, true)
  assert.equal(strippedResponses.models[0].compat.thinkingFormat, undefined)

  // Invalid tests
  assert.match(
    validateProfile({
      compat: { thinkingTokenBudgetField: 'invalid_field' },
    }).join(' '),
    /invalid/,
  )

  assert.match(
    validateProfile({
      compat: { vllmPriority: 1.5 }, // must be integer
    }).join(' '),
    /is invalid/,
  )
})

test('filters compat switches precisely per protocol', () => {
  const profile = {
    api: 'anthropic-messages',
    compat: {
      supportsTemperature: true,
      thinkingFormat: 'openai',
    },
    models: [
      {
        id: 'claude',
        compat: {
          supportsTemperature: false,
          forceAdaptiveThinking: true,
          thinkingFormat: 'openai',
          supportsReasoningEffort: true,
        },
      },
    ],
  }
  const filtered = stripModelCompat(profile, 'anthropic-messages')
  assert.deepEqual(filtered.compat, { supportsTemperature: true })
  assert.deepEqual(filtered.models[0].compat, {
    supportsTemperature: false,
    forceAdaptiveThinking: true,
  })
})

test('accepts advanced pi-ai provider with image payload and new thinking format', () => {
  const profile = {
    api: 'openai-completions',
    baseURL: 'https://gateway.example/v1',
    maxRequestImageBytes: 20971520,
    requestImagePixelBudget: 4194304,
    requestImageMaxBytes: 1048576,
    compat: {
      thinkingFormat: 'baseten',
      supportsDeveloperRole: false,
      supportsFinishReason: false,
      supportsThinkingTokenBudget: true,
      maxTokensField: 'max_tokens',
      cacheControlFormat: 'anthropic',
      supportsStrictMode: true,
      supportsLongCacheRetention: true,
    },
    models: [
      {
        id: 'model-a',
        compat: {
          thinkingFormat: 'qwen-chat-template',
          supportsFinishReason: true,
          supportsThinkingTokenBudget: false,
        },
      },
    ],
  }
  assert.deepEqual(validateProfile(profile), [])
  const stripped = stripModelCompat(profile, 'openai-completions')
  assert.equal(stripped.compat.supportsFinishReason, false)
  assert.equal(stripped.compat.supportsThinkingTokenBudget, true)
  assert.equal(stripped.models[0].compat.supportsFinishReason, true)
  assert.equal(stripped.models[0].compat.supportsThinkingTokenBudget, false)
})

test('creates default custom reasoning efforts in order from off to max', () => {
  const defaultEfforts = createDefaultReasoningEfforts(
    'openai-completions',
    THINKING_LEVELS,
  )
  assert.deepEqual(defaultEfforts, {
    off: null,
    minimal: 'minimal',
    low: 'low',
    medium: 'medium',
    high: 'high',
    xhigh: 'xhigh',
    max: 'max',
  })
  assert.deepEqual(Object.keys(defaultEfforts), [
    'off',
    'minimal',
    'low',
    'medium',
    'high',
    'xhigh',
    'max',
  ])
})

test('a Gemini route offers only the levels its implementation resolves', () => {
  // pi-ai's Gemini implementation throws unless the level it resolves lands on
  // one of five names, so a fresh map for such a route holds exactly those and
  // no `off`, whose value the implementation never reads as a level.
  assert.deepEqual(
    protocolReasoningLevels('google-generative-ai', THINKING_LEVELS),
    ['minimal', 'low', 'medium', 'high', 'xhigh'],
  )
  assert.deepEqual(
    createDefaultReasoningEfforts('google-generative-ai', THINKING_LEVELS),
    {
      minimal: 'minimal',
      low: 'low',
      medium: 'medium',
      high: 'high',
      xhigh: 'xhigh',
    },
  )
  // Every other protocol keeps the schema's full set, including an unset one.
  for (const api of [undefined, 'openai-completions', 'anthropic-messages'])
    assert.deepEqual(
      protocolReasoningLevels(api, THINKING_LEVELS),
      THINKING_LEVELS,
    )
})

test('refuses reasoning a Gemini route cannot send and accepts what it can', () => {
  // The validator collects into a caller-owned array rather than returning
  // one, matching the rest of this module.
  const geminiErrors = (reasoningEfforts) => {
    const errors = []
    validateProtocolReasoningEfforts(
      reasoningEfforts,
      'efforts',
      errors,
      'google-generative-ai',
    )
    return errors
  }
  assert.deepEqual(
    validateProfile({
      api: 'google-generative-ai',
      models: [
        {
          id: 'gemini-3-pro',
          reasoningEfforts: { low: 'low', high: 'high', xhigh: 'xhigh' },
        },
      ],
    }),
    [],
  )
  assert.deepEqual(geminiErrors({ xhigh: 'xhigh' }), [])
  // A level outside the five names would fail at request time, not at save.
  assert.deepEqual(geminiErrors({ max: 'max' }), [
    'Gemini accepts only minimal, low, medium, high, and xhigh reasoning levels; max is not one of them.',
  ])
  assert.deepEqual(geminiErrors({ off: 'off' }), [
    'Gemini accepts only minimal, low, medium, high, and xhigh reasoning levels; off is not one of them.',
  ])
  // An alias resolving to one of the names is legal: the implementation
  // compares the resolved string, not the configured spelling.
  assert.deepEqual(geminiErrors({ high: 'HIGH' }), [])
  assert.deepEqual(geminiErrors({ high: 'very-high' }), [
    'Gemini resolves high through its thinking level map, so the wire value must be minimal, low, medium, high, or xhigh.',
  ])
  // The route-level check refuses the same configuration on the route itself,
  // because a model entry's efforts are judged by the route's protocol too.
  assert.deepEqual(
    validateProfile({
      api: 'google-generative-ai',
      models: [{ id: 'gemini-3-pro', reasoningEfforts: { max: 'max' } }],
    }).length,
    1,
  )
  // Another protocol is untouched by any of it.
  const other = []
  validateProtocolReasoningEfforts(
    { xhigh: 'xhigh' },
    'efforts',
    other,
    'openai-completions',
  )
  assert.deepEqual(other, [])
})

test('validates the official model toolUpdate mode', () => {
  assert.deepEqual(TOOL_UPDATES, ['in-history', 'addition-only'])
  assert.deepEqual(validateOfficialProfile({ models: [{ id: 'm' }] }), [])
  for (const toolUpdate of TOOL_UPDATES) {
    assert.deepEqual(
      validateOfficialProfile({ models: [{ id: 'm', toolUpdate }] }),
      [],
    )
  }
  const rejected = validateOfficialProfile({
    models: [{ id: 'm', toolUpdate: 'never' }],
  })
  assert.equal(rejected.length, 1)
  assert.match(rejected[0], /is invalid/)
})

test('validates both retry policy shapes with upstream optionality', () => {
  // `backoff` and each of its fields are optional upstream.
  assert.deepEqual(validateRetryPolicy({ mode: 'normal' }), [])
  assert.deepEqual(validateRetryPolicy({ mode: 'always' }), [])
  assert.deepEqual(validateRetryPolicy({ mode: 'normal', backoff: {} }), [])
  assert.deepEqual(
    validateRetryPolicy({
      mode: 'always',
      backoff: { initialDelayMs: 500, maxDelayMs: 10000, jitterRatio: 0.1 },
    }),
    [],
  )
  // `always` carries no bounded-only fields; a stray one is ignored, not fatal.
  assert.deepEqual(
    validateRetryPolicy({
      mode: 'always',
      maxRetries: 3,
      retryableCodes: ['SERVER'],
    }),
    [],
  )
  assert.deepEqual(
    validateRetryPolicy({
      mode: 'normal',
      maxRetries: 2,
      retryableCodes: ['SERVER'],
    }),
    [],
  )
  // A malformed backoff, a missing/unknown mode, and an empty code list stay invalid.
  assert.match(
    validateRetryPolicy({ mode: 'normal', backoff: 'x' }).join(' '),
    /Retry policy is invalid/,
  )
  assert.match(
    validateRetryPolicy({ mode: 'normal', backoff: { jitterRatio: 2 } }).join(
      ' ',
    ),
    /Jitter ratio is invalid/,
  )
  assert.match(validateRetryPolicy({}).join(' '), /Retry policy is invalid/)
  assert.match(
    validateRetryPolicy({ mode: 'sometimes' }).join(' '),
    /Retry policy is invalid/,
  )
  assert.match(
    validateRetryPolicy({ mode: 'normal', retryableCodes: [] }).join(' '),
    /Retryable codes/,
  )
})

test('projects discovered models onto the pi-ai shape and adopts disclosed modalities', () => {
  // Only modalities the plugin can store survive the wire.
  assert.deepEqual(
    disclosedModalities({ inputModalities: ['image', 'text'] }),
    ['image', 'text'],
  )
  assert.deepEqual(
    disclosedModalities({ inputModalities: ['image', 'audio'] }),
    ['image'],
  )
  assert.deepEqual(disclosedModalities({}), [])
  assert.deepEqual(disclosedModalities({ inputModalities: 'text' }), [])

  assert.deepEqual(
    discoveredModelProfile({
      id: 'gpt-x',
      name: 'GPT X',
      description: 'official-catalog only',
      contextWindow: 128000,
      maxTokens: 8192,
      inputModalities: ['text', 'image'],
    }),
    {
      id: 'gpt-x',
      name: 'GPT X',
      contextWindow: 128000,
      maxTokens: 8192,
      input: ['text', 'image'],
    },
  )
  // A candidate carrying only an id yields no empty fields.
  assert.deepEqual(discoveredModelProfile({ id: 'bare' }), { id: 'bare' })
  assert.deepEqual(
    discoveredModelProfile({ id: 'unknown-modalities', inputModalities: [] }),
    { id: 'unknown-modalities' },
  )
})

test('names the official listing relationship from the user layer', () => {
  const builtIn = [{ id: 'deepseek-flash' }, { id: 'deepseek-v4-pro' }]
  // No user override at all: the schema default resolves and the adapter
  // follows the service listing.
  assert.equal(listingFollow(undefined, builtIn), 'following')
  assert.equal(listingFollow({}, builtIn), 'following')
  // A list equal to the built-in catalog counts as uncustomized upstream, so
  // the page must not claim the listing stopped.
  assert.equal(
    listingFollow(
      { models: [{ id: 'deepseek-flash' }, { id: 'deepseek-v4-pro' }] },
      builtIn,
    ),
    'following',
  )
  // Any difference replaces the catalog and stops listing requests.
  assert.equal(
    listingFollow({ models: [{ id: 'deepseek-flash' }] }, builtIn),
    'customized',
  )
  assert.equal(listingFollow({ models: [] }, builtIn), 'customized')
  // A schema that declares no default cannot be compared, so a stored list is
  // customized by construction.
  assert.equal(listingFollow({ models: builtIn }, undefined), 'customized')
})

test('classifies the official origin the adapter would query', () => {
  assert.equal(onOfficialOrigin(undefined), true)
  assert.equal(onOfficialOrigin(''), true)
  assert.equal(onOfficialOrigin('   '), true)
  assert.equal(onOfficialOrigin('https://api.deepseek.com'), true)
  assert.equal(onOfficialOrigin('https://api.deepseek.com/anthropic'), true)
  assert.equal(onOfficialOrigin('https://gateway.example.com/anthropic'), false)
  // An unparseable value is not the official origin, and must not throw.
  assert.equal(onOfficialOrigin('not a url'), false)
})

test('endpoint condition short-circuits the catalog comparison', () => {
  const builtIn = [{ id: 'deepseek-flash' }]
  const customized = { user: { models: [{ id: 'other' }] } }
  assert.equal(
    listingStateFor(customized, 'https://gateway.example.com', builtIn),
    'not-applicable',
  )
  assert.equal(listingStateFor(customized, undefined, builtIn), 'customized')
  assert.equal(listingStateFor({ user: {} }, undefined, builtIn), 'following')
})

test('restoring the default removes only the user models key', () => {
  assert.deepEqual(restoreDefaultOps([]), [{ op: 'unset', path: ['models'] }])
  assert.deepEqual(restoreDefaultOps(['providers', 'deepseek']), [
    { op: 'unset', path: ['providers', 'deepseek', 'models'] },
  ])
})

test('validates the pi-ai image-count pair against each other', () => {
  const base = { api: 'openai-completions', models: [] }
  assert.deepEqual(
    validateProfile({
      ...base,
      maxRequestImages: 50,
      imageOffloadCountQuantum: 10,
    }),
    [],
  )
  // The quantum may equal the cap but never exceed it, matching the adapter's
  // own bound rather than a stricter one of the page's invention.
  assert.deepEqual(
    validateProfile({
      ...base,
      maxRequestImages: 10,
      imageOffloadCountQuantum: 10,
    }),
    [],
  )
  assert.equal(
    validateProfile({
      ...base,
      maxRequestImages: 10,
      imageOffloadCountQuantum: 11,
    }).length,
    1,
  )
  // Each is independently a positive integer.
  assert.equal(validateProfile({ ...base, maxRequestImages: 0 }).length, 1)
  assert.equal(
    validateProfile({ ...base, imageOffloadCountQuantum: 0 }).length,
    1,
  )
})

test('accepts the official listing timing fields, including a zero refresh', () => {
  assert.deepEqual(
    validateOfficialProfile({ modelsTimeoutMs: 5000, modelsMaxAgeMs: 600000 }),
    [],
  )
  // Zero is meaningful here: refresh on access, no automatic refresh.
  assert.deepEqual(validateOfficialProfile({ modelsMaxAgeMs: 0 }), [])
  assert.equal(validateOfficialProfile({ modelsMaxAgeMs: -1 }).length, 1)
  assert.equal(validateOfficialProfile({ modelsTimeoutMs: 0 }).length, 1)
})

test('validates requestImageBudgetCount, requestImageMaxDimension, and image byte budget cross-check', () => {
  const base = { api: 'openai-completions', models: [] }
  assert.deepEqual(
    validateProfile({
      ...base,
      maxRequestImageBytes: 20,
      requestImageBudgetCount: 5,
      requestImageMaxDimension: 2048,
    }),
    [],
  )
  // When maxRequestImageBytes is omitted, requestImageBudgetCount has no byte cap to violate.
  assert.deepEqual(
    validateProfile({ ...base, requestImageBudgetCount: 100 }),
    [],
  )
  // Floor division: 19 / 4 = 4 allowed, 5 rejected.
  assert.deepEqual(
    validateProfile({
      ...base,
      maxRequestImageBytes: 19,
      requestImageBudgetCount: 4,
    }),
    [],
  )
  assert.deepEqual(
    validateProfile({
      ...base,
      maxRequestImageBytes: 19,
      requestImageBudgetCount: 5,
    }),
    ['Max request image bytes must allow at least 4 bytes per budgeted image.'],
  )
  // Both fields require positive integers.
  assert.equal(
    validateProfile({ ...base, requestImageBudgetCount: 0 }).length,
    1,
  )
  assert.equal(
    validateProfile({ ...base, requestImageBudgetCount: 1.5 }).length,
    1,
  )
  assert.equal(
    validateProfile({ ...base, requestImageMaxDimension: 0 }).length,
    1,
  )
  assert.equal(
    validateProfile({ ...base, requestImageMaxDimension: 1024.5 }).length,
    1,
  )
})

test('validates official file upload retry fields and imageTargetBytes', () => {
  assert.ok(OFFICIAL_FIELDS.includes('fileUploadConcurrency'))
  assert.ok(OFFICIAL_FIELDS.includes('fileUploadMaxRetries'))
  assert.ok(OFFICIAL_FIELDS.includes('fileUploadRetryDelayMs'))

  assert.deepEqual(
    validateOfficialProfile({
      fileUploadConcurrency: 1,
      fileUploadMaxRetries: 0,
      fileUploadRetryDelayMs: 1,
      models: [
        {
          id: 'vision',
          inputModalities: ['text', 'image'],
          imageTargetBytes: 1,
        },
        {
          id: 'vision-max',
          inputModalities: ['image'],
          imageTargetBytes: MAX_IMAGE_BYTES,
        },
      ],
    }),
    [],
  )
  assert.deepEqual(
    validateOfficialProfile({
      fileUploadConcurrency: 3,
      fileUploadMaxRetries: 2,
      fileUploadRetryDelayMs: 500,
    }),
    [],
  )

  assert.match(
    validateOfficialProfile({ fileUploadConcurrency: 0 }).join(' '),
    /File upload concurrency is invalid/,
  )
  assert.match(
    validateOfficialProfile({ fileUploadConcurrency: 4 }).join(' '),
    /File upload concurrency is invalid/,
  )
  assert.match(
    validateOfficialProfile({ fileUploadMaxRetries: -1 }).join(' '),
    /File upload max retries is invalid/,
  )
  assert.match(
    validateOfficialProfile({ fileUploadMaxRetries: 3 }).join(' '),
    /File upload max retries is invalid/,
  )
  assert.match(
    validateOfficialProfile({ fileUploadRetryDelayMs: 0 }).join(' '),
    /File upload retry delay \(ms\) is invalid/,
  )

  // imageTargetBytes bounds (1..32 MiB) and text-only model rejection.
  assert.match(
    validateOfficialProfile({
      models: [{ id: 'text-only', imageTargetBytes: 1024 }],
    }).join(' '),
    /Text-only models cannot declare image parameters/,
  )
  assert.match(
    validateOfficialProfile({
      models: [
        {
          id: 'text-declared',
          inputModalities: ['text'],
          imageTargetBytes: 1024,
        },
      ],
    }).join(' '),
    /Text-only models cannot declare image parameters/,
  )
  assert.match(
    validateOfficialProfile({
      models: [
        {
          id: 'vision-zero',
          inputModalities: ['text', 'image'],
          imageTargetBytes: 0,
        },
      ],
    }).join(' '),
    /Image target bytes is invalid/,
  )
  assert.match(
    validateOfficialProfile({
      models: [
        {
          id: 'vision-over',
          inputModalities: ['text', 'image'],
          imageTargetBytes: MAX_IMAGE_BYTES + 1,
        },
      ],
    }).join(' '),
    /Image target bytes is invalid/,
  )
})

test('validates and filters new 0.4.0-rc.1 compat fields and anthropic mid-convo dependency', () => {
  // google-generative-ai offers supportsStrictMode, thinkingConfig and requiresToolCallId
  assert.deepEqual(
    validateProfile({
      api: 'google-generative-ai',
      compat: { supportsStrictMode: true },
    }),
    [],
  )
  const geminiStripped = stripModelCompat(
    {
      api: 'google-generative-ai',
      compat: { supportsStrictMode: false, supportsStore: true },
      models: [
        {
          id: 'gemini-2.5-pro',
          compat: { supportsStrictMode: true, thinkingFormat: 'openai' },
        },
      ],
    },
    'google-generative-ai',
  )
  assert.deepEqual(geminiStripped.compat, { supportsStrictMode: false })
  assert.deepEqual(geminiStripped.models[0].compat, {
    supportsStrictMode: true,
  })

  // promptCacheKeyMode enum on completions and responses
  for (const mode of ['auto', 'enabled', 'disabled']) {
    assert.deepEqual(
      validateProfile({
        api: 'openai-completions',
        compat: { promptCacheKeyMode: mode },
      }),
      [],
    )
    assert.deepEqual(
      validateProfile({
        api: 'openai-responses',
        compat: { promptCacheKeyMode: mode },
      }),
      [],
    )
  }
  assert.match(
    validateProfile({
      api: 'openai-responses',
      compat: { promptCacheKeyMode: 'always' },
    }).join(' '),
    /is invalid/,
  )

  // anthropic-messages mid-conversation tool changes vs system messages cross-check
  assert.deepEqual(
    validateProfile({
      api: 'anthropic-messages',
      compat: {
        supportsMidConvoToolChanges: true,
        supportsMidConvoSystemMessages: false,
      },
    }),
    [
      'Mid-conversation tool changes require mid-conversation system message support.',
    ],
  )
  assert.deepEqual(
    validateProfile({
      api: 'anthropic-messages',
      compat: { supportsMidConvoToolChanges: true },
    }),
    [],
  )
  assert.deepEqual(
    validateProfile({
      api: 'anthropic-messages',
      compat: {
        supportsMidConvoToolChanges: true,
        supportsMidConvoSystemMessages: true,
      },
    }),
    [],
  )
  assert.deepEqual(
    validateProfile({
      api: 'anthropic-messages',
      models: [
        {
          id: 'claude',
          compat: {
            supportsMidConvoToolChanges: true,
            supportsMidConvoSystemMessages: false,
          },
        },
      ],
    }),
    [
      'Mid-conversation tool changes require mid-conversation system message support.',
    ],
  )
})

test('planSave orders writes using dynamic profileFieldChoices when a schema is supplied', () => {
  const nodes = {
    type: 'object',
    dict: {
      providers: {
        type: 'dict',
        inner: {
          type: 'object',
          dict: {
            requestImageMaxDimension: { type: 'number' },
            baseURL: { type: 'string' },
            apiKeyEnv: { type: 'string' },
          },
        },
      },
    },
  }
  const schema = {
    rehydrate: (value) => value,
    nodeAtPath(root, path) {
      let node = root
      for (const key of path) {
        if (node === undefined) return undefined
        if (node.type === 'object') node = node.dict?.[key]
        else if (node.type === 'dict' || node.type === 'array')
          node = node.inner
        else return undefined
      }
      return node
    },
  }
  const view = {
    ns: SETTINGS_NS,
    revision: 1,
    schema: nodes,
    value: {},
    user: {},
  }
  const chosen = profileFieldChoices(schema, view)
  assert.deepEqual(chosen, ['requestImageMaxDimension', 'baseURL', 'apiKeyEnv'])
  const plan = planSave({
    row: rowFor('cpa'),
    draft: { baseURL: 'https://x.example/v1', requestImageMaxDimension: 2048 },
    baseline: { profile: {}, explicit: {} },
    explicit: { baseURL: true, requestImageMaxDimension: true },
    keyValue: '',
    keyRef: 'CPA_API_KEY',
    chosen,
  })
  assert.deepEqual(
    plan.ops.map((op) => op.path.at(-1)),
    ['requestImageMaxDimension', 'baseURL'],
  )
})

test('validateAccountProfile accepts the 22 shared DeepSeek fields and modelOverrides', () => {
  const shared = {
    baseURL: 'https://api.deepseek.com',
    thinking: 'enabled',
    reasoningEffort: 'high',
    maxTokens: 256000,
    defaultContextWindow: 1000000,
    streamIdleTimeoutMs: 300000,
    maxRequestFilesBytes: 134217728,
    maxInlineRequestImageBytes: 20971520,
    maxImagesPerRequest: 600,
    imageOffloadByteQuantum: 67108864,
    inlineImageOffloadByteQuantum: 10485760,
    imageOffloadCountQuantum: 20,
    fileUploadConcurrency: 3,
    fileUploadMaxRetries: 2,
    fileUploadRetryDelayMs: 500,
    filesApiTimeoutMs: 60000,
    fileExpiresAfterSeconds: 604800,
    fileRefreshMarginSeconds: 3600,
    fileQuotaCleanupBatch: 100,
    retryPolicy: { mode: 'normal', maxRetries: 2, retryableCodes: ['SERVER'] },
    modelsTimeoutMs: 5000,
    modelsMaxAgeMs: 600000,
  }
  assert.equal(ACCOUNT_FIELDS.length, 23)
  assert.equal(Object.keys(shared).length, 22)
  assert.equal(ACCOUNT_FIELDS.includes('models'), false)
  assert.equal(ACCOUNT_FIELDS.includes('apiKeyEnv'), false)
  assert.deepEqual(
    [...ACCOUNT_FIELDS].filter((field) => field !== 'modelOverrides').sort(),
    Object.keys(shared).sort(),
  )
  assert.deepEqual(validateAccountProfile(shared), [])
  assert.deepEqual(
    validateAccountProfile({ ...shared, modelOverrides: {} }),
    [],
  )
  assert.deepEqual(
    validateAccountProfile({
      ...shared,
      modelOverrides: {
        'deepseek-chat': { contextWindow: 128000, inputModalities: [] },
        'deepseek-reasoner': {
          inputModalities: ['text', 'image'],
          imagePixelBudget: 'low',
        },
      },
    }),
    [],
  )
  assert.match(
    validateAccountProfile({ ...shared, fileUploadConcurrency: 4 }).join(' '),
    /File upload concurrency is invalid/,
  )
})

test('validateAccountProfile explicitly rejects models, apiKeyEnv, empty keys and override id/input', () => {
  assert.match(
    validateAccountProfile({ models: [] }).join(' '),
    /account listing/,
  )
  assert.match(
    validateAccountProfile({ apiKeyEnv: 'DEEPSEEK_API_KEY' }).join(' '),
    /apiKeyEnv is not configurable/,
  )
  const emptyKey = validateAccountProfile({ modelOverrides: { '  ': {} } })
  assert.ok(emptyKey.some((message) => /non-empty model IDs/.test(message)))
  const forbidden = validateAccountProfile({
    modelOverrides: {
      'deepseek-chat': { id: 'deepseek-chat', input: ['text'] },
    },
  })
  assert.ok(forbidden.some((message) => /cannot set id/.test(message)))
  assert.ok(forbidden.some((message) => /cannot set input/.test(message)))
  assert.match(
    validateAccountProfile({ modelOverrides: [] }).join(' '),
    /must be an object/,
  )
})

test('validates the Google thinkingConfig and requiresToolCallId compat fields', () => {
  for (const thinkingConfig of ['level', 'budget']) {
    assert.deepEqual(
      validateProfile({
        api: 'google-generative-ai',
        compat: { thinkingConfig },
      }),
      [],
    )
  }
  assert.deepEqual(
    validateProfile({
      api: 'google-generative-ai',
      compat: { requiresToolCallId: true },
    }),
    [],
  )
  assert.deepEqual(
    validateProfile({
      api: 'google-generative-ai',
      compat: { requiresToolCallId: false },
    }),
    [],
  )
  assert.match(
    validateProfile({
      api: 'google-generative-ai',
      compat: { thinkingConfig: 'tokens' },
    }).join(' '),
    /thinkingConfig is invalid/,
  )
  assert.match(
    validateProfile({
      api: 'google-generative-ai',
      compat: { requiresToolCallId: 'yes' },
    }).join(' '),
    /requiresToolCallId is invalid/,
  )
})
