import { useState } from 'react'
import { conflictMessage, writeOps, type ConfigForm } from '../settings.ts'
import { useI18n } from '../i18n.tsx'
import type { ProviderRow } from '../types.ts'
import { responseMessage } from '../utils.ts'
import {
  Banner,
  Button,
  EmptyState,
  Field,
  IconLayers,
  Modal,
  Select,
} from '../ui/index.ts'

export interface AddBuiltInProviderProps {
  rows: ProviderRow[]
  form: ConfigForm
  writable: boolean
  reload: () => unknown
  close: () => void
  notify?: (text: string, success?: boolean) => void
}

export function AddBuiltInProvider({
  rows,
  form,
  writable,
  reload,
  close,
  notify,
}: AddBuiltInProviderProps) {
  const { t } = useI18n()
  const available = rows.filter(
    (row) => !row.declared && row.userAdded !== true,
  )
  const [provider, setProvider] = useState(available[0]?.provider || '')
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const selected = available.find((row) => row.provider === provider)
  const disabled = !writable || busy

  const submit = async () => {
    if (!selected) {
      setFailure(t('validation.noBuiltIn'))
      return
    }
    setBusy(true)
    setFailure('')
    try {
      const accepted = await writeOps(form, [
        {
          op: 'set',
          path: [...selected.settingsPath],
          value: {},
        },
      ])
      if (!accepted) {
        setFailure(conflictMessage(t))
        return
      }
      await reload()
      notify?.(t('toast.providerAdded'), true)
      close()
    } catch (error) {
      setFailure(responseMessage(error))
      notify?.(t('toast.addFailed'), false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open
      onClose={close}
      size="md"
      busy={busy}
      dismissible={!busy}
      title={t('builtin.title')}
      closeLabel={t('close')}
      footer={
        <>
          <Button variant="secondary" disabled={busy} onClick={close}>
            {t('action.cancel')}
          </Button>
          <Button
            variant="primary"
            loading={busy}
            disabled={!writable || !selected}
            onClick={() => void submit()}
          >
            {busy ? t('action.adding') : t('action.addProvider')}
          </Button>
        </>
      }
    >
      {available.length === 0 ? (
        <EmptyState
          icon={<IconLayers size={20} />}
          title={t('noBuiltIn')}
          description={t('validation.noBuiltIn')}
        />
      ) : (
        <Field label={t('field.builtInProvider')}>
          <Select
            value={selected?.provider ?? provider}
            disabled={disabled}
            onChange={(event) => setProvider(event.target.value)}
          >
            {available.map((row) => (
              <option key={row.provider} value={row.provider}>
                {row.displayName}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {failure ? <Banner variant="error" title={failure} /> : null}
    </Modal>
  )
}
