import type { CredentialWrite } from './commit.ts'
import { diffProfile } from './commit.ts'
import { stripModelCompat } from './state.ts'
import type {
  EditorState,
  JsonValue,
  ProviderProfile,
  ProviderRow,
  SettingsPathOp,
} from './types.ts'
import { at, clone, equal } from './utils.ts'

/** What one Apply click will do, resolved before any input is validated. */
export interface SavePlan {
  /** Ordered operations the commit writes. */
  ops: SettingsPathOp[]
  /** The profile those operations describe, for validation. */
  profile: ProviderProfile
  /** The key to store after the profile lands, when the user typed one. */
  credential?: CredentialWrite
}

/** Everything a save plan is derived from. */
export interface SavePlanInput {
  /** The provider row being edited. */
  row: ProviderRow
  /** The drafted profile. */
  draft: ProviderProfile
  /** The profile as loaded, plus which fields the user layer owned. */
  baseline: EditorState
  /** Which fields the user has touched in this session. */
  explicit: Record<string, boolean>
  /** The credential text as typed, trimmed. */
  keyValue: string
  /** The reference that key stores under. */
  keyRef: string
  /** The fields the route's schema offers, in declaration order. */
  chosen: readonly string[]
}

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
export function planSave(input: SavePlanInput): SavePlan {
  const cleaned = stripModelCompat(input.draft, input.draft.api)
  // The settings schema materializes an empty `compat: {}` on every route and
  // model, so the baseline needs the same normalization as the draft: without
  // it an untouched editor compares unequal and reports a phantom save.
  const since = stripModelCompat(
    input.baseline.profile,
    input.baseline.profile.api,
  )
  const wasExplicit = input.baseline.explicit
  const ops: SettingsPathOp[] = []

  // `chosen` is the route schema's declared field list, in declaration order
  // (`profileFieldChoices(schema, view)`). A key the user typed always writes
  // `apiKeyEnv`, even when the route schema does not declare it.
  const fieldOrder = input.chosen.includes('apiKeyEnv')
    ? input.chosen
    : [...input.chosen, 'apiKeyEnv']
  for (const field of fieldOrder) {
    const value = at(cleaned, [field])
    const present = input.explicit[field] === true
    if (wasExplicit[field] === true && !present) {
      ops.push({ op: 'unset', path: [...input.row.settingsPath, field] })
      continue
    }
    if (value === undefined) continue
    if (!present) continue
    // Opening a card must not rewrite a value the user never touched; only an
    // actual difference becomes an op, which is what the Host's own page does.
    if (wasExplicit[field] === true && equal(at(since, [field]), value))
      continue
    ops.push({
      op: 'set',
      path: [...input.row.settingsPath, field],
      value: clone(value) as JsonValue,
    })
  }

  const namesApiKey = typeof cleaned.apiKeyEnv === 'string'
  const credential = input.keyValue
    ? { ref: input.keyRef, value: input.keyValue }
    : undefined
  if (credential !== undefined && !namesApiKey)
    ops.push({
      op: 'set',
      path: [...input.row.settingsPath, 'apiKeyEnv'],
      value: input.keyRef,
    })

  const profile = Object.fromEntries(
    input.chosen
      .filter(
        (name) =>
          (name === 'api' &&
            (input.row.declared === true ||
              input.explicit.api === true ||
              cleaned.api !== undefined)) ||
          (name === 'apiKeyEnv'
            ? namesApiKey || credential !== undefined
            : input.explicit[name] === true),
      )
      .map((name) => [
        name,
        name === 'apiKeyEnv' && !namesApiKey
          ? input.keyRef
          : at(cleaned, [name]),
      ]),
  ) as ProviderProfile

  return {
    ops,
    profile,
    ...(credential === undefined ? {} : { credential }),
  }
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
export function planReplace<T extends object>(
  path: readonly string[],
  baseline: unknown,
  draft: T,
): SettingsPathOp[] {
  return diffProfile(path, baseline, draft)
}
