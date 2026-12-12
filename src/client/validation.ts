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
import type {
  BudgetLevel,
  CacheRetention,
  SettingsNamespaceView,
  ToolUpdate,
  Transport,
} from './types.ts'
import { tr } from './i18n.ts'
import { isObject, owns } from './utils.ts'

function numberError(
  value: unknown,
  key: string,
  errors: string[],
  min: number,
  max: number,
  integer: boolean,
): void {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (integer && !Number.isInteger(value))
  )
    errors.push(tr('validation.number', { field: tr(key) }))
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
 */
export function validateCompat(
  value: unknown,
  path: string,
  errors: string[],
  api?: string,
): void {
  if (!isObject(value)) {
    errors.push(tr('validation.object', { field: path }))
    return
  }
  const fields = compatFields(api)
  for (const field of fields) {
    if (!owns(value, field.key)) continue
    const entry = value[field.key]
    const label = `${path}.${field.key}`
    if (field.kind === 'boolean') {
      if (typeof entry !== 'boolean')
        errors.push(tr('validation.invalid', { field: label }))
    } else if (field.kind === 'enum') {
      if (!(field.choices ?? []).includes(String(entry)))
        errors.push(tr('validation.invalid', { field: label }))
    } else if (field.kind === 'integer') {
      numberError(
        entry,
        label,
        errors,
        -Number.MAX_SAFE_INTEGER,
        Number.MAX_SAFE_INTEGER,
        true,
      )
    } else if (!isObject(entry)) {
      errors.push(tr('validation.object', { field: label }))
    }
  }
  const allowedKeys = new Set(fields.map((field) => field.key))
  if (
    allowedKeys.has('supportsMidConvoToolChanges') &&
    allowedKeys.has('supportsMidConvoSystemMessages') &&
    value.supportsMidConvoToolChanges === true &&
    value.supportsMidConvoSystemMessages === false
  ) {
    errors.push(tr('validation.midConvoToolsRequireSystemMessages'))
  }
  // A key the route's protocol does not offer is dropped by the save path's
  // filter (`filterCompatForProtocol`), which owns that rule. Rejecting it here
  // as well would validate an object the write never sees — the divergence this
  // module was split out to remove.
}

/**
 * Validate one `reasoningEfforts` map.
 *
 * The schema's own rules apply everywhere: levels come from the adapter's
 * escalation list, every level but `off` needs a wire value, and `off` may
 * leave it empty because absence is how "send nothing" travels. A protocol that
 * accepts fewer levels narrows this further — see
 * {@link validateProtocolReasoningEfforts} — which is a rule the schema cannot
 * state because it is one protocol's implementation detail.
 * @param value - the drafted efforts, `false`, or a non-map.
 * @param path - field label used in the messages.
 * @param errors - collected failures.
 */
