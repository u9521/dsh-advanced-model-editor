import {
  GEMINI_PROTOCOL,
  GEMINI_REASONING_LEVELS,
  OFFICIAL_FIELDS,
  PROFILE_FIELDS,
  PROTOCOLS,
  THINKING_LEVELS,
} from './constants.ts'
import { dictKeys, objectFields, unionValues } from './settings.ts'
import type { SettingsServices } from './settings.ts'
import type { ReasoningEfforts, SettingsNamespaceView } from './types.ts'

/**
 * Live option and field sets derived from a namespace's own serialized schema.
 *
 * The schema is the single source for the choices a settings
 * surface offers: the official Models page reads the protocol union and the
 * reasoning-level key union out of `settings.describe` rather than keeping a
 * copy (see `protocolChoices` / `reasoningLevelChoices` there). This module
 * follows the same rule for the standalone page. The compiled-in constants
 * stay as the fallback for the moment before the first describe answer lands,
 * and as the documented field set the tests assert against.
 */

/** The route path used to reach one provider profile's schema node. */
const PROBE_ROUTE = '\u0000probe'

let protocols: readonly string[] = PROTOCOLS
let reasoningLevels: readonly string[] = THINKING_LEVELS
let profileFields: readonly string[] = PROFILE_FIELDS
let officialFields: readonly string[] = OFFICIAL_FIELDS

interface SerializedSchemaNode {
  type?: string
  value?: unknown
  dict?: Record<string, unknown>
  inner?: unknown
  list?: unknown[]
  sKey?: unknown
  uid?: unknown
  refs?: Record<string, unknown>
}

function asSchemaRecord(value: unknown): SerializedSchemaNode | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as SerializedSchemaNode)
    : undefined
}

function resolveSchemaRef(
  value: unknown,
  refs: Record<string, unknown> | undefined,
): SerializedSchemaNode | undefined {
  if (
    refs !== undefined &&
    (typeof value === 'number' || typeof value === 'string')
  )
    return asSchemaRecord(refs[String(value)])
  return asSchemaRecord(value)
}

function resolveSchemaNode(
  raw: unknown,
  path: readonly string[],
): { node: SerializedSchemaNode; refs?: Record<string, unknown> } | undefined {
  const envelope = asSchemaRecord(raw)
  if (envelope === undefined) return undefined
  const refs =
    envelope.refs !== null && typeof envelope.refs === 'object'
      ? (envelope.refs as Record<string, unknown>)
      : undefined
  let node =
    refs !== undefined && envelope.uid !== undefined
      ? resolveSchemaRef(envelope.uid, refs)
      : envelope
  for (const key of path) {
    if (node === undefined) return undefined
    if (node.type === 'object') {
      node = resolveSchemaRef(node.dict?.[key], refs)
    } else if (node.type === 'dict' || node.type === 'array') {
      node = resolveSchemaRef(node.inner, refs)
    } else {
      return undefined
    }
  }
  return node === undefined ? undefined : { node, refs }
}

function schemaObjectFields(
  view: SettingsNamespaceView | undefined,
  path: readonly string[],
): string[] {
  const resolved = resolveSchemaNode(view?.schema, path)
  if (
    resolved === undefined ||
    resolved.node.type !== 'object' ||
    resolved.node.dict === undefined
  )
    return []
  return Object.keys(resolved.node.dict)
}

function schemaUnionValues(
  view: SettingsNamespaceView | undefined,
  path: readonly string[],
): string[] {
  const resolved = resolveSchemaNode(view?.schema, path)
  if (
    resolved === undefined ||
    resolved.node.type !== 'union' ||
    !Array.isArray(resolved.node.list)
  )
    return []
  return resolved.node.list.flatMap((member) => {
    const item = resolveSchemaRef(member, resolved.refs)
    return typeof item?.value === 'string' ? [item.value] : []
  })
}

function schemaDictKeys(
  view: SettingsNamespaceView | undefined,
  path: readonly string[],
): string[] {
  const resolved = resolveSchemaNode(view?.schema, path)
  if (resolved === undefined) return []
  let node: SerializedSchemaNode | undefined = resolved.node
  if (node.type === 'union' && Array.isArray(node.list)) {
    node = node.list
      .map((member) => resolveSchemaRef(member, resolved.refs))
      .find((member) => member?.type === 'dict')
  }
  if (node?.type !== 'dict') return []
  const sKey = resolveSchemaRef(node.sKey, resolved.refs)
  if (!Array.isArray(sKey?.list)) return []
  return sKey.list.flatMap((member) => {
    const item = resolveSchemaRef(member, resolved.refs)
    return typeof item?.value === 'string' ? [item.value] : []
  })
}

