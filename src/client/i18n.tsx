import * as React from 'react'
import { translateEnglish, type Translator } from './locales/index.ts'

export type { Translator } from './locales/index.ts'
export type { LocaleKey } from './locales/index.ts'

/**
 * React Context for the page's translator.
 *
 * The old module-level `let translate` singleton is gone: the active-language
 * translator is installed once by the provider at the page boundary, and every
 * component reads it through `useI18n()`. Non-React modules accept an optional
 * `Translator` parameter and fall back to the pure English lookup, so nothing
 * mutates shared translation state.
 */
const I18nContext = React.createContext<Translator>(translateEnglish)

export interface I18nProviderProps {
  /** Translator bound to the plugin's locale namespace. */
  translator: Translator
  children?: React.ReactNode
}

/**
 * Provide one translator to the page subtree.
 * @param props - the translator and children.
 * @returns the context provider.
 */
export function I18nProvider({
  translator,
  children,
}: I18nProviderProps): React.ReactElement {
  return (
    <I18nContext.Provider value={translator}>{children}</I18nContext.Provider>
  )
}

/**
 * Read the active translator. Outside a provider this returns the pure English
 * lookup, which renders dictionary keys verbatim when a key is missing.
 * @returns the translator as `t`.
 */
export function useI18n(): { t: Translator } {
  return { t: React.useContext(I18nContext) }
}
