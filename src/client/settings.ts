import type {
  SettingsNamespaceView,
  SettingsPathOpView,
} from '@deepseek-ai/dsh-api-remotes/client'
import type {
  ConfigForm as OfficialConfigForm,
  ConfigForms,
  SchemaNode,
  SettingsDescribeFace,
  SettingsSchemaService,
} from '@deepseek-ai/dsh-client-ui-settings/client'
import { translateEnglish, type Translator } from './locales/index.ts'

export type {
  ConfigForms,
  SchemaNode,
  SettingsDescribeFace,
  SettingsNamespaceView,
  SettingsPathOpView,
  SettingsSchemaService,
}

/** One namespace's ordered write queue (`ctx.configForms.get(ns)`). */
export type ConfigForm<T = unknown> = OfficialConfigForm<T>

/** The settings services this page needs from the client context. */
export interface SettingsServices {
  configForms: ConfigForms
  settingsSchema: SettingsSchemaService
}

/**
 * Rehydrated schema nodes by their serialized envelope. `settings.describe`
 * publishes a fresh `schema` object per namespace view and every introspection
 * helper would otherwise rehydrate the same tree again; the WeakMap keeps one
 * live node per published envelope and lets an old envelope be collected.
 */
const rehydratedSchemas = new WeakMap<object, SchemaNode>()

/**
 * Rehydrate (or reuse) the schema root one namespace view carries.
 * @param schema - settings schema service.
 * @param view - namespace view carrying the serialized schema envelope.
 * @returns the live root node, or undefined when the envelope is not an object.
 */
function schemaRoot(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView,
): SchemaNode | undefined {
  const serialized = view.schema
  if (serialized === null || typeof serialized !== 'object') return undefined
  const cached = rehydratedSchemas.get(serialized)
  if (cached !== undefined) return cached
  const node = schema.rehydrate(serialized)
  rehydratedSchemas.set(serialized, node)
  return node
}

/**
 * Namespace view for one settings namespace, taken from the shared mirror.
 * @param describe - the shared describe face.
 * @param namespace - settings namespace id.
 * @returns the view, or undefined while unserved or before the first answer.
 */
export function namespaceView(
  describe: SettingsDescribeFace,
  namespace: string,
): SettingsNamespaceView | undefined {
  return describe
    .getSnapshot()
    .view?.namespaces.find((view) => view.ns === namespace)
}

/**
 * Kick the first describe read when nothing holds an answer yet. Idempotent:
 * the mirror folds concurrent calls into one wire read.
 * @param describe - the shared describe face.
 */
export function ensureDescribe(describe: SettingsDescribeFace): void {
  if (describe.getSnapshot().status === 'idle') void describe.ensure()
}

/**
 * Apply one ordered path-operation batch through the shared write queue. The
 * queue owns the revision fence and the recovery read, so a `false` answer
 * already means "the Host refused and the mirror was reloaded".
 * @param form - the namespace's shared form.
 * @param ops - ordered path operations.
 * @returns whether the Host accepted the batch.
 */
export async function writeOps(
  form: ConfigForm,
  ops: readonly SettingsPathOpView[],
): Promise<boolean> {
  if (ops.length === 0) return true
  return await form.mutate(ops)
}

/**
 * The message shown when a queued write was refused. The shared queue has
 * already reloaded the document, so the draft is stale rather than corrupt.
 * @param t - translator for the active language; defaults to English.
 * @returns the localized conflict message.
 */
export function conflictMessage(t: Translator = translateEnglish): string {
  return t('validation.writeConflict')
}

/**
 * Read one object node's declared field names, in schema order.
 * @param schema - settings schema service.
 * @param view - the namespace view carrying the serialized schema.
 * @param path - path from the section root to the object node.
 * @returns the declared keys, or an empty list when the node is absent.
 */
export function objectFields(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
  path: readonly string[],
): string[] {
  if (view === undefined) return []
  const root = schemaRoot(schema, view)
  if (root === undefined) return []
  const node = schema.nodeAtPath(root, path)
  if (node === undefined || node.type !== 'object' || node.dict === undefined)
    return []
  return Object.keys(node.dict)
}

/**
 * Read one union node's literal members, in declaration order.
 * @param schema - settings schema service.
 * @param view - the namespace view carrying the serialized schema.
 * @param path - path from the section root to the union node.
 * @returns the string members, or an empty list when the node is absent.
 */
export function unionValues(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
  path: readonly string[],
): string[] {
  if (view === undefined) return []
  const root = schemaRoot(schema, view)
  if (root === undefined) return []
  const node = schema.nodeAtPath(root, path)
  if (node === undefined || node.type !== 'union' || node.list === undefined)
    return []
  return node.list.flatMap((member) =>
    typeof member.value === 'string' ? [member.value] : [],
  )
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
export function schemaDefault(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
  path: readonly string[],
): unknown {
  if (view === undefined) return undefined
  const root = schemaRoot(schema, view)
  if (root === undefined) return undefined
  const node = schema.nodeAtPath(root, path)
  return node?.meta?.default
}

/**
 * Read the key union of one dict node, in declaration order. A union wrapper
 * around the dict (the shape `reasoningEfforts` uses) is unwrapped first.
 * @param schema - settings schema service.
 * @param view - the namespace view carrying the serialized schema.
 * @param path - path from the section root to the dict (or its union).
 * @returns the declared keys, or an empty list when the node is absent.
 */
export function dictKeys(
  schema: SettingsSchemaService,
  view: SettingsNamespaceView | undefined,
  path: readonly string[],
): string[] {
  if (view === undefined) return []
  const root = schemaRoot(schema, view)
  if (root === undefined) return []
  let node = schema.nodeAtPath(root, path)
  if (node?.type === 'union')
    node = node.list?.find((member) => member.type === 'dict')
  if (node?.type !== 'dict') return []
  return (
    node.sKey?.list?.flatMap((member) =>
      typeof member.value === 'string' ? [member.value] : [],
    ) ?? []
  )
}
