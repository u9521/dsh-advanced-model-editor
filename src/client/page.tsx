import { useCallback, useEffect, useRef, useState } from 'react'
import { ACCOUNT_NS, OFFICIAL_NS, SETTINGS_NS } from './constants.ts'
import {
  AccountProviderEditor,
  AddBuiltInProvider,
  CreateCustomProvider,
  OfficialProviderEditor,
  ProviderEditor,
} from './providers/index.ts'
import type {
  SettingsDescribeFace,
  SettingsNamespaceView,
  SettingsServices,
} from './settings.ts'
import { ensureDescribe, namespaceView, schemaDefault } from './settings.ts'
import { hasUserProfile } from './state.ts'
import type { CredentialInfo, ModelApi, ProviderRow } from './types.ts'
import { at, isObject, responseMessage, valueOf } from './utils.ts'
import { useI18n } from './i18n.tsx'
import {
  Banner,
  Button,
  EmptyState,
  IconLayers,
  IconPlus,
  IconRefresh,
  ListShell,
  SectionHeader,
  SkeletonList,
  SummaryStrip,
} from './ui/index.ts'

export const SUPPORTED_NAMESPACES: readonly string[] = [
  SETTINGS_NS,
  OFFICIAL_NS,
  ACCOUNT_NS,
]

export interface AdvancedModelsPageProps {
  api: ModelApi
  describe: SettingsDescribeFace
  configForms: SettingsServices['configForms']
  settingsSchema: SettingsServices['settingsSchema']
  notify?: (text: string, success?: boolean) => void
}

interface PageData {
  status: 'loading' | 'ready' | 'error'
  writable: boolean
  rows: ProviderRow[]
  namespace: SettingsNamespaceView | undefined
  officialNamespace: SettingsNamespaceView | undefined
  accountNamespace: SettingsNamespaceView | undefined
  credentialChecks: Record<string, CredentialInfo>
  error: string
}

async function fetchCredentialChecks(
  api: ModelApi,
  refs: readonly string[],
): Promise<Record<string, CredentialInfo>> {
  if (refs.length === 0) return {}
  try {
    return valueOf(await api.credentials.describe(refs))
  } catch {
    return {}
  }
}

