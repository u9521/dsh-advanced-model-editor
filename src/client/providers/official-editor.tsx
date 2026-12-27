import { useEffect, useState } from 'react'
import { OFFICIAL_NS } from '../constants.ts'
import { commit, outcomeMessage } from '../commit.ts'
import { listingStateFor, restoreDefaultOps } from '../listing.ts'
import { planReplace } from '../plan.ts'
import { useI18n } from '../i18n.tsx'
import type {
  ModelApi,
  OfficialProfile,
  SettingsNamespaceView,
} from '../types.ts'
import type { ConfigForm } from '../settings.ts'
import {
  Badge,
  Banner,
  Button,
  ChangeBar,
  Field,
  Input,
  ListDrawer,
  ListRow,
} from '../ui/index.ts'
import { ModelList, OFFICIAL_MODEL_FIELDS } from '../models/index.ts'
import { clone, deriveKeyRef, setIn } from '../utils.ts'
import { validateOfficialProfile } from '../validation.ts'
import { CredentialField } from './credential-field.tsx'
import { DeepSeekProtocolFields } from './deepseek-shared.tsx'

export interface OfficialProviderEditorProps {
  namespace: SettingsNamespaceView
  builtInCatalog: unknown
  api: ModelApi
  form: ConfigForm
  writable: boolean
  reload: () => unknown
  notify?: (text: string, success?: boolean) => void
}

export function OfficialProviderEditor({
  namespace,
  builtInCatalog,
  api,
  form,
  writable,
  reload,
  notify,
}: OfficialProviderEditorProps) {
  const { t } = useI18n()
  const initial = clone(namespace.value || {}) as OfficialProfile
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(initial)
  const [baseline, setBaseline] = useState(initial)
  const [keyDraft, setKeyDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  useEffect(() => {
    const next = clone(namespace.value || {}) as OfficialProfile
    setDraft(next)
    setBaseline(next)
    setKeyDraft('')
  }, [namespace.revision])

  const setField = (field: string, value: unknown) => {
    setFailure('')
    setDraft((current) => setIn(current, field, value))
  }

  const keyRef = draft.apiKeyEnv || deriveKeyRef('deepseek')
  const keyValue = keyDraft.trim()
  const ops = planReplace([], baseline, draft)
  if (keyValue && !draft.apiKeyEnv) {
    ops.push({ op: 'set', path: ['apiKeyEnv'], value: keyRef })
  }
  const dirty = ops.length > 0 || keyValue.length > 0
  const readOnly = !writable || busy

  const listing = listingStateFor(namespace, draft.baseURL, builtInCatalog)

  const save = async () => {
    const candidate = {
      ...draft,
      ...(keyValue && !draft.apiKeyEnv ? { apiKeyEnv: keyRef } : {}),
    }
    const errors = validateOfficialProfile(candidate, { t })
    if (errors.length > 0) {
      setFailure(errors[0])
      return
    }
    setBusy(true)
    setFailure('')
    const outcome = await commit({
      form,
      ops,
      api,
      ...(keyValue ? { credential: { ref: keyRef, value: keyValue } } : {}),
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

  const restore = async () => {
    setBusy(true)
    setFailure('')
    const outcome = await commit({
      form,
      ops: restoreDefaultOps([]),
      api,
      reload,
    })
    const message = outcomeMessage(outcome, t)
    if (message !== undefined) {
      setFailure(message)
      notify?.(t('toast.restoreFailed'), false)
    } else {
      notify?.(t('toast.defaultsRestored'), true)
    }
    setBusy(false)
  }

  return (
    <>
      <ListRow
        interactive
        expanded={open}
        onToggle={() => setOpen((value) => !value)}
        expandLabel={t('official.title')}
        title={t('official.title')}
        badge={
          <>
            <Badge variant="neutral">{t('official.fixed')}</Badge>
            {dirty ? (
              <Badge variant="warn">{t('changeBar.label')}</Badge>
            ) : null}
          </>
        }
        meta={OFFICIAL_NS}
      />
      <ListDrawer open={open}>
        <div className="dsh-ma-provider-form" data-settings-ns={OFFICIAL_NS}>
          <DeepSeekProtocolFields
            draft={draft}
            onSet={setField}
            disabled={readOnly}
            connectionExtra={
              <>
                <CredentialField
                  api={api}
                  keyRef={keyRef}
                  revision={namespace.revision}
                  value={keyDraft}
                  disabled={readOnly}
                  hasNamedRef={
                    typeof draft.apiKeyEnv === 'string' &&
                    draft.apiKeyEnv.length > 0
                  }
                  onChange={setKeyDraft}
                />
                <Field label={t('field.apiKeyEnv')}>
                  <Input
                    mono
                    value={draft.apiKeyEnv ?? ''}
                    disabled={readOnly}
                    placeholder={t('placeholder.apiKeyEnv')}
                    onChange={(event) =>
                      setField(
                        'apiKeyEnv',
                        event.target.value === ''
                          ? undefined
                          : event.target.value,
                      )
                    }
                  />
                </Field>
              </>
            }
          />

          <div className="dsh-ma-group">
            <h4 className="dsh-ma-group-title">{t('group.models')}</h4>
            <Banner
              variant={listing === 'customized' ? 'warn' : 'info'}
              title={t('listing.title')}
              description={t('listing.' + listing)}
              actions={
                listing === 'customized' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={readOnly}
                    onClick={() => void restore()}
                  >
                    {t('listing.restore')}
                  </Button>
                ) : undefined
              }
            />
            <ModelList
              value={draft.models}
              shape="array"
              fields={OFFICIAL_MODEL_FIELDS}
              disabled={readOnly}
              onChange={(next) =>
                setField('models', Array.isArray(next) ? next : [])
              }
            />
          </div>

          {failure ? <Banner variant="error" title={failure} /> : null}
          <ChangeBar
            visible={dirty}
            count={ops.length}
            busy={busy}
            label={t('changeBar.label')}
            discardLabel={t('changeBar.discard')}
            saveLabel={t('changeBar.save')}
            regionLabel={t('changeBar.label')}
            onDiscard={() => {
              setDraft(clone(baseline))
              setKeyDraft('')
              setFailure('')
            }}
            onSave={() => void save()}
          />
        </div>
      </ListDrawer>
    </>
  )
}
