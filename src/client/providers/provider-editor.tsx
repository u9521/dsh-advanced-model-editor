import { useEffect, useState, type ReactNode } from 'react'
import {
  BUDGET_LEVELS,
  CACHE_RETENTIONS,
  DEFAULT_PROTOCOL,
  PROTOCOLS,
  SETTINGS_NS,
  TRANSPORTS,
} from '../constants.ts'
import {
  profileFieldChoices,
  protocolChoices,
  reasoningLevelChoices,
} from '../choices.ts'
import { commit, outcomeMessage, removeProfile } from '../commit.ts'
import { planSave } from '../plan.ts'
import { initialEditorState } from '../state.ts'
import { useI18n } from '../i18n.tsx'
import type { SettingsSchemaService } from '../settings.ts'
import type { ConfigForm } from '../settings.ts'
import type {
  BudgetLevel,
  ModelApi,
  ProviderProfile,
  ProviderRow,
  SettingsNamespaceView,
} from '../types.ts'
import { clone, deriveKeyRef, isObject, setIn } from '../utils.ts'
import { validateProfile } from '../validation.ts'
import {
  CapacityInput,
  CompatEditor,
  KeyValueList,
  Modalities,
  RetryPolicy,
  Select,
  TextInput,
} from '../controls/index.ts'
import { OverrideField } from '../controls/field.tsx'
import { ModelList, PI_AI_MODEL_FIELDS } from '../models/index.ts'
import {
  Banner,
  ChangeBar,
  ConfirmDialog,
  Field,
  FormGrid,
  IconButton,
  IconTrash,
  ListDrawer,
  ListRow,
} from '../ui/index.ts'
import { Badge } from '../ui/index.ts'
import { CredentialField } from './credential-field.tsx'

export interface ProviderEditorProps {
  row: ProviderRow
  api: ModelApi
  namespace: SettingsNamespaceView
  schema: SettingsSchemaService
  form: ConfigForm
  writable: boolean
  reload: () => unknown
  notify?: (text: string, success?: boolean) => void
}

function inheritedEndpoint(row: ProviderRow): string | undefined {
  if (row.defaultBaseURL !== undefined) return row.defaultBaseURL
  if (row.baseURLEnv !== undefined && row.baseURLEnv.length > 0) {
    return row.baseURLEnv.map((name) => '$' + '{' + name + '}').join(' / ')
  }
  return undefined
}

