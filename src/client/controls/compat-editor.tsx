import { useEffect, useState } from 'react'
import type { CompatField } from '../compat.ts'
import {
  compatFields,
  compatValueConfigured,
  filterCompatForProtocol,
} from '../compat.ts'
import { useI18n } from '../i18n.tsx'
import type { CompatProfile } from '../types.ts'
import { equal, isObject } from '../utils.ts'
import { Badge, Field, FormGrid, Textarea, Button } from '../ui/index.ts'
import { Select, TextInput } from './inputs.tsx'

export interface CompatEditorProps {
  value?: CompatProfile
  onChange?: (value: CompatProfile | undefined) => void
  disabled?: boolean
  api?: string
  titleKey?: string
  defaultOpen?: boolean
}

type ParseResult = { ok: true; value: unknown } | { ok: false }

function parseJsonObject(text: string): ParseResult {
  if (text.trim().length === 0) return { ok: false }
  try {
    return { ok: true, value: JSON.parse(text) }
  } catch {
    return { ok: false }
  }
}

function formatJsonObject(value: unknown): string {
  return value === undefined ? '' : JSON.stringify(value, null, 2)
}

function JsonObjectField({
  field,
  value,
  disabled,
  onChange,
}: {
  field: CompatField
  value: unknown
  disabled?: boolean
  onChange: (value: unknown) => void
}) {
  const { t } = useI18n()
  const label = t('controls.compat.' + field.key)
  const [text, setText] = useState(() => formatJsonObject(value))

  useEffect(() => {
    setText((current) => {
      if (current.trim().length === 0) {
        return value === undefined ? current : formatJsonObject(value)
      }
      const currentParsed = parseJsonObject(current)
      return currentParsed.ok && equal(currentParsed.value, value)
        ? current
        : formatJsonObject(value)
    })
  }, [value])

  const parsed = parseJsonObject(text)
  const blank = text.trim().length === 0
  return (
    <Field
      full={field.wide === true}
      label={label}
      error={blank || parsed.ok ? undefined : t('validation.json')}
    >
      <Textarea
        mono
        rows={4}
        spellCheck={false}
        value={text}
        disabled={disabled}
        placeholder={t('controls.compat.' + field.key + 'Placeholder')}
        aria-label={label}
        onChange={(event) => {
          const next = event.target.value
          setText(next)
          if (next.trim().length === 0) {
            onChange(undefined)
            return
          }
          const result = parseJsonObject(next)
          if (result.ok) onChange(result.value)
        }}
      />
    </Field>
  )
}

/**
 * Protocol-driven compatibility editor: field set and control kinds come
 * from compatFields(api), covering Google thinkingConfig and requiresToolCallId.
 */
export function CompatEditor({
  value,
  onChange,
  disabled = false,
  api,
  titleKey = 'controls.compat.title',
  defaultOpen = false,
}: CompatEditorProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(defaultOpen)
  const compat = (isObject(value) ? value : {}) as Record<string, unknown>
  const fields = compatFields(api)
  if (fields.length === 0) return null

  const set = (field: string, nextValue: unknown) => {
    const next: Record<string, unknown> = { ...compat }
    if (nextValue === undefined || nextValue === '') delete next[field]
    else next[field] = nextValue
    onChange?.(filterCompatForProtocol(next as CompatProfile, api))
  }

  const configuredCount = Object.entries(compat).filter(
    ([key, entryValue]) =>
      fields.some((field) => field.key === key) &&
      compatValueConfigured(entryValue),
  ).length

  const control = (field: CompatField) => {
    const label = t('controls.compat.' + field.key)
    const current = compat[field.key]
    if (field.kind === 'boolean') {
      return (
        <Field key={field.key} label={label} full={field.wide === true}>
          <Select
            value={typeof current === 'boolean' ? String(current) : undefined}
            choices={[
              { value: 'true', label: t('controls.boolean.supported') },
              { value: 'false', label: t('controls.boolean.unsupported') },
            ]}
            disabled={disabled}
            unsetKey="controls.select.auto"
            onChange={(next) =>
              set(field.key, next === undefined ? undefined : next === 'true')
            }
          />
        </Field>
      )
    }
    if (field.kind === 'enum') {
      return (
        <Field key={field.key} label={label} full={field.wide === true}>
          <Select
            value={typeof current === 'string' ? current : undefined}
            choices={[...(field.choices ?? [])]}
            choiceKeyPrefix={'controls.' + field.key}
            disabled={disabled}
            unsetKey="controls.select.auto"
            onChange={(next) => set(field.key, next)}
          />
        </Field>
      )
    }
    if (field.kind === 'integer') {
      return (
        <Field key={field.key} label={label} full={field.wide === true}>
          <TextInput
            type="number"
            step={1}
            value={typeof current === 'number' ? current : undefined}
            placeholder={t('controls.compat.' + field.key + 'Placeholder')}
            disabled={disabled}
            onChange={(next) =>
              set(
                field.key,
                typeof next === 'number' && Number.isFinite(next)
                  ? Math.trunc(next)
                  : undefined,
              )
            }
          />
        </Field>
      )
    }
    return (
      <JsonObjectField
        key={field.key}
        field={field}
        value={current}
        disabled={disabled}
        onChange={(next) => set(field.key, next)}
      />
    )
  }

  return (
    <div className="dsh-ma-subpanel">
      <div className="dsh-ma-subpanel-head">
        <div className="dsh-ma-subpanel-title">
          <span>{t(titleKey)}</span>
          {configuredCount > 0 ? (
            <Badge variant="info">
              {t('controls.compat.configuredCount', { count: configuredCount })}
            </Badge>
          ) : null}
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
          <FormGrid columns={2}>
            {fields.map((field) => control(field))}
          </FormGrid>
        </div>
      ) : null}
    </div>
  )
}