export function validateReasoningEfforts(
  value: unknown,
  path: string,
  errors: string[],
  namespace?: SettingsNamespaceView,
): void {
  if (value === false) return
  if (!isObject(value) || Object.keys(value).length === 0) {
    errors.push(tr('validation.efforts'))
    return
  }
  const allowedLevels = reasoningLevelChoices(namespace)
  for (const [level, wire] of Object.entries(value)) {
    if (!allowedLevels.includes(level))
      errors.push(tr('validation.invalid', { field: `${path}.${level}` }))
    if (level === 'off') {
      if (wire !== null && typeof wire !== 'string')
        errors.push(tr('validation.invalid', { field: `${path}.off` }))
    } else if (typeof wire !== 'string' || wire.trim().length === 0)
      errors.push(tr('validation.invalid', { field: `${path}.${level}` }))
  }
  // A map holding only `off` declares no thinking level at all: the adapter
  // reads it as "reasoning is on, but nothing it can send", and refuses it.
  if (!Object.keys(value).some((level) => level !== 'off'))
    errors.push(tr('validation.effortsNeedsLevel'))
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
 */
export function validateProtocolReasoningEfforts(
  value: unknown,
  path: string,
  errors: string[],
  api: string | undefined,
): void {
  if (api !== GEMINI_PROTOCOL || value === false || !isObject(value)) return
  const levels = GEMINI_REASONING_LEVELS as string[]
  for (const [level, wire] of Object.entries(value)) {
    // An unrecognized level is one mistake, so it is reported once: the
    // value check below would only restate it in this protocol's vocabulary.
    if (!levels.includes(level)) {
      errors.push(tr('validation.geminiLevel', { level }))
      continue
    }
    // The implementation resolves the level through the model's
    // thinkingLevelMap and compares the lowercase result against its four
    // names, so a value landing on one of them is legal: an alias spelled
    // HIGH names the same level, not a different one.
    if (typeof wire !== 'string' || !levels.includes(wire.toLowerCase()))
      errors.push(tr('validation.geminiValue', { level }))
  }
}

export function validateModel(
  model: unknown,
  path: string,
  requireId: boolean = true,
  api?: string,
  namespace?: SettingsNamespaceView,
): string[] {
  const errors: string[] = []
  if (!isObject(model)) return [tr('validation.object', { field: path })]
  if (
    requireId &&
    (typeof model.id !== 'string' || model.id.trim().length === 0)
  )
    errors.push(tr('validation.modelId', { index: path }))
  for (const field of ['contextWindow', 'maxTokens'])
    if (owns(model, field))
      numberError(
        model[field],
        `field.${field}`,
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
      )
  if (
    owns(model, 'input') &&
    (!Array.isArray(model.input) ||
      model.input.some((item) => !MODALITIES.includes(item)))
  )
    errors.push(tr('validation.modalities'))
  if (owns(model, 'reasoningEfforts')) {
    validateReasoningEfforts(
      model.reasoningEfforts,
      `${path}.reasoningEfforts`,
      errors,
      namespace,
    )
    validateProtocolReasoningEfforts(
      model.reasoningEfforts,
      `${path}.reasoningEfforts`,
      errors,
      api,
    )
  }
  if (owns(model, 'compat'))
    validateCompat(model.compat, `${path}.compat`, errors, api)
  return errors
}

export function validateRetryPolicy(value: unknown): string[] {
  const errors: string[] = []
  if (!isObject(value) || (value.mode !== 'normal' && value.mode !== 'always'))
    return [tr('validation.retry')]
  // `backoff` is optional upstream; a present one must be an object.
  if (value.backoff !== undefined && !isObject(value.backoff))
    return [tr('validation.retry')]
  const backoff = isObject(value.backoff) ? value.backoff : {}
  for (const [field, min, max] of [
    ['initialDelayMs', Number.MIN_VALUE, MAX_TIMER_DELAY_MS],
    ['maxDelayMs', Number.MIN_VALUE, MAX_TIMER_DELAY_MS],
    ['jitterRatio', 0, 1],
  ] as Array<[string, number, number]>) {
    if (owns(backoff, field))
      numberError(backoff[field], `field.${field}`, errors, min, max, false)
  }
  if (
    owns(backoff, 'initialDelayMs') &&
    owns(backoff, 'maxDelayMs') &&
    Number(backoff.initialDelayMs) > Number(backoff.maxDelayMs)
  )
    errors.push(tr('validation.backoffOrder'))
  if (value.mode === 'normal') {
    if (owns(value, 'maxRetries'))
      numberError(
        value.maxRetries,
        'field.maxRetries',
        errors,
        0,
        Number.MAX_SAFE_INTEGER,
        true,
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
      errors.push(tr('validation.retryCodes'))
  }
  return errors
}

/**
 * Validate one pi-ai provider profile before a write.
 *
 * `apiKeyEnv` stays optional by design: the provider directory reports the authentication a
 * route performs without a credential reference (`nativeAuth`), so a keyless
 * route is a complete configuration, not an unfinished one. Only a reference
 * that IS present must be a legal environment-variable name.
 * @param profile - the profile about to be written.
 * @returns the localized failures; empty when the profile may be saved.
 */
export function validateProfile(
  profile: unknown,
  namespace?: SettingsNamespaceView,
): string[] {
  const errors: string[] = []
  if (!isObject(profile))
    return [tr('validation.object', { field: tr('provider.label') })]
  /** The drafted protocol: `compat` is judged against the route that will run it. */
  const api = typeof profile.api === 'string' ? profile.api : undefined
  if (
    owns(profile, 'apiKeyEnv') &&
    !/^[A-Za-z_][A-Za-z0-9_]*$/.test(String(profile.apiKeyEnv))
  )
    errors.push(tr('validation.credentialRef'))
  for (const field of ['displayName', 'baseURL'])
    if (
      owns(profile, field) &&
      (typeof profile[field] !== 'string' || profile[field].trim().length === 0)
    )
      errors.push(tr('validation.invalid', { field: tr(`field.${field}`) }))
  if (
    owns(profile, 'api') &&
    (typeof profile.api !== 'string' ||
      !protocolChoices(namespace).includes(profile.api))
  )
    errors.push(tr('validation.protocol'))
  for (const field of ['defaultContextWindow', 'defaultMaxTokens'])
    if (owns(profile, field))
      numberError(
        profile[field],
        `field.${field}`,
        errors,
        1,
        Number.MAX_SAFE_INTEGER,
        true,
      )
  if (
    owns(profile, 'defaultInput') &&
    (!Array.isArray(profile.defaultInput) ||
      profile.defaultInput.length === 0 ||
      profile.defaultInput.some((item) => !MODALITIES.includes(item)))
  )
    errors.push(tr('validation.modalitiesRequired'))
  if (
    owns(profile, 'headers') &&
    (!isObject(profile.headers) ||
      Object.entries(profile.headers).some(
        ([key, value]) => key.trim().length === 0 || typeof value !== 'string',
      ))
  )
    errors.push(tr('validation.headers'))
  if (
    owns(profile, 'reasoning') &&
    (typeof profile.reasoning !== 'string' ||
      !reasoningLevelChoices(namespace).includes(profile.reasoning))
  )
    errors.push(tr('validation.reasoning'))
  if (owns(profile, 'thinkingBudgets')) {
    if (!isObject(profile.thinkingBudgets))
      errors.push(tr('validation.budgets'))
    else
      for (const [level, value] of Object.entries(profile.thinkingBudgets)) {
        if (!BUDGET_LEVELS.includes(level as BudgetLevel))
          errors.push(tr('validation.budgetLevel', { level }))
        else
          numberError(
            value,
            `field.${level}`,
            errors,
            0,
            Number.MAX_SAFE_INTEGER,
            true,
          )
      }
  }
  if (
    owns(profile, 'cacheRetention') &&
    !CACHE_RETENTIONS.includes(profile.cacheRetention as CacheRetention)
  )
    errors.push(tr('validation.cacheRetention'))
  if (
    owns(profile, 'transport') &&
    !TRANSPORTS.includes(profile.transport as Transport)
  )
    errors.push(tr('validation.transport'))
  for (const field of ['timeoutMs', 'websocketConnectTimeoutMs'])
    if (owns(profile, field))
      numberError(
        profile[field],
        `field.${field}`,
        errors,
        0,
        Number.MAX_SAFE_INTEGER,
        true,
      )
  if (owns(profile, 'streamIdleTimeoutMs'))
    numberError(
      profile.streamIdleTimeoutMs,
      'field.streamIdleTimeoutMs',
      errors,
      Number.MIN_VALUE,
      MAX_TIMER_DELAY_MS,
      false,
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
    errors.push(tr('validation.imageBudgetExceedsBytes'))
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
      tr('validation.quantumExceedsMax', {
        field: tr('field.imageOffloadCountQuantum'),
        max: tr('field.maxRequestImages'),
      }),
    )
  if (owns(profile, 'compat'))
    validateCompat(profile.compat, tr('field.compat'), errors, api)
  if (owns(profile, 'retryPolicy'))
    errors.push(...validateRetryPolicy(profile.retryPolicy))
  if (owns(profile, 'models')) {
    if (!Array.isArray(profile.models)) errors.push(tr('validation.models'))
    else {
      const ids = new Set<string>()
      profile.models.forEach((entry, index) => {
        errors.push(
          ...validateModel(
            entry,
            tr('modelIndex', { index: index + 1 }),
            true,
            api,
            namespace,
          ),
        )
        if (isObject(entry) && typeof entry.id === 'string') {
          if (ids.has(entry.id))
            errors.push(tr('validation.duplicateModel', { id: entry.id }))
          ids.add(entry.id)
        }
      })
    }
  }
  if (owns(profile, 'modelOverrides')) {
    if (!isObject(profile.modelOverrides))
      errors.push(tr('validation.overrides'))
    else
      for (const [id, entry] of Object.entries(profile.modelOverrides))
        errors.push(
          ...validateModel(
            entry,
            tr('overrideId', { id }),
            false,
            api,
            namespace,
          ),
        )
  }
  if (owns(profile, 'models') && owns(profile, 'modelOverrides'))
    errors.push(tr('validation.catalogConflict'))
  return errors
}

export function validateOfficialProfile(profile: unknown): string[] {
  const errors: string[] = []
  if (!isObject(profile))
    return [tr('validation.object', { field: tr('official.title') })]
  if (
    owns(profile, 'apiKeyEnv') &&
    !/^[A-Za-z_][A-Za-z0-9_]*$/.test(String(profile.apiKeyEnv))
  )
    errors.push(tr('validation.credentialRef'))
  if (
    owns(profile, 'baseURL') &&
    (typeof profile.baseURL !== 'string' || profile.baseURL.trim().length === 0)
  )
    errors.push(tr('validation.invalid', { field: tr('field.baseURL') }))
  if (
    owns(profile, 'thinking') &&
    !OFFICIAL_THINKING.includes(String(profile.thinking))
  )
    errors.push(tr('validation.invalid', { field: tr('field.thinking') }))
  if (
    owns(profile, 'reasoningEffort') &&
    !OFFICIAL_REASONING.includes(String(profile.reasoningEffort))
  )
    errors.push(
      tr('validation.invalid', { field: tr('field.reasoningEffort') }),
    )
  if (
    profile.thinking === 'disabled' &&
    owns(profile, 'reasoningEffort') &&
    profile.reasoningEffort !== 'off'
  )
    errors.push(tr('validation.thinkingDisabledReasoning'))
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
      )
  if (
    owns(profile, 'imageOffloadByteQuantum') &&
    owns(profile, 'maxRequestFilesBytes') &&
    typeof profile.imageOffloadByteQuantum === 'number' &&
    typeof profile.maxRequestFilesBytes === 'number' &&
    profile.imageOffloadByteQuantum > profile.maxRequestFilesBytes
  )
    errors.push(
      tr('validation.quantumExceedsMax', {
        field: tr('field.imageOffloadByteQuantum'),
        max: tr('field.maxRequestFilesBytes'),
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
      tr('validation.quantumExceedsMax', {
        field: tr('field.inlineImageOffloadByteQuantum'),
        max: tr('field.maxInlineRequestImageBytes'),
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
      tr('validation.quantumExceedsMax', {
        field: tr('field.imageOffloadCountQuantum'),
        max: tr('field.maxImagesPerRequest'),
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
    )
  if (owns(profile, 'fileUploadMaxRetries'))
    numberError(
      profile.fileUploadMaxRetries,
      'field.fileUploadMaxRetries',
      errors,
      0,
      2,
      true,
    )
  if (owns(profile, 'fileUploadRetryDelayMs'))
    numberError(
      profile.fileUploadRetryDelayMs,
      'field.fileUploadRetryDelayMs',
      errors,
      1,
      MAX_TIMER_DELAY_MS,
      true,
    )
  // The listing refresh interval is the one delay where zero is meaningful: it
  // refreshes on every access and turns automatic refresh off.
  if (owns(profile, 'modelsMaxAgeMs'))
    numberError(
      profile.modelsMaxAgeMs,
      'field.modelsMaxAgeMs',
      errors,
      0,
      MAX_TIMER_DELAY_MS,
      true,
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
      )
  if (owns(profile, 'fileExpiresAfterSeconds'))
    numberError(
      profile.fileExpiresAfterSeconds,
      'field.fileExpiresAfterSeconds',
      errors,
      3600,
      2592000,
      true,
    )
  if (owns(profile, 'fileRefreshMarginSeconds'))
    numberError(
      profile.fileRefreshMarginSeconds,
      'field.fileRefreshMarginSeconds',
      errors,
      0,
      Number.MAX_SAFE_INTEGER,
      true,
    )
  if (
    owns(profile, 'fileRefreshMarginSeconds') &&
    owns(profile, 'fileExpiresAfterSeconds') &&
    typeof profile.fileRefreshMarginSeconds === 'number' &&
    typeof profile.fileExpiresAfterSeconds === 'number' &&
    profile.fileRefreshMarginSeconds >= profile.fileExpiresAfterSeconds
  )
    errors.push(tr('validation.fileRefreshOrder'))
  if (owns(profile, 'fileQuotaCleanupBatch'))
    numberError(
      profile.fileQuotaCleanupBatch,
      'field.fileQuotaCleanupBatch',
      errors,
      1,
      1000,
      true,
    )
  if (owns(profile, 'models')) {
    if (!Array.isArray(profile.models)) errors.push(tr('validation.models'))
    else {
      const seenIds = new Set<string>()
      profile.models.forEach((entry, index) => {
        const path = tr('modelIndex', { index: index + 1 })
        if (
          !isObject(entry) ||
          typeof entry.id !== 'string' ||
          entry.id.trim().length === 0
        )
          errors.push(tr('validation.modelId', { index: index + 1 }))
        else {
          if (seenIds.has(entry.id))
            errors.push(tr('validation.duplicateModel', { id: entry.id }))
          seenIds.add(entry.id)
        }
        if (isObject(entry)) {
          if (
            owns(entry, 'name') &&
            (typeof entry.name !== 'string' || entry.name.trim().length === 0)
          )
            errors.push(tr('validation.invalid', { field: `${path}.name` }))
          if (
            owns(entry, 'systemPromptUpdate') &&
            entry.systemPromptUpdate !== 'in-history'
          )
            errors.push(
              tr('validation.invalid', { field: `${path}.systemPromptUpdate` }),
            )
          if (
            owns(entry, 'toolUpdate') &&
            !TOOL_UPDATES.includes(entry.toolUpdate as ToolUpdate)
          )
            errors.push(
              tr('validation.invalid', { field: `${path}.toolUpdate` }),
            )
          for (const field of ['contextWindow', 'maxTokens'])
            if (owns(entry, field))
              numberError(
                entry[field],
                `field.${field}`,
                errors,
                1,
                Number.MAX_SAFE_INTEGER,
                true,
              )
          const modalities = owns(entry, 'inputModalities')
            ? entry.inputModalities
            : undefined
          if (owns(entry, 'input'))
            errors.push(tr('validation.invalid', { field: `${path}.input` }))
          if (modalities !== undefined) {
            if (
              !Array.isArray(modalities) ||
              modalities.length === 0 ||
              modalities.some((item) => !MODALITIES.includes(item)) ||
              new Set(modalities).size !== modalities.length
            )
              errors.push(tr('validation.modalities'))
          }
          const hasImage =
            Array.isArray(modalities) && modalities.includes('image')
          if (!hasImage) {
            if (
              owns(entry, 'imagePixelBudget') ||
              owns(entry, 'imageTargetBytes')
            )
              errors.push(tr('validation.textOnlyImageLimits'))
          } else {
            if (owns(entry, 'imagePixelBudget')) {
              const budget = entry.imagePixelBudget
              if (budget !== 'low') {
                numberError(
                  budget,
                  'field.imagePixelBudget',
                  errors,
                  1,
                  Number.MAX_SAFE_INTEGER,
                  true,
                )
              }
            }
            if (owns(entry, 'imageTargetBytes')) {
              numberError(
                entry.imageTargetBytes,
                'field.imageTargetBytes',
                errors,
                1,
                MAX_IMAGE_BYTES,
                true,
              )
            }
          }
        }
      })
    }
  }
  if (owns(profile, 'retryPolicy'))
    errors.push(...validateRetryPolicy(profile.retryPolicy))
  return errors
}
