import { createElement } from 'react'
import type { Context } from '@deepseek-ai/cordis'
// Type-only augmentations for the official 0.4 client services and slots.
// None of these emit runtime imports into the browser bundle.
import type {} from '@deepseek-ai/dsh-client-modules/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-context-menu/client'
import type {} from '@deepseek-ai/dsh-client-connection/client'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import { createModelApi } from './api.ts'
import { ACCOUNT_NS, LOCALE_NS, OFFICIAL_NS, SETTINGS_NS } from './constants.ts'
import { I18nProvider, type Translator } from './i18n.tsx'
import { en, flattenDictionary, zh } from './locales/index.ts'
import { AdvancedModelsPage } from './page.tsx'
import {
  composeStyles,
  PortalProvider,
  type DocumentPortalFactory,
} from './ui/index.ts'
import { VIEW_CSS } from './view-styles.ts'

export { LOCALE_NS }

const LOCALE_KEY = '@local/dsh-advanced-model-editor' as const
export const ROW_CONFIG_KEY =
  '@local/dsh-advanced-model-editor#model-advanced' as const

export const inject = [
  'slots',
  'locale',
  'remote',
  'remote:credentials',
  'remote:llm',
  'configForms',
  'settingsSchema',
] as const

interface RowConfigProps {
  t?: unknown
  view?: 'summary' | 'page'
  useDocumentPortal?: DocumentPortalFactory
  notify?: (text: string, success?: boolean) => void
}

export function apply(ctx: Context): void {
  ctx.effect(
    () =>
      ctx.locale.register(LOCALE_KEY, {
        zh: flattenDictionary(zh),
        en: flattenDictionary(en),
      }),
    'model-advanced: locale',
  )

  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = '@local/dsh-advanced-model-editor'
    style.textContent = composeStyles(VIEW_CSS)
    document.head.appendChild(style)
    return () => {
      style.remove()
    }
  }, 'model-advanced: styles')

  const api = createModelApi(ctx)
  const describe = ctx.configForms.describe()
  const configForms = ctx.configForms
  const settingsSchema = ctx.settingsSchema

  ctx.effect(() => {
    const disposers = [
      ctx.remote.$on('credentials/reference-updated', () => {
        void describe.ensure()
      }),
      ctx.remote.$on('credentials/record-updated', () => {
        void describe.ensure()
      }),
      ctx.remote.$on('llm/adapters-updated', () => {
        void describe.ensure()
      }),
      ctx.remote.$on('llm/models-updated', () => {
        void describe.ensure()
      }),
      ctx.on('connection/reset', () => {
        void describe.ensure()
      }),
    ]
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'model-advanced: invalidations')

  const notify = (text: string, success?: boolean): void => {
    ctx.get('contextMenus')?.notify(text, success)
  }

  function RowConfig({
    t,
    view,
    useDocumentPortal,
    notify: notifyProp,
  }: RowConfigProps) {
    if (view === 'summary') {
      return createElement('span', null, (t as Translator)('page.summary'))
    }
    return createElement(PortalProvider, {
      useDocumentPortal,
      children: createElement(I18nProvider, {
        translator: t as Translator,
        children: createElement(AdvancedModelsPage, {
          api,
          describe,
          configForms,
          settingsSchema,
          notify: notifyProp ?? notify,
        }),
      }),
    })
  }

  ctx.effect(
    () =>
      ctx.configForms.whileServed([SETTINGS_NS, OFFICIAL_NS, ACCOUNT_NS], () =>
        ctx.slots.inject('plugins.row.config', () =>
          ctx.slots.register(
            {
              name: 'plugins.row.config',
              key: ROW_CONFIG_KEY,
              locale: LOCALE_KEY,
              inject: () => ({ notify }),
            },
            RowConfig,
          ),
        ),
      ),
    'model-advanced: row config',
  )
}
