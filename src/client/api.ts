import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import { SETTINGS_NS } from './constants.ts'
import type {
  CredentialInfo,
  DiscoveredModel,
  ModelApi,
  ModelDiscoveryInput,
  ProviderRow,
  ProviderRowSeed,
  RemoteResult,
} from './types.ts'

/**
 * Creates a ModelApi adapter over DSH Typert Remote services.
 *
 * DSH owns the settings document through `ctx.configForms` /
 * `ctx.settingsSchema`, so this adapter no longer exposes
 * `settings.describe` / `settings.mutate`: reads and writes ride the shared
 * mirror and its ordered write queue (see ./settings.ts). What remains here is
 * the provider directory and the two write faces the shared services do not
 * cover — credential records and endpoint interrogation.
 *
 * The adapter is deliberately thin: every method returns the official Remote
 * result directly (the carrier already folds transport faults into the error
 * branch), and `providers()` joins the configurable-provider directory with
 * live route state into rows the page can render without a second copy.
 * @param ctx - Cordis client context providing ctx.remote.
 */
export function createModelApi(ctx: Context): ModelApi {
  const remote = ctx.remote

  return {
    llm: {
      async providers(): Promise<RemoteResult<ProviderRow[]>> {
        const [registeredRes, declaredRes] = await Promise.all([
          remote.llm.listProviders(),
          remote.llm.listConfigurableProviders(),
        ])
        if (!registeredRes.ok) return registeredRes
        if (!declaredRes.ok) return declaredRes
        const registered = registeredRes.value as readonly { id: string }[]
        const entries = declaredRes.value as readonly ProviderRowSeed[]
        const active = new Set(registered.map((provider) => provider.id))
        return {
          ok: true,
          value: entries.map((entry) => ({
            ...entry,
            active: active.has(entry.provider),
          })),
        }
      },

      async discoverModels(
        input?: ModelDiscoveryInput,
      ): Promise<RemoteResult<DiscoveredModel[]>> {
        const { settingsNs = SETTINGS_NS, ...request } = input ?? {}
        return await remote.llm.discoverModels(settingsNs, request)
      },
    },

    credentials: {
      async describe(
        input?: readonly string[],
      ): Promise<RemoteResult<Record<string, CredentialInfo>>> {
        return await remote.credentials.describe(
          input === undefined ? [] : [...input],
        )
      },

      async set(input: {
        ref: string
        value: string
      }): Promise<RemoteResult<void>> {
        return await remote.credentials.set(input.ref, input.value)
      },

      async unset(input: { ref: string }): Promise<RemoteResult<void>> {
        return await remote.credentials.unset(input.ref)
      },
    },
  }
}
