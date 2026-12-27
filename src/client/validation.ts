import type { SettingsSchemaService } from '@deepseek-ai/dsh-client-ui-settings/client'
import { protocolChoices, reasoningLevelChoices } from './choices.ts'
import { compatFields } from './compat.ts'
import {
  BUDGET_LEVELS,
  CACHE_RETENTIONS,
  GEMINI_PROTOCOL,
  GEMINI_REASONING_LEVELS,
  MAX_IMAGE_BYTES,
  MAX_TIMER_DELAY_MS,
  MODALITIES,
  OFFICIAL_REASONING,
  OFFICIAL_THINKING,
  TOOL_UPDATES,
  TRANSPORTS,
} from './constants.ts'
import { translateEnglish, type Translator } from './locales/index.ts'
import type {
  BudgetLevel,
  CacheRetention,
  Modality,
  SettingsNamespaceView,
  ToolUpdate,
  Transport,
} from './types.ts'
import { isObject, owns } from './utils.ts'

const CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/

/**
 * Options shared by the profile validators.
 *
 * `schema` + `view` let `validateProfile` / `validateModel` judge protocol and
 * reasoning-level choices against the namespace's runtime schema (the single
 * source of truth — no compiled-in fallback list). The official and account
 * validators use fixed protocol vocabularies of their own; they accept the same
 * options for a uniform call shape. `t` selects the message language; without
 * it the English dictionary is used.
 */
export interface ValidationOptions {
  schema?: SettingsSchemaService
  view?: SettingsNamespaceView
  t?: Translator
}

export interface ModelValidationOptions extends ValidationOptions {
  /** Whether the entry must carry a non-empty `id`. Defaults to true. */
  requireId?: boolean
  /** Wire protocol whose compat and reasoning rules apply. */
  api?: string
}

function numberError(
  value: unknown,
  key: string,
  errors: string[],
  min: number,
  max: number,
  integer: boolean,
  t: Translator,
): void {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (integer && !Number.isInteger(value))
  )
    errors.push(t('validation.number', { field: t(key) }))
}

