import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import type {
  CredentialInfo,
  DiscoveredModel,
  Modality,
  ModelApi,
  ModelDiscoveryInput,
  ProviderRow,
  RemoteResult,
} from './types.ts'

interface RegisteredProvider {
  readonly id: string
  readonly name: string
}

interface ConfigurableProvider {
  readonly provider: string
  readonly displayName: string
  readonly settingsNs: string
  readonly settingsPath: readonly string[]
  readonly declared?: boolean
  readonly defaultBaseURL?: string
  readonly baseURLEnv?: readonly string[]
  readonly nativeAuth?: {
    readonly env: readonly string[]
    readonly oauth: boolean
  }
  readonly error?: string
}

interface WireDiscoveredModel {
  readonly id: string
  readonly name?: string
  readonly contextWindow?: number
  readonly maxTokens?: number
  readonly inputModalities?: readonly Modality[]
}

interface DiscoveryWireRequest {
  provider?: string
  baseURL?: string
  api?: string
  apiKey?: string
}

interface RemoteAdapter {
  readonly llm: {
    listProviders(): Promise<RemoteResult<readonly RegisteredProvider[]>>
    listConfigurableProviders(): Promise<
      RemoteResult<readonly ConfigurableProvider[]>
    >
    discoverModels(
      settingsNs: string,
      request: DiscoveryWireRequest,
    ): Promise<RemoteResult<readonly WireDiscoveredModel[]>>
  }
  readonly credentials: {
    describe(
      refs: string[],
    ): Promise<RemoteResult<Record<string, CredentialInfo>>>
    set(ref: string, value: string): Promise<RemoteResult<void>>
    unset(ref: string): Promise<RemoteResult<void>>
  }
}

function remoteError(
  error: { readonly message?: string } | undefined,
  fallback: string,
): RemoteResult<never> {
  return {
    ok: false,
    error: { message: error?.message || fallback },
  }
}

/**
 * Creates a ModelApi adapter over DSH Typert Remote services.
 *
 * DSH owns the settings document through `ctx.configForms` /
 * `ctx.settingsSchema`, so this adapter no longer exposes
 * `settings.describe` / `settings.mutate`: reads and writes ride the shared
 * mirror and its ordered write queue (see ./settings.ts). What remains here is
 * the provider directory and the two write faces the shared services do not
 * cover — credential records and endpoint interrogation.
 * @param ctx - Cordis client context providing ctx.remote.
 */
export function createModelApi(ctx: Context): ModelApi {
  const remote: RemoteAdapter = ctx.remote

  return {
    llm: {
      async providers(): Promise<RemoteResult<{ providers: ProviderRow[] }>> {
        const [registeredRes, declaredRes] = await Promise.all([
          remote.llm.listProviders(),
          remote.llm.listConfigurableProviders(),
        ])
        if (!registeredRes.ok) {
          return remoteError(registeredRes.error, 'Failed to list providers')
        }
        if (!declaredRes.ok) {
          return remoteError(
            declaredRes.error,
            'Failed to list configurable providers',
          )
        }
        const registered = registeredRes.value || []
        const declared = declaredRes.value || []
        const active = new Set(registered.map((p) => p.id))
        const declaredSet = new Set(declared.map((entry) => entry.provider))
        const providers: ProviderRow[] = declared.map((entry) => ({
          provider: entry.provider,
          displayName: entry.displayName,
          settingsNs: entry.settingsNs,
          settingsPath: Array.isArray(entry.settingsPath)
            ? [...entry.settingsPath]
            : [],
          active: active.has(entry.provider),
          ...(entry.declared !== undefined ? { declared: entry.declared } : {}),
          // Directory facts: the endpoint a profile inherits, the
          // variables that build it, and the route's own authentication. A
          // keyless route must not read as "missing credential".
          ...(entry.defaultBaseURL !== undefined
            ? { defaultBaseURL: entry.defaultBaseURL }
            : {}),
          ...(entry.baseURLEnv !== undefined
            ? { baseURLEnv: [...entry.baseURLEnv] }
            : {}),
          ...(entry.nativeAuth !== undefined
            ? {
                nativeAuth: {
                  env: [...(entry.nativeAuth.env || [])],
                  oauth: entry.nativeAuth.oauth === true,
                },
              }
            : {}),
          ...(entry.error !== undefined ? { error: entry.error } : {}),
        }))
        for (const provider of registered) {
          if (declaredSet.has(provider.id)) continue
          providers.push({
            provider: provider.id,
            displayName: provider.name,
            settingsNs: '',
            settingsPath: [],
            active: true,
          })
        }
        return {
          ok: true,
          value: { providers },
        }
      },

      async discoverModels(
        input?: ModelDiscoveryInput,
      ): Promise<RemoteResult<{ models: DiscoveredModel[] }>> {
        const settingsNs = input?.settingsNs || 'llm-pi-ai'
        const req: DiscoveryWireRequest = {}
        if (input?.provider) req.provider = input.provider
        if (input?.baseURL) req.baseURL = input.baseURL
        if (input?.api) req.api = input.api
        if (input?.apiKey) req.apiKey = input.apiKey
        const res = await remote.llm.discoverModels(settingsNs, req)
        if (!res.ok) {
          return remoteError(res.error, 'Failed to discover models')
        }
        const models: DiscoveredModel[] = (res.value || []).map((model) => ({
          id: model.id,
          ...(model.name !== undefined ? { name: model.name } : {}),
          ...(model.contextWindow !== undefined
            ? { contextWindow: model.contextWindow }
            : {}),
          ...(model.maxTokens !== undefined
            ? { maxTokens: model.maxTokens }
            : {}),
          ...(model.inputModalities !== undefined
            ? { inputModalities: [...model.inputModalities] }
            : {}),
        }))
        return {
          ok: true,
          value: { models },
        }
      },
    },

    credentials: {
      async describe(input?: readonly string[]) {
        const refs = Array.isArray(input) ? [...input] : []
        const res = await remote.credentials.describe(refs)
        if (!res.ok) {
          return remoteError(res.error, 'Failed to describe credentials')
        }
        return {
          ok: true,
          value: res.value,
        }
      },

      async set(input: { ref: string; value: string }) {
        const res = await remote.credentials.set(input.ref, input.value)
        if (!res.ok) {
          return remoteError(res.error, 'Failed to set credential')
        }
        return {
          ok: true,
          value: undefined,
        }
      },

      async unset(input: { ref: string }) {
        const res = await remote.credentials.unset(input.ref)
        if (!res.ok) {
          return remoteError(res.error, 'Failed to unset credential')
        }
        return {
          ok: true,
          value: undefined,
        }
      },
    },
  }
}