export function ProviderEditor({
  row,
  api,
  namespace,
  schema,
  form,
  writable,
  reload,
  notify,
}: ProviderEditorProps) {
  const { t } = useI18n()
  const chosen = profileFieldChoices(schema, namespace)
  const protocolList = protocolChoices(schema, namespace)
  const protocols = protocolList.length > 0 ? protocolList : PROTOCOLS
  const levels = reasoningLevelChoices(schema, namespace)

  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<ProviderProfile>(
    () => initialEditorState(namespace, row.settingsPath, chosen).profile,
  )
  const [explicit, setExplicit] = useState<Record<string, boolean>>(
    () => initialEditorState(namespace, row.settingsPath, chosen).explicit,
  )
  const [baseline, setBaseline] = useState(() =>
    initialEditorState(namespace, row.settingsPath, chosen),
  )
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [keyDraft, setKeyDraft] = useState('')

  useEffect(() => {
    const next = initialEditorState(namespace, row.settingsPath, chosen)
    setDraft(next.profile)
    setExplicit(next.explicit)
    setBaseline(next)
    setKeyDraft('')
  }, [namespace.revision, row.provider])

  const readOnly = !writable || busy || deleting
  const keyRef =
    typeof draft.apiKeyEnv === 'string' && draft.apiKeyEnv
      ? draft.apiKeyEnv
      : deriveKeyRef(row.provider)
  const keyValue = keyDraft.trim()

  const read = (name: string): unknown =>
    (draft as unknown as Record<string, unknown>)[name]

  const setField = (field: string, value: unknown) => {
    setFailure('')
    setDraft((current) => setIn(current, field, value))
    setExplicit((current) => ({ ...current, [field]: true }))
  }

  const field = (name: string, child: ReactNode, wide = false) => (
    <OverrideField
      key={name}
      label={t('field.' + name)}
      full={wide}
      overridden={explicit[name] === true}
      readOnly={readOnly}
      onOverrideChange={(enabled) =>
        setExplicit((current) => ({ ...current, [name]: enabled }))
      }
    >
      {child}
    </OverrideField>
  )

  const plan = planSave({
    row,
    draft,
    baseline,
    explicit,
    keyValue,
    keyRef,
    chosen,
  })
  const dirty = plan.ops.length > 0 || plan.credential !== undefined

  const save = async () => {
    const errors = validateProfile(plan.profile, {
      schema,
      view: namespace,
      t,
    })
    if (errors.length > 0) {
      setFailure(errors[0])
      return
    }
    setBusy(true)
    setFailure('')
    const outcome = await commit({
      form,
      ops: plan.ops,
      api,
      ...(plan.credential === undefined ? {} : { credential: plan.credential }),
      reload,
    })
    if (outcome.kind === 'written') {
      setKeyDraft('')
      notify?.(t('toast.saved'), true)
    }
    const message = outcomeMessage(outcome, t)
    if (message !== undefined) setFailure(message)
    setBusy(false)
  }

  const remove = async () => {
    setDeleting(true)
    setFailure('')
    const outcome = await removeProfile({
      form,
      api,
      path: row.settingsPath,
      ...(typeof draft.apiKeyEnv === 'string' && draft.apiKeyEnv
        ? { credentialRef: draft.apiKeyEnv }
        : {}),
      reload,
    })
    setDeleting(false)
    const message = outcomeMessage(outcome, t)
    if (message !== undefined) {
      setFailure(message)
      setOpen(true)
      setDeleteConfirm(false)
      notify?.(t('toast.deleteFailed'), false)
    } else {
      setDeleteConfirm(false)
      notify?.(t('toast.providerDeleted'), true)
    }
  }

  const endpointPlaceholder = inheritedEndpoint(row)
  const budgets = isObject(draft.thinkingBudgets)
    ? (draft.thinkingBudgets as Partial<Record<BudgetLevel, number>>)
    : {}
  const canDelete = row.declared === true || row.userAdded === true
  const credentialRef = draft.apiKeyEnv
  const credentialHint = credentialRef
    ? t('confirm.credentialHint', { ref: credentialRef })
    : undefined

  return (
    <>
      <ListRow
        interactive
        expanded={open}
        onToggle={() => setOpen((value) => !value)}
        expandLabel={row.displayName}
        title={row.displayName}
        badge={
          <>
            <Badge variant={row.declared === true ? 'info' : 'neutral'}>
              {t(
                row.declared === true ? 'provider.custom' : 'provider.builtIn',
              )}
            </Badge>
            {row.userAdded ? (
              <Badge variant="outline">{t('provider.userAdded')}</Badge>
            ) : null}
            {dirty ? (
              <Badge variant="warn">{t('changeBar.label')}</Badge>
            ) : null}
          </>
        }
        meta={
          <span className="dsh-ma-mono">
            {row.provider}
            {row.defaultBaseURL ? ' · ' + row.defaultBaseURL : ''}
          </span>
        }
        actions={
          canDelete ? (
            <IconButton
              danger
              icon={<IconTrash size={14} />}
              disabled={readOnly}
              title={t('action.delete')}
              aria-label={t('action.delete')}
              onClick={() => setDeleteConfirm(true)}
            />
          ) : undefined
        }
      />

      <ListDrawer open={open}>
        <div className="dsh-ma-provider-form" data-settings-ns={SETTINGS_NS}>
          {row.error ? (
            <Banner
              variant="error"
              title={t('error.title')}
              description={row.error}
            />
          ) : null}

          <div className="dsh-ma-group">
            <h4 className="dsh-ma-group-title">{t('group.connection')}</h4>
            <FormGrid columns={2}>
              {field(
                'displayName',
                <TextInput
                  value={
                    typeof read('displayName') === 'string'
                      ? String(read('displayName'))
                      : undefined
                  }
                  disabled={!explicit.displayName || readOnly}
                  placeholder={t('placeholder.displayName')}
                  onChange={(value) => setField('displayName', value)}
                />,
              )}
              {field(
                'apiKeyEnv',
                <TextInput
                  mono
                  value={
                    typeof read('apiKeyEnv') === 'string'
                      ? String(read('apiKeyEnv'))
                      : undefined
                  }
                  disabled={!explicit.apiKeyEnv || readOnly}
                  placeholder={t('placeholder.credentialRef')}
                  onChange={(value) => setField('apiKeyEnv', value)}
                />,
              )}
              <CredentialField
                api={api}
                keyRef={keyRef}
                revision={namespace.revision}
                value={keyDraft}
                disabled={readOnly}
                nativeAuth={row.nativeAuth}
                credentialChecks={row.credentialChecks}
                hasNamedRef={
                  typeof draft.apiKeyEnv === 'string' &&
                  draft.apiKeyEnv.length > 0
                }
                onChange={setKeyDraft}
              />
              {field(
                'api',
                <Select
                  value={draft.api ?? DEFAULT_PROTOCOL}
                  choices={[...protocols]}
                  choiceKeyPrefix="controls.protocol"
                  allowUnset={false}
                  disabled={!explicit.api || readOnly}
                  ariaLabel={t('field.api')}
                  onChange={(value) => setField('api', value)}
                />,
              )}
              {field(
                'baseURL',
                <TextInput
                  mono
                  value={
                    typeof read('baseURL') === 'string'
                      ? String(read('baseURL'))
                      : undefined
                  }
                  disabled={!explicit.baseURL || readOnly}
                  placeholder={endpointPlaceholder ?? t('placeholder.baseURL')}
                  onChange={(value) => setField('baseURL', value)}
                />,
                true,
              )}
            </FormGrid>
          </div>

          <div className="dsh-ma-group">
            <h4 className="dsh-ma-group-title">{t('group.capacity')}</h4>
            <FormGrid columns={3}>
              {field(
                'defaultContextWindow',
                <CapacityOrText
                  value={read('defaultContextWindow')}
                  disabled={!explicit.defaultContextWindow || readOnly}
                  placeholder={t('placeholder.defaultContextWindow')}
                  onChange={(v) => setField('defaultContextWindow', v)}
                />,
              )}
              {field(
                'defaultMaxTokens',
                <CapacityOrText
                  value={read('defaultMaxTokens')}
                  disabled={!explicit.defaultMaxTokens || readOnly}
                  placeholder={t('placeholder.defaultMaxTokens')}
                  onChange={(v) => setField('defaultMaxTokens', v)}
                />,
              )}
              {field(
                'defaultInput',
                <Modalities
                  value={
                    Array.isArray(read('defaultInput'))
                      ? (read('defaultInput') as ('text' | 'image')[])
                      : undefined
                  }
                  disabled={!explicit.defaultInput || readOnly}
                  onChange={(value) =>
                    setField(
                      'defaultInput',
                      value.length > 0 ? value : undefined,
                    )
                  }
                />,
              )}
              {field(
                'maxRequestImageBytes',
                <CapacityOrText
                  value={read('maxRequestImageBytes')}
                  disabled={!explicit.maxRequestImageBytes || readOnly}
                  placeholder={t('placeholder.maxRequestImageBytes')}
                  onChange={(v) => setField('maxRequestImageBytes', v)}
                />,
              )}
              {field(
                'requestImagePixelBudget',
                <CapacityOrText
                  value={read('requestImagePixelBudget')}
                  disabled={!explicit.requestImagePixelBudget || readOnly}
                  placeholder={t('placeholder.requestImagePixelBudget')}
                  onChange={(v) => setField('requestImagePixelBudget', v)}
                />,
              )}
              {field(
                'requestImageMaxBytes',
                <CapacityOrText
                  value={read('requestImageMaxBytes')}
                  disabled={!explicit.requestImageMaxBytes || readOnly}
                  placeholder={t('placeholder.requestImageMaxBytes')}
                  onChange={(v) => setField('requestImageMaxBytes', v)}
                />,
              )}
              {field(
                'maxRequestImages',
                <CapacityOrText
                  value={read('maxRequestImages')}
                  disabled={!explicit.maxRequestImages || readOnly}
                  placeholder={t('placeholder.maxRequestImages')}
                  onChange={(v) => setField('maxRequestImages', v)}
                />,
              )}
              {field(
                'imageOffloadCountQuantum',
                <CapacityOrText
                  value={read('imageOffloadCountQuantum')}
                  disabled={!explicit.imageOffloadCountQuantum || readOnly}
                  placeholder={t('placeholder.imageOffloadCountQuantum')}
                  onChange={(v) => setField('imageOffloadCountQuantum', v)}
                />,
              )}
              {field(
                'requestImageBudgetCount',
                <CapacityOrText
                  value={read('requestImageBudgetCount')}
                  disabled={!explicit.requestImageBudgetCount || readOnly}
                  placeholder={t('placeholder.requestImageBudgetCount')}
                  onChange={(v) => setField('requestImageBudgetCount', v)}
                />,
              )}
              {field(
                'requestImageMaxDimension',
                <CapacityOrText
                  value={read('requestImageMaxDimension')}
                  disabled={!explicit.requestImageMaxDimension || readOnly}
                  placeholder={t('placeholder.requestImageMaxDimension')}
                  onChange={(v) => setField('requestImageMaxDimension', v)}
                />,
              )}
            </FormGrid>
          </div>

          <div className="dsh-ma-group">
            <h4 className="dsh-ma-group-title">{t('group.reasoning')}</h4>
            <FormGrid columns={2}>
              {field(
                'reasoning',
                <Select
                  value={
                    typeof read('reasoning') === 'string'
                      ? String(read('reasoning'))
                      : undefined
                  }
                  choices={[...levels]}
                  choiceKeyPrefix="controls.reasoningLevel"
                  disabled={!explicit.reasoning || readOnly}
                  onChange={(value) => setField('reasoning', value)}
                />,
              )}
              {field(
                'cacheRetention',
                <Select
                  value={
                    typeof read('cacheRetention') === 'string'
                      ? String(read('cacheRetention'))
                      : undefined
                  }
                  choices={[...CACHE_RETENTIONS]}
                  choiceKeyPrefix="option.cache"
                  disabled={!explicit.cacheRetention || readOnly}
                  onChange={(value) => setField('cacheRetention', value)}
                />,
              )}
              {field(
                'thinkingBudgets',
                <div className="dsh-ma-budgets">
                  {BUDGET_LEVELS.map((level) => (
                    <Field key={level} label={t('option.thinking.' + level)}>
                      <TextInput
                        type="number"
                        min={0}
                        step={1}
                        value={budgets[level]}
                        disabled={!explicit.thinkingBudgets || readOnly}
                        onChange={(value) => {
                          const next: Record<string, number> = { ...budgets }
                          if (typeof value !== 'number') delete next[level]
                          else next[level] = value
                          setField('thinkingBudgets', next)
                        }}
                      />
                    </Field>
                  ))}
                </div>,
                true,
              )}
              {field(
                'compat',
                <CompatEditor
                  value={draft.compat}
                  api={draft.api}
                  titleKey="field.compat"
                  disabled={!explicit.compat || readOnly}
                  onChange={(value) => setField('compat', value)}
                />,
                true,
              )}
            </FormGrid>
          </div>

          <div className="dsh-ma-group">
            <h4 className="dsh-ma-group-title">{t('group.transport')}</h4>
            <FormGrid columns={2}>
              {field(
                'transport',
                <Select
                  value={
                    typeof read('transport') === 'string'
                      ? String(read('transport'))
                      : undefined
                  }
                  choices={[...TRANSPORTS]}
                  choiceKeyPrefix="option.transport"
                  disabled={!explicit.transport || readOnly}
                  onChange={(value) => setField('transport', value)}
                />,
              )}
              {(
                [
                  'timeoutMs',
                  'websocketConnectTimeoutMs',
                  'streamIdleTimeoutMs',
                ] as const
              ).map((name) =>
                field(
                  name,
                  <TextInput
                    type="number"
                    min={name === 'streamIdleTimeoutMs' ? 1 : 0}
                    value={
                      typeof read(name) === 'number'
                        ? (read(name) as number)
                        : undefined
                    }
                    disabled={!explicit[name] || readOnly}
                    onChange={(value) => setField(name, value)}
                  />,
                ),
              )}
            </FormGrid>
          </div>

          <div className="dsh-ma-group">
            {field(
              'headers',
              <KeyValueList
                kind="headers"
                value={draft.headers}
                disabled={!explicit.headers || readOnly}
                onChange={(value) =>
                  setField(
                    'headers',
                    Object.fromEntries(
                      Object.entries(value).map(([k, v]) => [
                        k,
                        v === null ? '' : String(v),
                      ]),
                    ),
                  )
                }
              />,
              true,
            )}
          </div>

          <div className="dsh-ma-group">
            {field(
              'retryPolicy',
              <RetryPolicy
                value={draft.retryPolicy}
                disabled={!explicit.retryPolicy || readOnly}
                onChange={(value) => setField('retryPolicy', value)}
              />,
              true,
            )}
          </div>

          <div className="dsh-ma-group">
            {field(
              'models',
              <ModelList
                value={draft.models}
                shape="array"
                fields={PI_AI_MODEL_FIELDS}
                levels={levels}
                disabled={!explicit.models || readOnly}
                api={draft.api}
                probe={{
                  clientApi: api,
                  settingsNs: SETTINGS_NS,
                  provider: row.provider,
                  ...(draft.baseURL ? { baseURL: draft.baseURL } : {}),
                  ...(draft.api ? { api: draft.api } : {}),
                  ...(keyValue ? { apiKey: keyValue } : {}),
                }}
                onChange={(value) =>
                  setField('models', Array.isArray(value) ? value : [])
                }
              />,
              true,
            )}
          </div>

          {row.declared === true ? null : (
            <div className="dsh-ma-group">
              <h4 className="dsh-ma-group-title">{t('group.overrides')}</h4>
              {explicit.models && explicit.modelOverrides ? (
                <Banner
                  variant="warn"
                  title={t('validation.catalogConflict')}
                />
              ) : null}
              {field(
                'modelOverrides',
                <ModelList
                  shape="record"
                  fields={PI_AI_MODEL_FIELDS}
                  levels={levels}
                  addKey="models.action.addOverride"
                  value={draft.modelOverrides}
                  disabled={
                    !explicit.modelOverrides || explicit.models || readOnly
                  }
                  api={draft.api}
                  onChange={(value) =>
                    setField(
                      'modelOverrides',
                      Array.isArray(value) ? {} : value,
                    )
                  }
                />,
                true,
              )}
            </div>
          )}

          {failure ? <Banner variant="error" title={failure} /> : null}

          <ChangeBar
            visible={dirty}
            count={plan.ops.length}
            busy={busy}
            label={t('changeBar.label')}
            discardLabel={t('changeBar.discard')}
            saveLabel={t('changeBar.save')}
            regionLabel={t('changeBar.label')}
            onDiscard={() => {
              setDraft(clone(baseline.profile))
              setExplicit({ ...baseline.explicit })
              setKeyDraft('')
              setFailure('')
            }}
            onSave={() => void save()}
          />
        </div>
      </ListDrawer>

      <ConfirmDialog
        open={deleteConfirm}
        variant="danger"
        title={t('confirm.deleteTitle')}
        description={t('confirm.deleteDescription')}
        details={[{ label: row.displayName, value: row.provider }]}
        note={credentialHint}
        cancelLabel={t('confirm.cancel')}
        confirmLabel={t('confirm.deleteAction')}
        closeLabel={t('close')}
        busy={deleting}
        onCancel={() => {
          if (!deleting) setDeleteConfirm(false)
        }}
        onConfirm={() => void remove()}
      />
    </>
  )
}

function CapacityOrText({
  value,
  disabled,
  placeholder,
  onChange,
}: {
  value: unknown
  disabled: boolean
  placeholder: string
  onChange: (value: number | undefined) => void
}) {
  return (
    <CapacityInput
      value={typeof value === 'number' ? value : undefined}
      disabled={disabled}
      placeholder={placeholder}
      onChange={(next) => onChange(typeof next === 'number' ? next : undefined)}
    />
  )
}
