import { useEffect, useState } from 'react'
import { ACCOUNT_NS } from '../constants.ts'
import { commit, outcomeMessage } from '../commit.ts'
import { planReplace } from '../plan.ts'
import { useI18n } from '../i18n.tsx'
import type {
  AccountProfile,
  ModelApi,
  SettingsNamespaceView,
} from '../types.ts'
import type { ConfigForm } from '../settings.ts'
import {
  Badge,
  Banner,
  ChangeBar,
  Field,
  ListDrawer,
  ListRow,
} from '../ui/index.ts'
import { ModelList, OFFICIAL_MODEL_FIELDS } from '../models/index.ts'
import { clone, setIn } from '../utils.ts'
import { validateAccountProfile } from '../validation.ts'
import { DeepSeekProtocolFields } from './deepseek-shared.tsx'

export interface AccountProviderEditorProps {
  namespace: SettingsNamespaceView
  api: ModelApi
  form: ConfigForm
  writable: boolean
  reload: () => unknown
  notify?: (text: string, success?: boolean) => void
}

export function AccountProviderEditor({
  namespace,
  api,
  form,
  writable,
  reload,
  notify,
}: AccountProviderEditorProps) {
  const { t } = useI18n()
  const initial = clone(namespace.value || {}) as AccountProfile
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(initial)
  const [baseline, setBaseline] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  useEffect(() => {
    const next = clone(namespace.value || {}) as AccountProfile
    setDraft(next)
    setBaseline(next)
  }, [namespace.revision])

  const setField = (field: string, value: unknown) => {
    setFailure('')
    setDraft((current) => setIn(current, field, value))
  }

  const ops = planReplace([], baseline, draft)
  const dirty = ops.length > 0
  const readOnly = !writable || busy

  const save = async () => {
    const errors = validateAccountProfile(draft, { t })
    if (errors.length > 0) {
      setFailure(errors[0])
      return
    }
    setBusy(true)
    setFailure('')
    const outcome = await commit({ form, ops, api, reload })
    const message = outcomeMessage(outcome, t)
    if (message !== undefined) setFailure(message)
    else notify?.(t('toast.saved'), true)
    setBusy(false)
  }

  return (
    <>
      <ListRow
        interactive
        expanded={open}
        onToggle={() => setOpen((value) => !value)}
        expandLabel={t('account.title')}
        title={t('account.title')}
        badge={
          <>
            <Badge variant="info">{t('account.authBadge')}</Badge>
            {dirty ? (
              <Badge variant="warn">{t('changeBar.label')}</Badge>
            ) : null}
          </>
        }
        meta={ACCOUNT_NS}
      />
      <ListDrawer open={open}>
        <div className="dsh-ma-provider-form" data-settings-ns={ACCOUNT_NS}>
          <Banner
            variant="info"
            title={t('account.authTitle')}
            description={t('account.authReadOnly')}
          />

          <DeepSeekProtocolFields
            draft={draft}
            onSet={setField}
            disabled={readOnly}
          />

          <div className="dsh-ma-group">
            <h4 className="dsh-ma-group-title">{t('group.accountCatalog')}</h4>
            <p className="dsh-ma-group-hint">
              {t('account.catalogDescription')}
            </p>
            <Field
              label={t('field.modelOverrides')}
              hint={t('account.modelOverridesDescription')}
              full
            >
              <ModelList
                value={draft.modelOverrides}
                shape="record"
                fields={OFFICIAL_MODEL_FIELDS}
                addKey="account.addOverride"
                disabled={readOnly}
                onChange={(next) =>
                  setField('modelOverrides', Array.isArray(next) ? {} : next)
                }
              />
            </Field>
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
              setFailure('')
            }}
            onSave={() => void save()}
          />
        </div>
      </ListDrawer>
    </>
  )
}
