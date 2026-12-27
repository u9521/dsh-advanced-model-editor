import type { ReactNode } from 'react'
import {
  MAX_TIMER_DELAY_MS,
  OFFICIAL_REASONING,
  OFFICIAL_THINKING,
} from '../constants.ts'
import { useI18n } from '../i18n.tsx'
import {
  CapacityInput,
  RetryPolicy,
  Select,
  TextInput,
} from '../controls/index.ts'
import { Field, FormGrid, Input } from '../ui/index.ts'
import type { RetryPolicyConfig } from '../types.ts'

export interface DeepSeekProtocolFieldsProps {
  draft: object
  onSet: (field: string, value: unknown) => void
  disabled?: boolean
  /** Extra connection fields rendered before baseURL (e.g. API key fields). */
  connectionExtra?: ReactNode
}

function num(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined
}

function str(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

/**
 * The 22 DeepSeek Messages/listing protocol fields shared by llm-deepseek and
 * llm-deepseek-account (everything except apiKeyEnv, models, and modelOverrides).
 */
export function DeepSeekProtocolFields({
  draft,
  onSet,
  disabled = false,
  connectionExtra,
}: DeepSeekProtocolFieldsProps) {
  const { t } = useI18n()
  const record = draft as Record<string, unknown>

  const capacity = (field: string, placeholderKey: string) => (
    <Field key={field} label={t('field.' + field)}>
      <CapacityInput
        value={num(record[field])}
        disabled={disabled}
        ariaLabel={t('field.' + field)}
        placeholderKey={placeholderKey}
        onChange={(next) => onSet(field, next)}
      />
    </Field>
  )

  const counter = (
    field: string,
    min: number,
    max: number,
    placeholderKey?: string,
  ) => (
    <Field key={field} label={t('field.' + field)}>
      <TextInput
        type="number"
        value={num(record[field])}
        min={min}
        max={max}
        step={1}
        disabled={disabled}
        ariaLabel={t('field.' + field)}
        placeholder={placeholderKey ? t(placeholderKey) : undefined}
        onChange={(next) => onSet(field, next)}
      />
    </Field>
  )

  return (
    <div className="dsh-ma-provider-form">
      <div className="dsh-ma-group">
        <h4 className="dsh-ma-group-title">{t('group.connection')}</h4>
        <FormGrid columns={2}>
          {connectionExtra}
          <Field label={t('field.baseURL')} full>
            <Input
              mono
              value={str(record.baseURL) ?? ''}
              disabled={disabled}
              placeholder={t('placeholder.officialBaseURL')}
              onChange={(event) =>
                onSet(
                  'baseURL',
                  event.target.value === '' ? undefined : event.target.value,
                )
              }
            />
          </Field>
        </FormGrid>
      </div>

      <div className="dsh-ma-group">
        <h4 className="dsh-ma-group-title">{t('group.officialReasoning')}</h4>
        <FormGrid columns={2}>
          <Field label={t('field.thinking')}>
            <Select
              value={str(record.thinking)}
              choices={[...OFFICIAL_THINKING]}
              choiceKeyPrefix="option.thinking"
              disabled={disabled}
              onChange={(next) => onSet('thinking', next)}
            />
          </Field>
          <Field label={t('field.reasoningEffort')}>
            <Select
              value={str(record.reasoningEffort)}
              choices={[...OFFICIAL_REASONING]}
              choiceKeyPrefix="option.thinking"
              disabled={disabled}
              onChange={(next) => onSet('reasoningEffort', next)}
            />
          </Field>
          {capacity(
            'defaultContextWindow',
            'placeholder.officialDefaultContextWindow',
          )}
          {capacity('maxTokens', 'placeholder.officialMaxTokens')}
        </FormGrid>
      </div>

      <div className="dsh-ma-group">
        <h4 className="dsh-ma-group-title">{t('group.vision')}</h4>
        <FormGrid columns={2}>
          {capacity('maxRequestFilesBytes', 'placeholder.maxRequestFilesBytes')}
          {capacity(
            'maxInlineRequestImageBytes',
            'placeholder.maxInlineRequestImageBytes',
          )}
          {counter(
            'maxImagesPerRequest',
            1,
            Number.MAX_SAFE_INTEGER,
            'placeholder.maxImagesPerRequest',
          )}
          {counter(
            'filesApiTimeoutMs',
            1,
            MAX_TIMER_DELAY_MS,
            'placeholder.filesApiTimeoutMs',
          )}
          {capacity(
            'imageOffloadByteQuantum',
            'placeholder.imageOffloadByteQuantum',
          )}
          {capacity(
            'inlineImageOffloadByteQuantum',
            'placeholder.inlineImageOffloadByteQuantum',
          )}
          {counter(
            'imageOffloadCountQuantum',
            1,
            Number.MAX_SAFE_INTEGER,
            'placeholder.imageOffloadCountQuantum',
          )}
          {counter(
            'fileExpiresAfterSeconds',
            3600,
            2592000,
            'placeholder.fileExpiresAfterSeconds',
          )}
          {counter(
            'fileRefreshMarginSeconds',
            0,
            Number.MAX_SAFE_INTEGER,
            'placeholder.fileRefreshMarginSeconds',
          )}
          {counter(
            'fileQuotaCleanupBatch',
            1,
            1000,
            'placeholder.fileQuotaCleanupBatch',
          )}
          {counter(
            'fileUploadConcurrency',
            1,
            3,
            'placeholder.fileUploadConcurrency',
          )}
          {counter(
            'fileUploadMaxRetries',
            0,
            2,
            'placeholder.fileUploadMaxRetries',
          )}
          {counter(
            'fileUploadRetryDelayMs',
            1,
            MAX_TIMER_DELAY_MS,
            'placeholder.fileUploadRetryDelayMs',
          )}
        </FormGrid>
      </div>

      <div className="dsh-ma-group">
        <h4 className="dsh-ma-group-title">{t('group.flowRetry')}</h4>
        <FormGrid columns={2}>
          {counter('streamIdleTimeoutMs', 1, MAX_TIMER_DELAY_MS)}
          {counter(
            'modelsTimeoutMs',
            1,
            MAX_TIMER_DELAY_MS,
            'placeholder.modelsTimeoutMs',
          )}
          {counter(
            'modelsMaxAgeMs',
            0,
            MAX_TIMER_DELAY_MS,
            'placeholder.modelsMaxAgeMs',
          )}
          <Field label={t('field.retryPolicy')} full>
            <RetryPolicy
              value={record.retryPolicy as RetryPolicyConfig | undefined}
              disabled={disabled}
              onChange={(next) => onSet('retryPolicy', next)}
            />
          </Field>
        </FormGrid>
      </div>
    </div>
  )
}
