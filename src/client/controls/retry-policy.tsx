import {
  DEFAULT_MAX_RETRIES,
  DEFAULT_RETRYABLE_CODES,
  MAX_TIMER_DELAY_MS,
} from '../constants.ts'
import { useI18n } from '../i18n.tsx'
import type { BackoffConfig, RetryMode, RetryPolicyConfig } from '../types.ts'
import { isObject } from '../utils.ts'
import { Field, FormGrid } from '../ui/index.ts'
import { Select, TextInput } from './inputs.tsx'

export interface RetryPolicyProps {
  value?: RetryPolicyConfig
  onChange?: (value: RetryPolicyConfig) => void
  disabled?: boolean
}

interface RetryDraft {
  mode: RetryMode
  backoff?: BackoffConfig
  maxRetries?: number
  retryableCodes?: string[]
}

export function RetryPolicy({
  value,
  onChange,
  disabled = false,
}: RetryPolicyProps) {
  const { t } = useI18n()
  const stored: Record<string, unknown> = isObject(value) ? value : {}
  const mode: RetryMode = stored.mode === 'always' ? 'always' : 'normal'
  const maxRetries =
    typeof stored.maxRetries === 'number' ? stored.maxRetries : undefined
  const retryableCodes = Array.isArray(stored.retryableCodes)
    ? stored.retryableCodes.filter(
        (code): code is string => typeof code === 'string',
      )
    : undefined
  const backoff: BackoffConfig = isObject(stored.backoff)
    ? (stored.backoff as BackoffConfig)
    : {}

  const emit = (next: RetryDraft) =>
    onChange?.(
      next.mode === 'always'
        ? { mode: 'always', backoff: next.backoff ?? backoff }
        : {
            mode: 'normal',
            maxRetries: next.maxRetries ?? DEFAULT_MAX_RETRIES,
            retryableCodes: next.retryableCodes ?? [...DEFAULT_RETRYABLE_CODES],
            backoff: next.backoff ?? backoff,
          },
    )

  const setBackoff = (field: keyof BackoffConfig, next: unknown) =>
    emit({
      mode,
      backoff: { ...backoff, [field]: next },
    })

  return (
    <FormGrid columns={2}>
      <Field label={t('controls.retry.modeLabel')}>
        <Select
          value={mode}
          allowUnset={false}
          disabled={disabled}
          choices={[
            { value: 'normal', label: t('controls.retry.mode.normal') },
            { value: 'always', label: t('controls.retry.mode.always') },
          ]}
          onChange={(next) =>
            emit({ mode: next === 'always' ? 'always' : 'normal' })
          }
        />
      </Field>
      {mode === 'normal' ? (
        <Field label={t('controls.retry.maxRetries')}>
          <TextInput
            type="number"
            min={0}
            step={1}
            value={maxRetries}
            disabled={disabled}
            onChange={(next) =>
              emit({
                mode: 'normal',
                maxRetries: typeof next === 'number' ? next : undefined,
              })
            }
          />
        </Field>
      ) : null}
      {mode === 'normal' ? (
        <Field label={t('controls.retry.retryableCodes')} full>
          <TextInput
            value={retryableCodes ? retryableCodes.join(', ') : ''}
            disabled={disabled}
            onChange={(next) =>
              emit({
                mode: 'normal',
                retryableCodes: String(next ?? '')
                  .split(/[,\s]+/)
                  .map((item) => item.trim())
                  .filter(Boolean),
              })
            }
          />
        </Field>
      ) : null}
      <Field label={t('controls.retry.initialDelayMs')}>
        <TextInput
          type="number"
          min={1}
          max={MAX_TIMER_DELAY_MS}
          value={backoff.initialDelayMs}
          disabled={disabled}
          onChange={(next) => setBackoff('initialDelayMs', next)}
        />
      </Field>
      <Field label={t('controls.retry.maxDelayMs')}>
        <TextInput
          type="number"
          min={1}
          max={MAX_TIMER_DELAY_MS}
          value={backoff.maxDelayMs}
          disabled={disabled}
          onChange={(next) => setBackoff('maxDelayMs', next)}
        />
      </Field>
      <Field label={t('controls.retry.jitterRatio')}>
        <TextInput
          type="number"
          min={0}
          max={1}
          step={0.01}
          value={backoff.jitterRatio}
          disabled={disabled}
          onChange={(next) => setBackoff('jitterRatio', next)}
        />
      </Field>
    </FormGrid>
  )
}
