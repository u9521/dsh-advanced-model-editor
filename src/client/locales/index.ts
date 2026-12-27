import type { LocaleKey, LocaleShape } from './en.ts'
import { en } from './en.ts'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'

export { en } from './en.ts'
export type { FlattenKeys, LocaleKey, LocaleShape } from './en.ts'
export { zh } from './zh.ts'

/** The page's translator shape: a dictionary key plus `{name}` interpolation values. */
export type Translator = (
  key: string,
  params?: Record<string, unknown>,
) => string

/**
 * Flatten a nested dictionary into dotted leaf keys.
 * @param source - nested dictionary.
 * @param prefix - accumulated dotted path.
 * @param result - accumulator.
 * @returns every leaf path mapped to its string value.
 */
export function flattenDictionary(
  source: LocaleShape<typeof en>,
): Record<LocaleKey, string>
export function flattenDictionary(
  source: object,
  prefix?: string,
  result?: Record<string, string>,
): Record<string, string>
export function flattenDictionary(
  source: object,
  prefix = '',
  result: Record<string, string> = {},
): Record<string, string> {
  for (const [key, value] of Object.entries(source)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value))
      flattenDictionary(value as object, path, result)
    else result[path] = String(value)
  }
  return result
}

/**
 * Substitute `{name}` placeholders in one template.
 * @param template - dictionary text.
 * @param params - values keyed by placeholder name.
 * @returns the interpolated text.
 */
export function interpolate(
  template: string,
  params?: Record<string, unknown>,
): string {
  if (params === undefined) return template
  let text = template
  for (const [name, value] of Object.entries(params))
    text = text.replaceAll(`{${name}}`, String(value))
  return text
}

const english: Record<string, string> = flattenDictionary(en)

/**
 * Pure English fallback translator. Non-React modules default to this when no
 * active-language translator is passed; the page passes its own `t` from the
 * i18n context. It reads a fixed dictionary, so there is no module-level
 * mutable translator singleton.
 */
export const translateEnglish: Translator = (key, params) =>
  interpolate(english[key] ?? key, params)

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Copy owned by this plugin's settings page. */
    '@local/dsh-advanced-model-editor': LocaleKey
  }
}