export function AdvancedModelsPage({
  api,
  describe,
  configForms,
  settingsSchema,
  notify,
}: AdvancedModelsPageProps) {
  const { t } = useI18n()
  const [state, setState] = useState<PageData>({
    status: 'loading',
    writable: true,
    rows: [],
    namespace: undefined,
    officialNamespace: undefined,
    accountNamespace: undefined,
    credentialChecks: {},
    error: '',
  })
  const [refreshing, setRefreshing] = useState(false)
  const [createMode, setCreateMode] = useState<'builtin' | 'custom'>()
  const hasLoadedRef = useRef(false)
  const requestRef = useRef(0)

  const load = useCallback(async () => {
    const requestId = ++requestRef.current
    const snapshot = describe.getSnapshot()
    if (snapshot.view === undefined) {
      if (!hasLoadedRef.current) {
        setState((current) => ({
          ...current,
          status: snapshot.error !== null ? 'error' : 'loading',
          error: snapshot.error ?? '',
        }))
      }
      return
    }

    const namespace = namespaceView(describe, SETTINGS_NS)
    const officialNamespace = namespaceView(describe, OFFICIAL_NS)
    const accountNamespace = namespaceView(describe, ACCOUNT_NS)
    const writable = snapshot.view.writable === true

    setRefreshing(true)
    try {
      let rows: ProviderRow[] = []
      let credentialChecks: Record<string, CredentialInfo> = {}

      if (namespace) {
        const providerList = valueOf(await api.llm.providers())
        const piAiEntries = providerList.filter(
          (entry) => entry.settingsNs === SETTINGS_NS,
        )
        rows = piAiEntries.map((entry) => ({
          ...entry,
          settingsPath: [...entry.settingsPath],
          userAdded: hasUserProfile(namespace, [...entry.settingsPath]),
        }))

        const refs = new Set<string>()
        for (const row of rows) {
          for (const name of row.nativeAuth?.env ?? []) refs.add(name)
          const named = at(namespace.user, [...row.settingsPath, 'apiKeyEnv'])
          if (typeof named === 'string' && named.length > 0) refs.add(named)
        }
        credentialChecks = await fetchCredentialChecks(api, [...refs])
      }

      const officialKey = officialNamespace?.value
      const officialRef =
        isObject(officialKey) && typeof officialKey.apiKeyEnv === 'string'
          ? officialKey.apiKeyEnv
          : 'DEEPSEEK_API_KEY'
      if (officialNamespace) {
        const extra = await fetchCredentialChecks(api, [officialRef])
        credentialChecks = { ...credentialChecks, ...extra }
      }

      if (requestId !== requestRef.current) return
      hasLoadedRef.current = true
      setState({
        status: 'ready',
        writable,
        rows,
        namespace,
        officialNamespace,
        accountNamespace,
        credentialChecks,
        error: '',
      })
    } catch (error) {
      if (requestId !== requestRef.current) return
      if (!hasLoadedRef.current) {
        setState((current) => ({
          ...current,
          status: 'error',
          error: responseMessage(error),
        }))
      } else {
        setState((current) => ({
          ...current,
          error: responseMessage(error),
        }))
      }
    } finally {
      if (requestId === requestRef.current) setRefreshing(false)
    }
  }, [api, describe])

  useEffect(() => {
    ensureDescribe(describe)
    void load()
    return describe.subscribe(() => {
      void load()
    })
  }, [describe, load])

  const reload = useCallback(async () => {
    await describe.ensure({ refresh: true })
    await load()
  }, [describe, load])

  const retry = () => {
    void describe.ensure({ refresh: true }).then(() => load())
  }

  const openBuiltin = () => {
    setCreateMode('builtin')
  }
  const openCustom = () => {
    setCreateMode('custom')
  }

  const { rows, namespace, officialNamespace, accountNamespace } = state
  const builtInRows = rows.filter((row) => !row.declared)
  const customRows = rows.filter((row) => row.declared === true)
  const hasOfficialGroup = Boolean(officialNamespace || accountNamespace)

  const configuredCredentials = Object.values(state.credentialChecks).filter(
    (info) => info.configured === true,
  ).length
  let customModels = 0
  if (namespace && isObject(namespace.user)) {
    for (const row of rows) {
      const models = at(namespace.user, [...row.settingsPath, 'models'])
      if (Array.isArray(models)) customModels += models.length
    }
  }
  const officialModels = at(officialNamespace?.user, ['models'])
  if (Array.isArray(officialModels)) customModels += officialModels.length

  const providerCount =
    rows.length + (officialNamespace ? 1 : 0) + (accountNamespace ? 1 : 0)

  const canAdd = state.writable && namespace !== undefined

  return (
    <div className="dsh-ma-root">
      <SummaryStrip
        ariaLabel={t('summary.label')}
        items={[
          { label: t('summary.providers'), value: providerCount },
          { label: t('summary.credentials'), value: configuredCredentials },
          { label: t('summary.models'), value: customModels },
        ]}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              loading={refreshing}
              icon={<IconRefresh size={14} />}
              onClick={() => void load()}
            >
              {t('action.refresh')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<IconPlus size={14} />}
              disabled={!canAdd || state.status !== 'ready'}
              onClick={openBuiltin}
            >
              {t('action.addBuiltIn')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<IconPlus size={14} />}
              disabled={!canAdd || state.status !== 'ready'}
              onClick={openCustom}
            >
              {t('action.addCustom')}
            </Button>
          </>
        }
      />

      {state.status === 'ready' && !state.writable ? (
        <Banner variant="warn" description={t('readOnly')} />
      ) : null}

      {state.status === 'loading' ? (
        <SkeletonList rows={5} ariaLabel={t('skeleton.label')} />
      ) : null}

      {state.status === 'error' ? (
        <Banner
          variant="error"
          title={t('error.title')}
          description={state.error || t('error.description')}
          actions={
            <Button variant="secondary" size="sm" onClick={retry}>
              {t('error.retry')}
            </Button>
          }
        />
      ) : null}

      {state.status === 'ready' && state.error ? (
        <Banner
          variant="error"
          description={state.error}
          actions={
            <Button variant="secondary" size="sm" onClick={retry}>
              {t('error.retry')}
            </Button>
          }
        />
      ) : null}

      {state.status === 'ready' && !hasOfficialGroup && rows.length === 0 ? (
        <EmptyState
          icon={<IconLayers size={20} />}
          title={t('emptyState.title')}
          description={t('emptyState.description')}
          action={
            <div className="dsh-ma-model-actions">
              {namespace ? (
                <Button variant="secondary" onClick={openBuiltin}>
                  {t('action.addBuiltIn')}
                </Button>
              ) : null}
              {namespace ? (
                <Button variant="primary" onClick={openCustom}>
                  {t('emptyState.action')}
                </Button>
              ) : null}
            </div>
          }
        />
      ) : null}

      {state.status === 'ready' && hasOfficialGroup ? (
        <section className="dsh-ma-group">
          <SectionHeader
            title={t('group.official')}
            count={(officialNamespace ? 1 : 0) + (accountNamespace ? 1 : 0)}
            description={t('official.description')}
          />
          <ListShell>
            {officialNamespace ? (
              <OfficialProviderEditor
                namespace={officialNamespace}
                builtInCatalog={schemaDefault(
                  settingsSchema,
                  officialNamespace,
                  ['models'],
                )}
                api={api}
                form={configForms.get(OFFICIAL_NS)}
                writable={state.writable}
                reload={reload}
                {...(notify ? { notify } : {})}
              />
            ) : null}
            {accountNamespace ? (
              <AccountProviderEditor
                namespace={accountNamespace}
                api={api}
                form={configForms.get(ACCOUNT_NS)}
                writable={state.writable}
                reload={reload}
                {...(notify ? { notify } : {})}
              />
            ) : null}
          </ListShell>
        </section>
      ) : null}

      {state.status === 'ready' && namespace && builtInRows.length > 0 ? (
        <section className="dsh-ma-group">
          <SectionHeader
            title={t('group.builtIn')}
            count={builtInRows.length}
          />
          <ListShell>
            {builtInRows.map((row) => (
              <ProviderEditor
                key={row.provider}
                row={row}
                api={api}
                namespace={namespace}
                schema={settingsSchema}
                form={configForms.get(SETTINGS_NS)}
                writable={state.writable}
                reload={reload}
                {...(notify ? { notify } : {})}
              />
            ))}
          </ListShell>
        </section>
      ) : null}

      {state.status === 'ready' && namespace && customRows.length > 0 ? (
        <section className="dsh-ma-group">
          <SectionHeader title={t('group.custom')} count={customRows.length} />
          <ListShell>
            {customRows.map((row) => (
              <ProviderEditor
                key={row.provider}
                row={row}
                api={api}
                namespace={namespace}
                schema={settingsSchema}
                form={configForms.get(SETTINGS_NS)}
                writable={state.writable}
                reload={reload}
                {...(notify ? { notify } : {})}
              />
            ))}
          </ListShell>
        </section>
      ) : null}

      {createMode === 'builtin' && namespace ? (
        <AddBuiltInProvider
          rows={rows}
          form={configForms.get(SETTINGS_NS)}
          writable={state.writable}
          reload={reload}
          close={() => setCreateMode(undefined)}
          {...(notify ? { notify } : {})}
        />
      ) : null}
      {createMode === 'custom' && namespace ? (
        <CreateCustomProvider
          rows={rows}
          form={configForms.get(SETTINGS_NS)}
          writable={state.writable}
          schema={settingsSchema}
          view={namespace}
          api={api}
          reload={reload}
          close={() => setCreateMode(undefined)}
          {...(notify ? { notify } : {})}
        />
      ) : null}
    </div>
  )
}
