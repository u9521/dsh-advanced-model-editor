import type {
  Modality,
  ModelProfile,
  CatalogModel,
  Translator,
} from '../types.ts'
import { clone } from '../utils.ts'
import { useI18n } from '../i18n.tsx'
import {
  CompatEditor,
  CapacityInput,
  Modalities,
  ReasoningEffortsEditor,
  Select,
  TextInput,
} from '../controls/index.ts'
import { Field, FormGrid } from '../ui/index.ts'

export type ModelEntry = ModelProfile & Partial<Omit<CatalogModel, 'id'>>

export interface ModelField {
  key: string
  labelKey: string
  wide?: boolean
}

export const PI_AI_MODEL_FIELDS: readonly ModelField[] = [
  { key: 'id', labelKey: 'models.field.id' },
  { key: 'name', labelKey: 'models.field.name' },
  { key: 'contextWindow', labelKey: 'models.field.contextWindow' },
  { key: 'maxTokens', labelKey: 'models.field.maxTokens' },
  { key: 'input', labelKey: 'models.field.input' },
  {
    key: 'reasoningEfforts',
    labelKey: 'models.field.reasoningEfforts',
    wide: true,
  },
  { key: 'compat', labelKey: 'models.field.compat', wide: true },
]

export const OFFICIAL_MODEL_FIELDS: readonly ModelField[] = [
  { key: 'id', labelKey: 'models.field.id' },
  { key: 'name', labelKey: 'models.field.name' },
  { key: 'description', labelKey: 'models.field.description', wide: true },
  { key: 'contextWindow', labelKey: 'models.field.contextWindow' },
  { key: 'maxTokens', labelKey: 'models.field.maxTokens' },
  { key: 'inputModalities', labelKey: 'models.field.inputModalities' },
  { key: 'imagePixelBudget', labelKey: 'models.field.imagePixelBudget' },
  { key: 'imageTargetBytes', labelKey: 'models.field.imageTargetBytes' },
  { key: 'systemPromptUpdate', labelKey: 'models.field.systemPromptUpdate' },
  { key: 'toolUpdate', labelKey: 'models.field.toolUpdate' },
]

export interface ModelFieldsProps {
  model: ModelEntry
  fields: readonly ModelField[]
  api?: string
  disabled?: boolean
  levels?: readonly string[]
  omitKeys?: readonly string[]
  isOverride?: boolean
  onChange: (model: ModelEntry) => void
}

function textOf(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

function numberOf(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined
}

export function ModelFields({
  model,
  fields,
  api,
  disabled = false,
  levels,
  omitKeys = [],
  isOverride = false,
  onChange,
}: ModelFieldsProps) {
  const { t } = useI18n()
  const record = model as Record<string, unknown>
  const omitted = new Set(omitKeys)

  const set = (field: string, value: unknown) => {
    const next: Record<string, unknown> = clone({ ...record })
    if (value === undefined) delete next[field]
    else next[field] = clone(value)
    if (field === 'inputModalities') {
      const selected = Array.isArray(value) ? (value as string[]) : []
      if (!selected.includes('image')) {
        if (selected.length > 0 || !isOverride) {
          delete next.imagePixelBudget
          delete next.imageTargetBytes
        }
      }
    }
    onChange(next as ModelEntry)
  }

  const visible = fields.filter((field) => !omitted.has(field.key))

  return (
    <FormGrid columns={2}>
      {visible.map((field) => {
        if (field.key === 'reasoningEfforts') {
          return (
            <div key={field.key} style={{ gridColumn: '1 / -1' }}>
              <ReasoningEffortsEditor
                value={model.reasoningEfforts}
                api={api}
                levels={levels}
                disabled={disabled}
                titleKey={field.labelKey}
                onChange={(next) => set('reasoningEfforts', next)}
              />
            </div>
          )
        }
        if (field.key === 'compat') {
          return (
            <div key={field.key} style={{ gridColumn: '1 / -1' }}>
              <CompatEditor
                value={model.compat}
                api={api}
                disabled={disabled}
                titleKey={field.labelKey}
                onChange={(next) => set('compat', next)}
              />
            </div>
          )
        }
        const label = t(field.labelKey)
        return (
          <Field key={field.key} label={label} full={field.wide === true}>
            {renderControl(
              field.key,
              label,
              record[field.key],
              disabled,
              t,
              set,
            )}
          </Field>
        )
      })}
    </FormGrid>
  )
}

function renderControl(
  key: string,
  label: string,
  value: unknown,
  disabled: boolean,
  t: Translator,
  set: (field: string, value: unknown) => void,
) {
  if (key === 'contextWindow' || key === 'maxTokens') {
    return (
      <CapacityInput
        value={numberOf(value)}
        disabled={disabled}
        ariaLabel={label}
        placeholderKey={
          key === 'contextWindow'
            ? 'placeholder.contextWindow'
            : 'placeholder.maxTokens'
        }
        onChange={(next) => set(key, next)}
      />
    )
  }
  if (key === 'imagePixelBudget') {
    return (
      <CapacityInput
        allowLow
        value={typeof value === 'number' || value === 'low' ? value : undefined}
        disabled={disabled}
        ariaLabel={label}
        placeholderKey="placeholder.imagePixelBudget"
        onChange={(next) => set(key, next)}
      />
    )
  }
  if (key === 'imageTargetBytes') {
    return (
      <CapacityInput
        value={numberOf(value)}
        disabled={disabled}
        ariaLabel={label}
        placeholderKey="placeholder.imageTargetBytes"
        onChange={(next) => set(key, next)}
      />
    )
  }
  if (key === 'input') {
    return (
      <Modalities
        value={Array.isArray(value) ? (value as Modality[]) : undefined}
        disabled={disabled}
        onChange={(next) => set('input', next.length === 0 ? undefined : next)}
      />
    )
  }
  if (key === 'inputModalities') {
    return (
      <Modalities
        value={Array.isArray(value) ? (value as Modality[]) : undefined}
        disabled={disabled}
        onChange={(next) =>
          set('inputModalities', next.length === 0 ? undefined : next)
        }
      />
    )
  }
  if (key === 'systemPromptUpdate') {
    return (
      <Select
        value={textOf(value)}
        disabled={disabled}
        choices={[
          {
            value: 'in-history',
            label: t('models.systemPromptUpdate.inHistory'),
          },
        ]}
        unsetLabel={t('models.systemPromptUpdate.default')}
        onChange={(next) => set('systemPromptUpdate', next)}
      />
    )
  }
  if (key === 'toolUpdate') {
    return (
      <Select
        value={textOf(value)}
        disabled={disabled}
        choices={[
          { value: 'in-history', label: t('models.toolUpdate.inHistory') },
          {
            value: 'addition-only',
            label: t('models.toolUpdate.additionOnly'),
          },
        ]}
        unsetLabel={t('models.toolUpdate.default')}
        onChange={(next) => set('toolUpdate', next)}
      />
    )
  }
  return (
    <TextInput
      mono={key === 'id'}
      value={textOf(value)}
      disabled={disabled}
      ariaLabel={label}
      onChange={(next) => set(key, next)}
    />
  )
}
