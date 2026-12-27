import { useState } from 'react'
import {
  createDefaultReasoningEfforts,
  protocolReasoningLevels,
} from '../choices.ts'
import {
  GEMINI_PROTOCOL,
  GEMINI_REASONING_LEVELS,
  THINKING_LEVELS,
} from '../constants.ts'
import { useI18n } from '../i18n.tsx'
import type { ReasoningEfforts } from '../types.ts'
import { isObject } from '../utils.ts'
import { Badge, Button, Field } from '../ui/index.ts'
import { KeyValueList } from './key-value-list.tsx'
import { Select } from './inputs.tsx'

export interface ReasoningEffortsEditorProps {
  value?: false | ReasoningEfforts
  onChange: (value: false | ReasoningEfforts | undefined) => void
  disabled?: boolean
  titleKey?: string
  defaultOpen?: boolean
  api?: string
  /** Schema-derived reasoning levels; falls back to THINKING_LEVELS when absent. */
  levels?: readonly string[]
}

export function ReasoningEffortsEditor({
  value,
  onChange,
  disabled = false,
  titleKey = 'models.field.reasoningEfforts',
  defaultOpen = false,
  api,
  levels,
}: ReasoningEffortsEditorProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(defaultOpen)
  const schemaLevels =
    levels !== undefined && levels.length > 0 ? levels : THINKING_LEVELS
  const isCustom = isObject(value)
  const mode = value === false ? 'disabled' : isCustom ? 'custom' : 'inherit'
  const configuredCount = isCustom ? Object.keys(value).length : 0

  const badgeText =
    mode === 'disabled'
      ? t('models.reasoning.disabled')
      : mode === 'custom'
        ? t('models.reasoning.customCount', { count: configuredCount })
        : t('models.reasoning.inherit')

  const handleModeChange = (nextMode: string | undefined) => {
    if (nextMode === 'inherit') onChange(undefined)
    else if (nextMode === 'disabled') onChange(false)
    else if (nextMode === 'custom') {
      onChange(createDefaultReasoningEfforts(api, schemaLevels))
    }
  }

  return (
    <div className="dsh-ma-subpanel">
      <div className="dsh-ma-subpanel-head">
        <div className="dsh-ma-subpanel-title">
          <span>{t(titleKey)}</span>
          <Badge variant={mode === 'custom' ? 'info' : 'neutral'}>
            {badgeText}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          disabled={disabled}
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          {t(open ? 'action.collapse' : 'action.expand')}
        </Button>
      </div>
      {open ? (
        <div className="dsh-ma-subpanel-body">
          <Field label={t('models.field.reasoningEfforts')}>
            <Select
              value={mode}
              disabled={disabled}
              allowUnset={false}
              choices={[
                { value: 'inherit', label: t('models.reasoning.inherit') },
                { value: 'disabled', label: t('models.reasoning.disabled') },
                { value: 'custom', label: t('models.reasoning.custom') },
              ]}
              onChange={handleModeChange}
            />
          </Field>
          {isCustom ? (
            <KeyValueList
              kind="efforts"
              value={value}
              disabled={disabled}
              levels={protocolReasoningLevels(api, schemaLevels)}
              {...(api === GEMINI_PROTOCOL
                ? { values: GEMINI_REASONING_LEVELS }
                : {})}
              onChange={(nextValue) => onChange(nextValue as ReasoningEfforts)}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