function validateApiKeyEnv(
  profile: Record<string, unknown>,
  errors: string[],
  t: Translator,
): void {
  if (
    owns(profile, 'apiKeyEnv') &&
    !CREDENTIAL_REF_PATTERN.test(String(profile.apiKeyEnv))
  )
    errors.push(t('validation.credentialRef'))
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
export function validateCompat(
  value: unknown,
  path: string,
  errors: string[],
  api?: string,
  t: Translator = translateEnglish,
): void {
  if (!isObject(value)) {
    errors.push(t('validation.object', { field: path }))
    return
  }
  const fields = compatFields(api)
  for (const field of fields) {
    if (!owns(value, field.key)) continue
    const entry = value[field.key]
    const label = `${path}.${field.key}`
    if (field.kind === 'boolean') {
      if (typeof entry !== 'boolean')
        errors.push(t('validation.invalid', { field: label }))
    } else if (field.kind === 'enum') {
      if (!(field.choices ?? []).includes(String(entry)))
        errors.push(t('validation.invalid', { field: label }))
    } else if (field.kind === 'integer') {
      numberError(
        entry,
        label,
        errors,
        -Number.MAX_SAFE_INTEGER,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
    } else if (!isObject(entry)) {
      errors.push(t('validation.object', { field: label }))
    }
  }
  const allowedKeys = new Set(fields.map((field) => field.key))
  if (
    allowedKeys.has('supportsMidConvoToolChanges') &&
    allowedKeys.has('supportsMidConvoSystemMessages') &&
    value.supportsMidConvoToolChanges === true &&
    value.supportsMidConvoSystemMessages === false
  ) {
    errors.push(t('validation.midConvoToolsRequireSystemMessages'))
  }
  // A key the route's protocol does not offer is dropped by the save path's
  // filter (`filterCompatForProtocol`), which owns that rule. Rejecting it here
  // as well would validate an object the write never sees — the divergence this
  // module was split out to remove.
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
export function validateReasoningEfforts(
  value: unknown,
  path: string,
  errors: string[],
  levels?: readonly string[],
  t: Translator = translateEnglish,
): void {
  if (value === false) return
  if (!isObject(value) || Object.keys(value).length === 0) {
    errors.push(t('validation.efforts'))
    return
  }
  for (const [level, wire] of Object.entries(value)) {
    if (levels !== undefined && !levels.includes(level))
      errors.push(t('validation.invalid', { field: `${path}.${level}` }))
    if (level === 'off') {
      if (wire !== null && typeof wire !== 'string')
        errors.push(t('validation.invalid', { field: `${path}.off` }))
    } else if (typeof wire !== 'string' || wire.trim().length === 0)
      errors.push(t('validation.invalid', { field: `${path}.${level}` }))
  }
  // A map holding only `off` declares no thinking level at all: the adapter
  // reads it as "reasoning is on, but nothing it can send", and refuses it.
  if (!Object.keys(value).some((level) => level !== 'off'))
    errors.push(t('validation.effortsNeedsLevel'))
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
export function validateProtocolReasoningEfforts(
  value: unknown,
  path: string,
  errors: string[],
  api: string | undefined,
  t: Translator = translateEnglish,
): void {
  if (api !== GEMINI_PROTOCOL || value === false || !isObject(value)) return
  const levels = GEMINI_REASONING_LEVELS as string[]
  for (const [level, wire] of Object.entries(value)) {
    // An unrecognized level is one mistake, so it is reported once: the
    // value check below would only restate it in this protocol's vocabulary.
    if (!levels.includes(level)) {
      errors.push(t('validation.geminiLevel', { level }))
      continue
    }
    // The implementation resolves the level through the model's
    // thinkingLevelMap and compares the lowercase result against its four
    // names, so a value landing on one of them is legal: an alias spelled
    // HIGH names the same level, not a different one.
    if (typeof wire !== 'string' || !levels.includes(wire.toLowerCase()))
      errors.push(t('validation.geminiValue', { level }))
  }
}

/**
 * Validate one pi-ai model entry.
 * @param model - the drafted model entry.
 * @param path - field label used in the messages.
 * @param options - id requirement, route protocol, schema-derived levels, translator.
 * @returns the localized failures; empty when valid.
 */
export function validateModel(
  model: unknown,
  path: string,
  options: ModelValidationOptions = {},
): string[] {
  const t = options.t ?? translateEnglish
  const errors: string[] = []
  if (!isObject(model)) return [t('validation.object', { field: path })]
  const requireId = options.requireId ?? true
  if (
    requireId &&
    (typeof model.id !== 'string' || model.id.trim().length === 0)
  )
    errors.push(t('validation.modelId', { index: path }))
  for (const field of ['contextWindow', 'maxTokens'])
    if (owns(model, field))
      numberError(
        model[field],
        `field.${field}`,
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
  if (
    owns(model, 'input') &&
    (!Array.isArray(model.input) ||
      model.input.some((item) => !MODALITIES.includes(item as Modality)))
  )
    errors.push(t('validation.modalities'))
  if (owns(model, 'reasoningEfforts')) {
    const choices =
      options.schema !== undefined && options.view !== undefined
        ? reasoningLevelChoices(options.schema, options.view)
        : []
    const levels = choices.length > 0 ? choices : undefined
    validateReasoningEfforts(
      model.reasoningEfforts,
      `${path}.reasoningEfforts`,
      errors,
      levels,
      t,
    )
    validateProtocolReasoningEfforts(
      model.reasoningEfforts,
      `${path}.reasoningEfforts`,
      errors,
      options.api,
      t,
    )
  }
  if (owns(model, 'compat'))
    validateCompat(model.compat, `${path}.compat`, errors, options.api, t)
  return errors
}

export function validateRetryPolicy(
  value: unknown,
  t: Translator = translateEnglish,
): string[] {
  const errors: string[] = []
  if (!isObject(value) || (value.mode !== 'normal' && value.mode !== 'always'))
    return [t('validation.retry')]
  // `backoff` is optional upstream; a present one must be an object.
  if (value.backoff !== undefined && !isObject(value.backoff))
    return [t('validation.retry')]
  const backoff = isObject(value.backoff) ? value.backoff : {}
  for (const [field, min, max] of [
    ['initialDelayMs', Number.MIN_VALUE, MAX_TIMER_DELAY_MS],
    ['maxDelayMs', Number.MIN_VALUE, MAX_TIMER_DELAY_MS],
    ['jitterRatio', 0, 1],
  ] as Array<[string, number, number]>) {
    if (owns(backoff, field))
      numberError(backoff[field], `field.${field}`, errors, min, max, false, t)
  }
  if (
    owns(backoff, 'initialDelayMs') &&
    owns(backoff, 'maxDelayMs') &&
    Number(backoff.initialDelayMs) > Number(backoff.maxDelayMs)
  )
    errors.push(t('validation.backoffOrder'))
  if (value.mode === 'normal') {
    if (owns(value, 'maxRetries'))
      numberError(
        value.maxRetries,
        'field.maxRetries',
        errors,
        0,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
    if (
      owns(value, 'retryableCodes') &&
      (!Array.isArray(value.retryableCodes) ||
        value.retryableCodes.length === 0 ||
        value.retryableCodes.some(
          (code) => typeof code !== 'string' || code.trim().length === 0,
        ) ||
        new Set(value.retryableCodes).size !== value.retryableCodes.length)
    )
      errors.push(t('validation.retryCodes'))
  }
  return errors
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
export function validateProfile(
  profile: unknown,
  options: ValidationOptions = {},
): string[] {
  const t = options.t ?? translateEnglish
  const errors: string[] = []
  if (!isObject(profile))
    return [t('validation.object', { field: t('provider.label') })]
  /** The drafted protocol: `compat` is judged against the route that will run it. */
  const api = typeof profile.api === 'string' ? profile.api : undefined
  // Empty derivations mean the schema is not available yet (or declares no
  // such node), not "no choice is legal": skip the membership checks and let
  // the Host schema judge the write.
  const protocolList =
    options.schema !== undefined && options.view !== undefined
      ? protocolChoices(options.schema, options.view)
      : []
  const protocols = protocolList.length > 0 ? protocolList : undefined
  const levelList =
    options.schema !== undefined && options.view !== undefined
      ? reasoningLevelChoices(options.schema, options.view)
      : []
  const levels = levelList.length > 0 ? levelList : undefined
  validateApiKeyEnv(profile, errors, t)
  for (const field of ['displayName', 'baseURL'])
    if (
      owns(profile, field) &&
      (typeof profile[field] !== 'string' ||
        (profile[field] as string).trim().length === 0)
    )
      errors.push(t('validation.invalid', { field: t(`field.${field}`) }))
  if (
    owns(profile, 'api') &&
    (typeof profile.api !== 'string' ||
      profile.api.trim().length === 0 ||
      (protocols !== undefined && !protocols.includes(profile.api)))
  )
    errors.push(t('validation.protocol'))
  for (const field of ['defaultContextWindow', 'defaultMaxTokens'])
    if (owns(profile, field))
      numberError(
        profile[field],
        `field.${field}`,
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
  if (
    owns(profile, 'defaultInput') &&
    (!Array.isArray(profile.defaultInput) ||
      profile.defaultInput.length === 0 ||
      profile.defaultInput.some(
        (item) => !MODALITIES.includes(item as Modality),
      ))
  )
    errors.push(t('validation.modalitiesRequired'))
  if (
    owns(profile, 'headers') &&
    (!isObject(profile.headers) ||
      Object.entries(profile.headers).some(
        ([key, value]) => key.trim().length === 0 || typeof value !== 'string',
      ))
  )
    errors.push(t('validation.headers'))
  if (owns(profile, 'reasoning')) {
    if (
      typeof profile.reasoning !== 'string' ||
      profile.reasoning.trim().length === 0 ||
      (levels !== undefined && !levels.includes(profile.reasoning))
    )
      errors.push(t('validation.reasoning'))
  }
  if (owns(profile, 'thinkingBudgets')) {
    if (!isObject(profile.thinkingBudgets)) errors.push(t('validation.budgets'))
    else
      for (const [level, value] of Object.entries(profile.thinkingBudgets)) {
        if (!BUDGET_LEVELS.includes(level as BudgetLevel))
          errors.push(t('validation.budgetLevel', { level }))
        else
          numberError(
            value,
            `field.${level}`,
            errors,
            0,
            Number.MAX_SAFE_INTEGER,
            true,
            t,
          )
      }
  }
  if (
    owns(profile, 'cacheRetention') &&
    !CACHE_RETENTIONS.includes(profile.cacheRetention as CacheRetention)
  )
    errors.push(t('validation.cacheRetention'))
  if (
    owns(profile, 'transport') &&
    !TRANSPORTS.includes(profile.transport as Transport)
  )
    errors.push(t('validation.transport'))
  for (const field of ['timeoutMs', 'websocketConnectTimeoutMs'])
    if (owns(profile, field))
      numberError(
        profile[field],
        `field.${field}`,
        errors,
        0,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
  if (owns(profile, 'streamIdleTimeoutMs'))
    numberError(
      profile.streamIdleTimeoutMs,
      'field.streamIdleTimeoutMs',
      errors,
      Number.MIN_VALUE,
      MAX_TIMER_DELAY_MS,
      false,
      t,
    )
  for (const field of [
    'maxRequestImageBytes',
    'maxRequestImages',
    'imageOffloadCountQuantum',
    'requestImageBudgetCount',
    'requestImagePixelBudget',
    'requestImageMaxDimension',
    'requestImageMaxBytes',
  ])
    if (owns(profile, field))
      numberError(
        profile[field],
        `field.${field}`,
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
  if (
    owns(profile, 'maxRequestImageBytes') &&
    owns(profile, 'requestImageBudgetCount') &&
    typeof profile.maxRequestImageBytes === 'number' &&
    typeof profile.requestImageBudgetCount === 'number' &&
    Number.isSafeInteger(profile.maxRequestImageBytes) &&
    Number.isSafeInteger(profile.requestImageBudgetCount) &&
    profile.maxRequestImageBytes >= 1 &&
    profile.requestImageBudgetCount >= 1 &&
    profile.requestImageBudgetCount >
      Math.floor(profile.maxRequestImageBytes / 4)
  )
    errors.push(t('validation.imageBudgetExceedsBytes'))
  // The offload step is bounded by the count it removes from, so the adapter
  // refuses a quantum larger than the request's own image cap.
  if (
    owns(profile, 'imageOffloadCountQuantum') &&
    owns(profile, 'maxRequestImages') &&
    typeof profile.imageOffloadCountQuantum === 'number' &&
    typeof profile.maxRequestImages === 'number' &&
    profile.imageOffloadCountQuantum > profile.maxRequestImages
  )
    errors.push(
      t('validation.quantumExceedsMax', {
        field: t('field.imageOffloadCountQuantum'),
        max: t('field.maxRequestImages'),
      }),
    )
  if (owns(profile, 'compat'))
    validateCompat(profile.compat, t('field.compat'), errors, api, t)
  if (owns(profile, 'retryPolicy'))
    errors.push(...validateRetryPolicy(profile.retryPolicy, t))
  if (owns(profile, 'models')) {
    if (!Array.isArray(profile.models)) errors.push(t('validation.models'))
    else {
      const ids = new Set<string>()
      profile.models.forEach((entry, index) => {
        errors.push(
          ...validateModel(entry, t('modelIndex', { index: index + 1 }), {
            requireId: true,
            api,
            schema: options.schema,
            view: options.view,
            t,
          }),
        )
        if (isObject(entry) && typeof entry.id === 'string') {
          if (ids.has(entry.id))
            errors.push(t('validation.duplicateModel', { id: entry.id }))
          ids.add(entry.id)
        }
      })
    }
  }
  if (owns(profile, 'modelOverrides')) {
    if (!isObject(profile.modelOverrides))
      errors.push(t('validation.overrides'))
    else
      for (const [id, entry] of Object.entries(profile.modelOverrides))
        errors.push(
          ...validateModel(entry, t('overrideId', { id }), {
            requireId: false,
            api,
            schema: options.schema,
            view: options.view,
            t,
          }),
        )
  }
  if (owns(profile, 'models') && owns(profile, 'modelOverrides'))
    errors.push(t('validation.catalogConflict'))
  return errors
}

/**
 * Validate the DeepSeek Messages protocol fields shared by the official
 * (`llm-deepseek`) and account (`llm-deepseek-account`) sections: the 20
 * protocol fields, the two listing-timing fields, and the retry policy.
 */
function validateDeepSeekProtocolFields(
  profile: Record<string, unknown>,
  errors: string[],
  t: Translator,
): void {
  if (
    owns(profile, 'baseURL') &&
    (typeof profile.baseURL !== 'string' || profile.baseURL.trim().length === 0)
  )
    errors.push(t('validation.invalid', { field: t('field.baseURL') }))
  if (
    owns(profile, 'thinking') &&
    !OFFICIAL_THINKING.includes(String(profile.thinking))
  )
    errors.push(t('validation.invalid', { field: t('field.thinking') }))
  if (
    owns(profile, 'reasoningEffort') &&
    !OFFICIAL_REASONING.includes(String(profile.reasoningEffort))
  )
    errors.push(t('validation.invalid', { field: t('field.reasoningEffort') }))
  if (
    profile.thinking === 'disabled' &&
    owns(profile, 'reasoningEffort') &&
    profile.reasoningEffort !== 'off'
  )
    errors.push(t('validation.thinkingDisabledReasoning'))
  for (const field of [
    'maxTokens',
    'defaultContextWindow',
    'maxRequestFilesBytes',
    'maxInlineRequestImageBytes',
    'maxImagesPerRequest',
    'imageOffloadByteQuantum',
    'inlineImageOffloadByteQuantum',
    'imageOffloadCountQuantum',
  ])
    if (owns(profile, field))
      numberError(
        profile[field],
        `field.${field}`,
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
  if (
    owns(profile, 'imageOffloadByteQuantum') &&
    owns(profile, 'maxRequestFilesBytes') &&
    typeof profile.imageOffloadByteQuantum === 'number' &&
    typeof profile.maxRequestFilesBytes === 'number' &&
    profile.imageOffloadByteQuantum > profile.maxRequestFilesBytes
  )
    errors.push(
      t('validation.quantumExceedsMax', {
        field: t('field.imageOffloadByteQuantum'),
        max: t('field.maxRequestFilesBytes'),
      }),
    )
  if (
    owns(profile, 'inlineImageOffloadByteQuantum') &&
    owns(profile, 'maxInlineRequestImageBytes') &&
    typeof profile.inlineImageOffloadByteQuantum === 'number' &&
    typeof profile.maxInlineRequestImageBytes === 'number' &&
    profile.inlineImageOffloadByteQuantum > profile.maxInlineRequestImageBytes
  )
    errors.push(
      t('validation.quantumExceedsMax', {
        field: t('field.inlineImageOffloadByteQuantum'),
        max: t('field.maxInlineRequestImageBytes'),
      }),
    )
  if (
    owns(profile, 'imageOffloadCountQuantum') &&
    owns(profile, 'maxImagesPerRequest') &&
    typeof profile.imageOffloadCountQuantum === 'number' &&
    typeof profile.maxImagesPerRequest === 'number' &&
    profile.imageOffloadCountQuantum > profile.maxImagesPerRequest
  )
    errors.push(
      t('validation.quantumExceedsMax', {
        field: t('field.imageOffloadCountQuantum'),
        max: t('field.maxImagesPerRequest'),
      }),
    )
  if (owns(profile, 'fileUploadConcurrency'))
    numberError(
      profile.fileUploadConcurrency,
      'field.fileUploadConcurrency',
      errors,
      1,
      3,
      true,
      t,
    )
  if (owns(profile, 'fileUploadMaxRetries'))
    numberError(
      profile.fileUploadMaxRetries,
      'field.fileUploadMaxRetries',
      errors,
      0,
      2,
      true,
      t,
    )
  if (owns(profile, 'fileUploadRetryDelayMs'))
    numberError(
      profile.fileUploadRetryDelayMs,
      'field.fileUploadRetryDelayMs',
      errors,
      1,
      MAX_TIMER_DELAY_MS,
      true,
      t,
    )
  // The listing refresh interval is the one delay where zero is meaningful: it
  // refreshes on every access and turns automatic refresh off.
  if (owns(profile, 'modelsMaxAgeMs'))
    numberError(
      profile.modelsMaxAgeMs,
      'field.modelsMaxAgeMs',
      errors,
      0,
      Number.MAX_SAFE_INTEGER,
      true,
      t,
    )
  for (const field of [
    'streamIdleTimeoutMs',
    'modelsTimeoutMs',
    'filesApiTimeoutMs',
  ])
    if (owns(profile, field))
      numberError(
        profile[field],
        `field.${field}`,
        errors,
        Number.MIN_VALUE,
        MAX_TIMER_DELAY_MS,
        false,
        t,
      )
  if (owns(profile, 'fileExpiresAfterSeconds'))
    numberError(
      profile.fileExpiresAfterSeconds,
      'field.fileExpiresAfterSeconds',
      errors,
      3600,
      2592000,
      true,
      t,
    )
  if (owns(profile, 'fileRefreshMarginSeconds'))
    numberError(
      profile.fileRefreshMarginSeconds,
      'field.fileRefreshMarginSeconds',
      errors,
      0,
      Number.MAX_SAFE_INTEGER,
      true,
      t,
    )
  if (
    owns(profile, 'fileRefreshMarginSeconds') &&
    owns(profile, 'fileExpiresAfterSeconds') &&
    typeof profile.fileRefreshMarginSeconds === 'number' &&
    typeof profile.fileExpiresAfterSeconds === 'number' &&
    profile.fileRefreshMarginSeconds >= profile.fileExpiresAfterSeconds
  )
    errors.push(t('validation.fileRefreshOrder'))
  if (owns(profile, 'fileQuotaCleanupBatch'))
    numberError(
      profile.fileQuotaCleanupBatch,
      'field.fileQuotaCleanupBatch',
      errors,
      1,
      1000,
      true,
      t,
    )
  if (owns(profile, 'retryPolicy'))
    errors.push(...validateRetryPolicy(profile.retryPolicy, t))
}

interface CatalogEntryOptions {
  /** Whether the entry must carry a non-empty `id` (catalog entries do, overrides do not). */
  requireId: boolean
  /** Override entries are keyed by model ID and may not set `id` or `input`. */
  overrideEntry?: boolean
  /** Override entries may carry an empty `inputModalities` (absent/empty means inherited). */
  allowEmptyModalities?: boolean
  /** Without declared modalities, overrides inherit an unknown model (image limits allowed). */
  inheritedImage?: boolean
  t: Translator
}

/**
 * Validate one DeepSeek catalog model or model-override entry.
 *
 * A catalog entry requires `id` and defaults absent `inputModalities` to
 * text-only; an override entry is keyed by its dict key, rejects `id` and
 * `input`, and inherits unknown modalities when it declares none.
 */
function validateCatalogEntry(
  entry: unknown,
  path: string,
  options: CatalogEntryOptions,
): string[] {
  const t = options.t
  const errors: string[] = []
  if (!isObject(entry)) return [t('validation.object', { field: path })]
  if (
    options.requireId &&
    (typeof entry.id !== 'string' || entry.id.trim().length === 0)
  )
    errors.push(t('validation.modelId', { index: path }))
  if (options.overrideEntry === true && owns(entry, 'id'))
    errors.push(t('validation.overrideIdForbidden'))
  if (owns(entry, 'input')) {
    if (options.overrideEntry === true)
      errors.push(t('validation.overrideInputForbidden'))
    else errors.push(t('validation.invalid', { field: `${path}.input` }))
  }
  if (
    owns(entry, 'name') &&
    (typeof entry.name !== 'string' || entry.name.trim().length === 0)
  )
    errors.push(t('validation.invalid', { field: `${path}.name` }))
  if (owns(entry, 'description') && typeof entry.description !== 'string')
    errors.push(t('validation.invalid', { field: `${path}.description` }))
  if (
    owns(entry, 'systemPromptUpdate') &&
    entry.systemPromptUpdate !== 'in-history'
  )
    errors.push(
      t('validation.invalid', { field: `${path}.systemPromptUpdate` }),
    )
  if (
    owns(entry, 'toolUpdate') &&
    !TOOL_UPDATES.includes(entry.toolUpdate as ToolUpdate)
  )
    errors.push(t('validation.invalid', { field: `${path}.toolUpdate` }))
  for (const field of ['contextWindow', 'maxTokens'])
    if (owns(entry, field))
      numberError(
        entry[field],
        `field.${field}`,
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
  const modalities = owns(entry, 'inputModalities')
    ? entry.inputModalities
    : undefined
  if (modalities !== undefined) {
    const list = Array.isArray(modalities)
      ? (modalities as unknown[])
      : undefined
    const valid =
      list !== undefined &&
      (options.allowEmptyModalities === true || list.length > 0) &&
      list.every((item) => MODALITIES.includes(item as Modality)) &&
      new Set(list).size === list.length
    if (!valid) errors.push(t('validation.modalities'))
  }
  const list = Array.isArray(modalities) ? (modalities as unknown[]) : undefined
  const declared = list !== undefined && list.length > 0 ? list : undefined
  const hasImage =
    declared !== undefined
      ? declared.includes('image')
      : options.inheritedImage === true
  if (!hasImage) {
    if (owns(entry, 'imagePixelBudget') || owns(entry, 'imageTargetBytes'))
      errors.push(t('validation.textOnlyImageLimits'))
  } else {
    if (owns(entry, 'imagePixelBudget') && entry.imagePixelBudget !== 'low')
      numberError(
        entry.imagePixelBudget,
        'field.imagePixelBudget',
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
        t,
      )
    if (owns(entry, 'imageTargetBytes'))
      numberError(
        entry.imageTargetBytes,
        'field.imageTargetBytes',
        errors,
        1,
        MAX_IMAGE_BYTES,
        true,
        t,
      )
  }
  return errors
}

/**
 * Validate the official DeepSeek API-key section (`llm-deepseek`) before a write.
 * @param profile - the section about to be written.
 * @param options - translator for messages (schema/view accepted for uniformity).
 * @returns the localized failures; empty when the section may be saved.
 */
export function validateOfficialProfile(
  profile: unknown,
  options: ValidationOptions = {},
): string[] {
  const t = options.t ?? translateEnglish
  const errors: string[] = []
  if (!isObject(profile))
    return [t('validation.object', { field: t('official.title') })]
  validateApiKeyEnv(profile, errors, t)
  validateDeepSeekProtocolFields(profile, errors, t)
  if (owns(profile, 'models')) {
    if (!Array.isArray(profile.models)) errors.push(t('validation.models'))
    else {
      const seenIds = new Set<string>()
      profile.models.forEach((entry, index) => {
        const path = t('modelIndex', { index: index + 1 })
        errors.push(
          ...validateCatalogEntry(entry, path, {
            requireId: true,
            allowEmptyModalities: false,
            inheritedImage: false,
            t,
          }),
        )
        if (
          isObject(entry) &&
          typeof entry.id === 'string' &&
          entry.id.trim().length > 0
        ) {
          if (seenIds.has(entry.id))
            errors.push(t('validation.duplicateModel', { id: entry.id }))
          seenIds.add(entry.id)
        }
      })
    }
  }
  return errors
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
export function validateAccountProfile(
  profile: unknown,
  options: ValidationOptions = {},
): string[] {
  const t = options.t ?? translateEnglish
  const errors: string[] = []
  if (!isObject(profile))
    return [t('validation.object', { field: t('account.title') })]
  if (owns(profile, 'models')) errors.push(t('validation.accountModels'))
  if (owns(profile, 'apiKeyEnv')) errors.push(t('validation.accountApiKey'))
  validateDeepSeekProtocolFields(profile, errors, t)
  if (owns(profile, 'modelOverrides')) {
    if (!isObject(profile.modelOverrides))
      errors.push(t('validation.overrides'))
    else
      for (const [id, entry] of Object.entries(profile.modelOverrides)) {
        const path = t('overrideId', { id })
        if (id.trim().length === 0) errors.push(t('validation.overrideKey'))
        errors.push(
          ...validateCatalogEntry(entry, path, {
            requireId: false,
            overrideEntry: true,
            allowEmptyModalities: true,
            inheritedImage: true,
            t,
          }),
        )
      }
  }
  return errors
}
