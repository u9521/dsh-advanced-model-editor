import { filterCompatForProtocol } from './compat.ts'
import { MODALITIES } from './constants.ts'
import type {
  CompatProfile,
  DiscoveredModel,
  EditorState,
  Modality,
  ModelOverride,
  ModelProfile,
  ProviderProfile,
  SettingsNamespaceView,
} from './types.ts'
import { at, clone, isObject, owns } from './utils.ts'

/**
 * The disclosed input types we can actually store, in wire order. An endpoint
 * may echo anything; narrowing here keeps a malformed value out of the draft.
 * @param candidate - one discovered model.
 * @returns the recognized modalities, empty when none were disclosed.
 */
export function disclosedModalities(candidate: DiscoveredModel): Modality[] {
  return Array.isArray(candidate.inputModalities)
    ? candidate.inputModalities.filter((item: unknown): item is Modality =>
        (MODALITIES as string[]).includes(item as string),
      )
    : []
}

/**
 * Project one discovered candidate onto the model shape a pi-ai route stores.
 * `description` is deliberately dropped: it exists only in the official
 * catalog's model entry, not in `PiAiModelProfile`.
 * @param candidate - one discovered model.
 * @returns the profile fields the discovered facts can fill.
 */
export function discoveredModelProfile(
  candidate: DiscoveredModel,
): ModelProfile {
  const modalities = disclosedModalities(candidate)
  return {
    ...(candidate.id ? { id: candidate.id } : {}),
    ...(candidate.name ? { name: candidate.name } : {}),
    ...(typeof candidate.contextWindow === 'number'
      ? { contextWindow: candidate.contextWindow }
      : {}),
    ...(typeof candidate.maxTokens === 'number'
      ? { maxTokens: candidate.maxTokens }
      : {}),
    ...(modalities.length > 0 ? { input: modalities } : {}),
  }
}

/**
 * Initial editor state for one profile path.
 * @param namespace - namespace view carrying the resolved value and user layer.
 * @param path - path of the profile inside the namespace.
 * @param fields - the schema-derived field list to mark inherited/overridden;
 *   omitted, the keys present in the profile and user layer are used.
 * @returns the cloned profile and its per-field explicit map.
 */
export function initialEditorState(
  namespace: SettingsNamespaceView | undefined,
  path: readonly string[],
  fields: readonly string[] = [],
): EditorState {
  const profile = clone<ProviderProfile>(
    (at(namespace?.value, path) || {}) as ProviderProfile,
  )
  const user = at(namespace?.user, path) || {}
  const names = new Set<string>([
    ...fields,
    ...Object.keys(profile),
    ...(isObject(user) ? Object.keys(user) : []),
  ])
  return {
    profile,
    explicit: Object.fromEntries(
      [...names].map((field) => [field, owns(user, field)]),
    ),
  }
}

export function hasUserProfile(
  namespace: SettingsNamespaceView | undefined,
  path: string[],
): boolean {
  return isObject(at(namespace?.user, path))
}

/**
 * Filter one model entry's `compat` to the fields its protocol accepts,
 * returning a new entry when anything is dropped.
 */
function filterEntryCompat<T extends { compat?: CompatProfile }>(
  entry: T,
  api: string,
): T {
  if (!owns(entry, 'compat')) return entry
  const cleaned = filterCompatForProtocol(entry.compat, api)
  const next: T = { ...entry }
  if (cleaned === undefined) delete next.compat
  else next.compat = cleaned
  return next
}

/**
 * Filter model-level and route-level `compat` to only retain fields supported
 * by the route's drafted protocol. When `api` is undefined, keep `compat`
 * untouched.
 * @param profile - the profile about to be saved.
 * @param api - the route's protocol as currently drafted.
 * @returns a profile with every `compat` entry filtered to valid fields for `api`.
 */
export function stripModelCompat(
  profile: ProviderProfile,
  api: string | undefined,
): ProviderProfile {
  if (api === undefined) return profile
  // Always copy the profile: a route with no route-level compat still gets a
  // filtered models array and overrides map, and assigning those on the input
  // object would mutate the caller's draft.
  const next: ProviderProfile = { ...profile }
  if (owns(next, 'compat')) {
    const cleaned = filterCompatForProtocol(next.compat, api)
    if (cleaned === undefined) delete next.compat
    else next.compat = cleaned
  }
  if (Array.isArray(next.models))
    next.models = next.models.map((model) => filterEntryCompat(model, api))
  if (isObject(next.modelOverrides)) {
    const overrides: Record<string, ModelOverride> = {}
    for (const [id, model] of Object.entries(next.modelOverrides))
      overrides[id] = filterEntryCompat(model, api)
    next.modelOverrides = overrides
  }
  return next
}
