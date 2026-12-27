import { useState } from 'react'
import { GEMINI_PROTOCOL, SETTINGS_NS } from '../constants.ts'
import { protocolChoices } from '../choices.ts'
import { ProtocolSelect, TextInput } from '../controls/index.ts'
import { ModelList, PI_AI_MODEL_FIELDS } from '../models/index.ts'
import { stripModelCompat } from '../state.ts'
import {
  conflictMessage,
  writeOps,
  type ConfigForm,
  type SettingsNamespaceView,
  type SettingsSchemaService,
} from '../settings.ts'
import { useI18n } from '../i18n.tsx'
import type {
  ModelApi,
  ModelProfile,
  Protocol,
  ProviderProfile,
  ProviderRow,
} from '../types.ts'
import { responseMessage } from '../utils.ts'
import { validateProfile } from '../validation.ts'
import {
  Banner,
  Button,
  Field as UiField,
  FormGrid,
  Modal,
} from '../ui/index.ts'

export interface CreateCustomProviderProps {
  rows: ProviderRow[]
  form: ConfigForm
  writable: boolean
  schema: SettingsSchemaService
  view?: SettingsNamespaceView
  api?: ModelApi
  reload: () => unknown
  close: () => void
  notify?: (text: string, success?: boolean) => void
}

export function CreateCustomProvider({
  rows,
  form,
  writable,
  schema,
  view,
  api,
  reload,
  close,
  notify,
}: CreateCustomProviderProps) {
  const { t } = useI18n()
  const derivedProtocols = protocolChoices(schema, view)
  const initialProtocol = derivedProtocols[0] ?? 'openai-completions'
  const [route, setRoute] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [protocol, setProtocol] = useState(initialProtocol)
  const [baseURL, setBaseURL] = useState('')
  const [catalog, setCatalog] = useState<ModelProfile[]>([{ id: '' }])
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const disabled = !writable || busy

  const submit = async () => {
    const profile: ProviderProfile = stripModelCompat(
      {
        api: protocol as Protocol,
        baseURL,
        models: catalog,
      },
      protocol,
    )
    if (displayName.trim()) profile.displayName = displayName.trim()
    const errors = [
      ...(/^[a-z][a-z0-9-]*$/.test(route) ? [] : [t('validation.route')]),
      ...(rows.some((row) => row.provider === route)
        ? [t('validation.duplicateProvider')]
        : []),
      ...validateProfile(profile, { schema, ...(view ? { view } : {}), t }),
    ]
    if (errors.length > 0) {
      setFailure(errors[0])
      return
    }
    setBusy(true)
    setFailure('')
    try {
      const accepted = await writeOps(form, [
        {
          op: 'set',
          path: ['providers', route],
          value: profile,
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
      title={t('custom.title')}
      closeLabel={t('close')}
      footer={
        <>
          <Button variant="secondary" disabled={busy} onClick={close}>
            {t('action.cancel')}
          </Button>
          <Button
            variant="primary"
            loading={busy}
            disabled={disabled}
            onClick={() => void submit()}
          >
            {busy ? t('action.creating') : t('action.createProvider')}
          </Button>
        </>
      }
    >
      <FormGrid columns={2}>
        <UiField label={t('field.routeId')} required>
          <TextInput
            value={route}
            disabled={disabled}
            mono
            placeholder={t('placeholder.providerId')}
            onChange={(value) => setRoute(String(value ?? ''))}
          />
        </UiField>
        <UiField label={t('field.displayName')}>
          <TextInput
            value={displayName}
            disabled={disabled}
            placeholder={t('placeholder.displayName')}
            onChange={(value) => setDisplayName(String(value ?? ''))}
          />
        </UiField>
        <UiField label={t('field.api')}>
          <ProtocolSelect
            schema={schema}
            view={view}
            value={protocol}
            disabled={disabled}
            onChange={(value) => setProtocol(value ?? initialProtocol)}
          />
        </UiField>
        <UiField label={t('field.baseURL')}>
          <TextInput
            value={baseURL}
            disabled={disabled}
            mono
            placeholder={
              protocol === GEMINI_PROTOCOL
                ? t('placeholder.baseURLGemini')
                : t('placeholder.baseURL')
            }
            onChange={(value) => setBaseURL(String(value ?? ''))}
          />
        </UiField>
        <UiField label={t('field.models')} full>
          <ModelList
            value={catalog}
            shape="array"
            fields={PI_AI_MODEL_FIELDS}
            disabled={disabled}
            api={protocol}
            {...(api
              ? {
                  probe: {
                    clientApi: api,
                    settingsNs: SETTINGS_NS,
                    ...(route ? { provider: route } : {}),
                    ...(baseURL ? { baseURL } : {}),
                    api: protocol,
                  },
                }
              : {})}
            onChange={(value) => setCatalog(Array.isArray(value) ? value : [])}
          />
        </UiField>
      </FormGrid>
      {failure ? <Banner variant="error" title={failure} /> : null}
    </Modal>
  )
}
