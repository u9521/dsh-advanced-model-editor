import * as React from 'react'
import type { Context } from '@deepseek-ai/cordis'
import type { SlotCore, SlotMap } from '@deepseek-ai/dsh-client-ui-slots/client'
import type {
  SettingsSectionIconOwnerProps,
  SettingsSectionOwnerProps,
} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import type {} from '@deepseek-ai/dsh-api-remotes/types'
import { createModelApi } from './api.ts'
import { adoptSchemaChoices } from './choices.ts'
import { OFFICIAL_NS, SETTINGS_NS } from './constants.ts'
import { MARK_PATH, MARK_STROKE } from './icon.ts'
import { en, flattenDictionary, zh } from './locales/index.ts'
import * as page from './page.ts'
import type { SettingsServices } from './settings.ts'
import { namespaceView } from './settings.ts'
import { setTranslator, tr } from './i18n.ts'

type SlotInjectionEffect = (() => void) | Iterable<() => void, void, void>

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    '@local/dsh-advanced-model-editor': string
  }
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    slots: {
      register: SlotCore['register']
      inject(
        key: keyof SlotMap & string,
        callback: () => SlotInjectionEffect,
      ): () => void
    }
  }
  interface Events {
    'connection/reset'(): void
  }
}

const e = React.createElement
const NS = '@local/dsh-advanced-model-editor'

export const inject = [
  'slots',
  'locale',
  'remote',
  'remote.credentials',
  'remote.llm',
  'configForms',
  'settingsSchema',
]
export function apply(ctx: Context): void {
  ctx.effect(
    () =>
      ctx.locale.register(NS, {
        zh: flattenDictionary(zh),
        en: flattenDictionary(en),
      }),
    'model-advanced: locale',
  )
  const bindTranslator = () => setTranslator(ctx.locale.bind(NS))
  bindTranslator()
  ctx.effect(
    () => ctx.locale.subscribe(bindTranslator),
    'model-advanced: locale updates',
  )
  // The shell renders one nav glyph per section and keeps its own default for
  // ids it has no glyph for; `settings.section.icon` replaces that glyph for the
  // matching section id without this plugin reaching into the shell's DOM.
  ctx.effect(
    () =>
      ctx.slots.inject('settings.section.icon', () =>
        ctx.slots.register(
          {
            name: 'settings.section.icon',
            // The shell addresses the glyph by section id, so this must equal
            // the `settings.section` id below; an unmatched id never renders.
            id: 'model-advanced',
            order: 11,
          },
          function NavMark({ size }: SettingsSectionIconOwnerProps) {
            return e(
              'svg',
              {
                viewBox: '0 0 24 24',
                width: size,
                height: size,
                fill: 'none',
                'aria-hidden': 'true',
              },
              e('path', {
                d: MARK_PATH,
                stroke: 'currentColor',
                strokeWidth: MARK_STROKE,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
              }),
            )
          },
        ),
      ),
    'model-advanced: nav icon',
  )
  const api = createModelApi(ctx)
  const services: SettingsServices = {
    configForms: ctx.configForms,
    settingsSchema: ctx.settingsSchema,
  }
  const describe = ctx.configForms.describe()
  const adopt = () => {
    adoptSchemaChoices(ctx.settingsSchema, {
      llmPiAi: namespaceView(describe, SETTINGS_NS),
      llmDeepSeek: namespaceView(describe, OFFICIAL_NS),
    })
  }
  adopt()
  ctx.effect(() => describe.subscribe(adopt), 'model-advanced: schema choices')
  // The mirror refreshes itself on `settings/document-updated`; the page
  // re-reads the directory and credentials whenever a describe answer lands.
  // These three pushes change facts the mirror does not own, so they ask for a
  // fresh answer instead of re-reading only the settings document.
  ctx.effect(() => {
    const disposers = [
      ctx.remote.$on(
        'credentials/reference-updated',
        () => void describe.ensure(),
      ),
      ctx.remote.$on(
        'credentials/record-updated',
        () => void describe.ensure(),
      ),
      ctx.remote.$on('llm/adapters-updated', () => void describe.ensure()),
      // A provider's advertised models or display metadata changed. The
      // official route reloads its listing in the background, so the page
      // re-reads the same describe answer a selector would.
      ctx.remote.$on('llm/models-updated', () => void describe.ensure()),
      ctx.on('connection/reset', () => void describe.ensure()),
    ]
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'model-advanced: invalidations')
  // The section exists only while one of its namespaces is served: a
  // deployment without either LLM adapter plugin shows no empty page, and the
  // registration appears as soon as the adapter is composed.
  ctx.effect(
    () =>
      ctx.configForms.whileServed([SETTINGS_NS, OFFICIAL_NS], () =>
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            {
              name: 'settings.section',
              id: 'model-advanced',
              order: 11,
              label: () => tr('nav'),
            },
            function Page(_props: SettingsSectionOwnerProps) {
              return e(page.LocalePage, {
                locale: ctx.locale,
                api,
                describe,
                configForms: services.configForms,
                settingsSchema: services.settingsSchema,
              })
            },
          ),
        ),
      ),
    'model-advanced: settings section',
  )
}