/** Wire protocols the route schema accepts, in declaration order. */
export function protocolChoices(
  namespace?: SettingsNamespaceView,
): readonly string[] {
  const fromSchema = schemaUnionValues(namespace, [
    'providers',
    PROBE_ROUTE,
    'api',
  ])
  return fromSchema.length > 0 ? fromSchema : protocols
}

/** Reasoning levels the model schema accepts as `reasoningEfforts` keys. */
export function reasoningLevelChoices(
  namespace?: SettingsNamespaceView,
): readonly string[] {
  const fromSchema = schemaDictKeys(namespace, [
    'providers',
    PROBE_ROUTE,
    'models',
    '0',
    'reasoningEfforts',
  ])
  return fromSchema.length > 0 ? fromSchema : reasoningLevels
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
 * @param namespace - optional namespace view carrying a schema override.
 * @returns the levels to offer, in escalation order.
 */
export function protocolReasoningLevels(
  api: string | undefined,
  namespace?: SettingsNamespaceView,
): readonly string[] {
  const levels = reasoningLevelChoices(namespace)
  if (api !== GEMINI_PROTOCOL) return levels
  return levels.filter((level) =>
    (GEMINI_REASONING_LEVELS as string[]).includes(level),
  )
}

/** Fields the llm-pi-ai profile schema declares, in declaration order. */
export function profileFieldChoices(
  namespace?: SettingsNamespaceView,
): readonly string[] {
  const fromSchema = schemaObjectFields(namespace, ['providers', PROBE_ROUTE])
  return fromSchema.length > 0 ? fromSchema : profileFields
}

/** Fields the llm-deepseek section schema declares, in declaration order. */
export function officialFieldChoices(
  namespace?: SettingsNamespaceView,
): readonly string[] {
  const fromSchema = schemaObjectFields(namespace, [])
  return fromSchema.length > 0 ? fromSchema : officialFields
}

/**
 * Replace every derived set from the two namespace views. Called on each
 * describe update; an empty derivation keeps the previous set rather than
 * blanking the controls while a namespace is momentarily unreadable.
 * @param schema - settings schema service.
 * @param namespaces - the served namespace views by id.
 */
export function adoptSchemaChoices(
  schema: SettingsServices['settingsSchema'],
  namespaces: {
    llmPiAi?: SettingsNamespaceView
    llmDeepSeek?: SettingsNamespaceView
  },
): void {
  const pi = namespaces.llmPiAi
  const nextProtocols = unionValues(schema, pi, [
    'providers',
    PROBE_ROUTE,
    'api',
  ])
  if (nextProtocols.length > 0) protocols = nextProtocols
  const nextLevels = dictKeys(schema, pi, [
    'providers',
    PROBE_ROUTE,
    'models',
    '0',
    'reasoningEfforts',
  ])
  if (nextLevels.length > 0) reasoningLevels = nextLevels
  const nextProfile = objectFields(schema, pi, ['providers', PROBE_ROUTE])
  if (nextProfile.length > 0) profileFields = nextProfile
  const nextOfficial = objectFields(schema, namespaces.llmDeepSeek, [])
  if (nextOfficial.length > 0) officialFields = nextOfficial
}

/**
 * Seed a custom `reasoningEfforts` map with the levels a route can send, using
 * each level's own wire spelling. Levels come from the namespace schema, so a
 * level the adapter drops stops being offered; the route's protocol narrows
 * that further, so a fresh Gemini map holds no level its implementation would
 * reject.
 *
 * This lives beside the level list it reads rather than in `utils.ts`, which is
 * what used to make `utils -> choices -> settings -> utils` a cycle.
 * @param api - the route's wire protocol; unset takes the schema's own set.
 * @returns a fresh effort map keyed in escalation order.
 */
export function createDefaultReasoningEfforts(
  api?: string | undefined,
): ReasoningEfforts {
  const result: ReasoningEfforts = {}
  for (const level of protocolReasoningLevels(api)) {
    result[level] = level === 'off' ? null : level
  }
  return result
}

/** Restore the compiled-in fallbacks (tests and teardown). */
export function resetSchemaChoices(): void {
  protocols = PROTOCOLS
  reasoningLevels = THINKING_LEVELS
  profileFields = PROFILE_FIELDS
  officialFields = OFFICIAL_FIELDS
}
