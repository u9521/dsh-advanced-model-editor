import { useEffect, useState, type ReactNode } from 'react'
import { protocolChoices } from '../choices.ts'
import { DEFAULT_PROTOCOL, PROTOCOLS } from '../constants.ts'
import { useI18n } from '../i18n.tsx'
import type {
  SettingsNamespaceView,
  SettingsSchemaService,
} from '../settings.ts'
import { Input, Select as UiSelect } from '../ui/index.ts'
import { formatCapacity, parseCapacity } from '../utils.ts'

export interface TextInputProps {
  id?: string
  type?: string
  value?: string | number | null
  disabled?: boolean
  invalid?: boolean
  mono?: boolean
  placeholder?: string
  placeholderKey?: string
  ariaLabel?: string
  autoComplete?: string
  min?: number
  max?: number
  step?: number
  size?: 'sm' | 'md'
  onChange?: (value: string | number | undefined) => void
  onBlur?: () => void
}

export function TextInput({
  id,
  type = 'text',
  value,
  disabled = false,
  invalid = false,
  mono = false,
  placeholder,
  placeholderKey,
  ariaLabel,
  autoComplete,
  min,
  max,
  step,
  size = 'md',
  onChange,
  onBlur,
}: TextInputProps) {
  const { t } = useI18n()
  return (
    <Input
      id={id}
      type={type}
      size={size}
      mono={mono}
      invalid={invalid}
      value={value === undefined || value === null ? '' : String(value)}
      disabled={disabled}
      placeholder={placeholderKey ? t(placeholderKey) : placeholder}
      aria-label={ariaLabel}
      autoComplete={autoComplete}
      min={min}
      max={max}
      step={step}
      onBlur={onBlur}
      onChange={(event) => {
        const raw = event.target.value
        if (type === 'number') {
          onChange?.(raw === '' ? undefined : Number(raw))
        } else {
          onChange?.(raw === '' ? undefined : raw)
        }
      }}
    />
  )
}

export interface CapacityInputProps {
  value?: number | 'low'
  allowLow?: boolean
  disabled?: boolean
  placeholder?: string
  placeholderKey?: string
  ariaLabel?: string
  onChange?: (value: number | 'low' | undefined) => void
}

export function CapacityInput({
  value,
  allowLow = false,
  disabled = false,
  placeholder,
  placeholderKey,
  ariaLabel,
  onChange,
}: CapacityInputProps) {
  const { t } = useI18n()
  const [buffer, setBuffer] = useState<string | undefined>(undefined)

  useEffect(() => {
    setBuffer((current) => {
      if (current === undefined) return current
      if (allowLow && current.trim().toLowerCase() === 'low') {
        return value === 'low' ? current : undefined
      }
      const parsed = parseCapacity(current)
      const synced =
        parsed === undefined ? value === undefined : parsed === value
      return synced ? current : undefined
    })
  }, [value, allowLow])

  const display =
    buffer ??
    (value === undefined ? '' : value === 'low' ? 'low' : formatCapacity(value))

  return (
    <Input
      type="text"
      inputMode={allowLow ? undefined : 'numeric'}
      mono
      value={display}
      disabled={disabled}
      placeholder={placeholderKey ? t(placeholderKey) : placeholder}
      aria-label={ariaLabel}
      onBlur={() => setBuffer(undefined)}
      onChange={(event) => {
        const raw = event.target.value
        setBuffer(raw)
        if (allowLow && raw.trim().toLowerCase() === 'low') {
          onChange?.('low')
          return
        }
        const parsed = parseCapacity(raw)
        if (parsed === undefined) onChange?.(undefined)
        else if (!Number.isNaN(parsed)) onChange?.(parsed)
      }}
    />
  )
}

export interface ChoiceItem {
  value: string
  label?: string
  labelKey?: string
  labelVars?: Record<string, unknown>
}

export interface SelectFieldProps {
  id?: string
  value?: string | null
  onChange?: (value: string | undefined) => void
  disabled?: boolean
  invalid?: boolean
  size?: 'sm' | 'md'
  allowUnset?: boolean
  unsetKey?: string
  unsetLabel?: string
  choiceKeyPrefix?: string
  choices?: readonly (string | ChoiceItem)[]
  ariaLabel?: string
}

export function Select({
  id,
  value,
  onChange,
  disabled = false,
  invalid = false,
  size = 'md',
  allowUnset = true,
  unsetKey = 'controls.select.unset',
  unsetLabel,
  choiceKeyPrefix,
  choices = [],
  ariaLabel,
}: SelectFieldProps) {
  const { t } = useI18n()
  const items = Array.isArray(choices) ? choices : []
  return (
    <UiSelect
      id={id}
      size={size}
      invalid={invalid}
      value={value === undefined || value === null ? '' : String(value)}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={(event) =>
        onChange?.(event.target.value === '' ? undefined : event.target.value)
      }
    >
      {allowUnset ? (
        <option value="">{unsetLabel ?? t(unsetKey)}</option>
      ) : null}
      {items.map((choice) => {
        const optionValue = typeof choice === 'string' ? choice : choice.value
        const label =
          typeof choice === 'string'
            ? choiceKeyPrefix
              ? t(choiceKeyPrefix + '.' + choice)
              : choice
            : (choice.label ??
              (choice.labelKey
                ? t(choice.labelKey, choice.labelVars)
                : choiceKeyPrefix
                  ? t(choiceKeyPrefix + '.' + optionValue)
                  : optionValue))
        return (
          <option key={optionValue} value={optionValue}>
            {label}
          </option>
        )
      })}
    </UiSelect>
  )
}

export interface ProtocolSelectProps {
  schema?: SettingsSchemaService
  view?: SettingsNamespaceView
  value?: string
  onChange?: (value: string | undefined) => void
  disabled?: boolean
  allowUnset?: boolean
  ariaLabel?: string
}

export function ProtocolSelect({
  schema,
  view,
  value,
  onChange,
  disabled = false,
  allowUnset = false,
  ariaLabel,
}: ProtocolSelectProps): ReactNode {
  const derived = schema ? protocolChoices(schema, view) : []
  const choices = derived.length > 0 ? derived : PROTOCOLS
  return (
    <Select
      value={value ?? DEFAULT_PROTOCOL}
      onChange={onChange}
      disabled={disabled}
      allowUnset={allowUnset}
      choices={[...choices]}
      choiceKeyPrefix="controls.protocol"
      ariaLabel={ariaLabel}
    />
  )
}
