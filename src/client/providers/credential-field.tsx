import { useEffect, useMemo, useState } from 'react'
import type { CredentialChecks } from '../credential-status.ts'
import {
  credentialStatus,
  mergeCredentialChecks,
} from '../credential-status.ts'
import { useI18n } from '../i18n.tsx'
import type { CredentialInfo, LlmNativeAuth, ModelApi } from '../types.ts'
import { Field, Input } from '../ui/index.ts'

export interface CredentialFieldProps {
  api: ModelApi
  keyRef: string
  revision: number
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  nativeAuth?: LlmNativeAuth
  credentialChecks?: CredentialChecks
  hasNamedRef?: boolean
}

export function CredentialField({
  api,
  keyRef,
  revision,
  value,
  onChange,
  disabled = false,
  nativeAuth,
  credentialChecks,
  hasNamedRef = false,
}: CredentialFieldProps) {
  const { t } = useI18n()
  const [state, setState] = useState<CredentialInfo | undefined>(undefined)

  useEffect(() => {
    let active = true
    void api.credentials.describe([keyRef]).then(
      (response) => {
        if (active && response.ok) setState(response.value[keyRef])
      },
      () => undefined,
    )
    return () => {
      active = false
    }
  }, [api, keyRef, revision])

  const checks = useMemo(
    () => mergeCredentialChecks(credentialChecks, keyRef, state),
    [credentialChecks, keyRef, state],
  )
  const status = credentialStatus(nativeAuth, checks, hasNamedRef, keyRef, t)

  return (
    <Field label={t('credential.label', { status })}>
      <Input
        type="password"
        value={value}
        disabled={disabled}
        placeholder={t('placeholder.keepKey')}
        autoComplete="off"
        aria-label={t('field.apiKey')}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  )
}
