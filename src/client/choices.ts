import type { SettingsNamespaceView } from '@deepseek-ai/dsh-api-remotes/client'
import type { SettingsSchemaService } from '@deepseek-ai/dsh-client-ui-settings/client'
import { GEMINI_PROTOCOL, GEMINI_REASONING_LEVELS } from './constants.ts'
import { dictKeys, objectFields, unionValues } from './settings.ts'
import type { ReasoningEfforts } from './types.ts'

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
const PROBE_ROUTE = '\u0000probe'

/** Wire protocols the route schema accepts, in declaration order. */
export function protocolChoices(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
): readonly string[] {
  return unionValues(schema, view, ['providers', PROBE_ROUTE, 'api'])
}

/** Reasoning levels the model schema accepts as `reasoningEfforts` keys. */
export function reasoningLevelChoices(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
): readonly string[] {
  return dictKeys(schema, view, [
    'providers',
    PROBE_ROUTE,
    'models',
    '0',
    'reasoningEfforts',
  ])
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
export function protocolReasoningLevels(
  api: string | undefined,
  levels: readonly string[],
): readonly string[] {
  if (api !== GEMINI_PROTOCOL) return levels
  return levels.filter((level) =>
    (GEMINI_REASONING_LEVELS as readonly string[]).includes(level),
  )
}

/** Fields the llm-pi-ai profile schema declares, in declaration order. */
export function profileFieldChoices(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
): readonly string[] {
  return objectFields(schema, view, ['providers', PROBE_ROUTE])
}

/** Fields the llm-deepseek section schema declares, in declaration order. */
export function officialFieldChoices(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
): readonly string[] {
  return objectFields(schema, view, [])
}

/** Fields the llm-deepseek-account section schema declares, in declaration order. */
export function accountFieldChoices(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
): readonly string[] {
  return objectFields(schema, view, [])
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
export function createDefaultReasoningEfforts(
  api: string | undefined,
  levels: readonly string[],
): ReasoningEfforts {
  const result: ReasoningEfforts = {}
  for (const level of protocolReasoningLevels(api, levels)) {
    result[level] = level === 'off' ? null : level
  }
  return result
}
