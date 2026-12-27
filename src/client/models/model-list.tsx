import { Fragment, useEffect, useState } from 'react'
import { useI18n } from '../i18n.tsx'
import { discoveredModelProfile } from '../state.ts'
import type { Modality } from '../types.ts'
import { clone, formatCapacity, isObject } from '../utils.ts'
import {
  Badge,
  Button,
  Field,
  IconButton,
  IconCopy,
  IconPlus,
  IconTrash,
  ListDrawer,
  ListRow,
  ListShell,
  Input,
} from '../ui/index.ts'
import {
  ModelDiscoveryDialog,
  type DiscoveryProbe,
} from './discovery-dialog.tsx'
import {
  ModelFields,
  type ModelEntry,
  type ModelField,
} from './model-fields.tsx'

export type ModelListShape = 'array' | 'record'

export interface ModelListProps {
  value?: readonly ModelEntry[] | Record<string, ModelEntry>
  onChange: (value: ModelEntry[] | Record<string, ModelEntry>) => void
  shape: ModelListShape
  fields: readonly ModelField[]
  disabled?: boolean
  api?: string
  probe?: DiscoveryProbe
  addKey?: string
  levels?: readonly string[]
}

export function uniqueCopyId(base: string, taken: Set<string>): string {
  const stem = base.length > 0 ? base : 'model'
  let candidate = stem + '-copy'
  let counter = 2
  while (taken.has(candidate)) {
    candidate = stem + '-copy-' + String(counter)
    counter += 1
  }
  return candidate
}

function OverrideKeyInput({
  recordKey,
  taken,
  disabled,
  onRename,
}: {
  recordKey: string
  taken: Set<string>
  disabled: boolean
  onRename: (nextKey: string) => void
}) {
  const { t } = useI18n()
  const [buffer, setBuffer] = useState(recordKey)
  useEffect(() => {
    setBuffer(recordKey)
  }, [recordKey])
  return (
    <div className="dsh-ma-model-key">
      <Field label={t('models.field.id')}>
        <Input
          mono
          value={buffer}
          disabled={disabled}
          placeholder={t('models.override.idPlaceholder')}
          aria-label={t('models.override.idPlaceholder')}
          onBlur={() => setBuffer(recordKey)}
          onChange={(event) => {
            const next = event.target.value
            setBuffer(next)
            const trimmed = next.trim()
            if (trimmed.length > 0 && !taken.has(trimmed)) onRename(trimmed)
          }}
        />
      </Field>
    </div>
  )
}

export function ModelList({
  value,
  onChange,
  shape,
  fields,
  disabled = false,
  api,
  probe,
  addKey,
  levels,
}: ModelListProps) {
  const { t } = useI18n()
  const [discovering, setDiscovering] = useState(false)
  const [expandedKey, setExpandedKey] = useState<string | null>(null)

  const list = Array.isArray(value) ? value : []
  const record = isObject(value) ? (value as Record<string, ModelEntry>) : {}
  const entries: Array<{ key: string; model: ModelEntry }> =
    shape === 'record'
      ? Object.entries(record).map(([key, model]) => ({ key, model }))
      : list.map((model, index) => ({ key: String(index), model }))

  const takenKeys = new Set(entries.map((entry) => entry.key))
  const takenIds = new Set<string>(
    shape === 'record'
      ? entries.map((entry) => entry.key).filter(Boolean)
      : entries
          .map((entry) => entry.model.id)
          .filter((id): id is string => Boolean(id)),
  )

  const replaceAt = (key: string, model: ModelEntry) => {
    if (shape === 'record') {
      onChange({ ...record, [key]: model })
      return
    }
    onChange(list.map((item, index) => (String(index) === key ? model : item)))
  }

  const cloneAt = (key: string, model: ModelEntry) => {
    const copied = clone(model)
    if (shape === 'record') {
      const copyId = uniqueCopyId(key, takenKeys)
      delete (copied as Record<string, unknown>).id
      const next: Record<string, ModelEntry> = {}
      for (const [id, entry] of Object.entries(record)) {
        next[id] = entry
        if (id === key) next[copyId] = copied
      }
      onChange(next)
      setExpandedKey(copyId)
      return
    }
    if (copied.id) copied.id = uniqueCopyId(copied.id, takenIds)
    const index = Number(key)
    onChange([...list.slice(0, index + 1), copied, ...list.slice(index + 1)])
    setExpandedKey(String(index + 1))
  }

  const removeAt = (key: string) => {
    if (expandedKey === key) setExpandedKey(null)
    if (shape === 'record') {
      const next = { ...record }
      delete next[key]
      onChange(next)
      return
    }
    onChange(list.filter((_, index) => String(index) !== key))
  }

  const add = () => {
    if (shape === 'record') {
      const newKey = uniqueCopyId('model', takenKeys)
      onChange({ ...record, [newKey]: {} })
      setExpandedKey(newKey)
      return
    }
    onChange([...list, { id: '' }])
    setExpandedKey(String(list.length))
  }

  const renameRecordKey = (from: string, to: string) => {
    if (from === to || !to || takenKeys.has(to)) return
    const next: Record<string, ModelEntry> = {}
    for (const [id, entry] of Object.entries(record)) {
      next[id === from ? to : id] = entry
    }
    onChange(next)
    if (expandedKey === from) setExpandedKey(to)
  }

  return (
    <div className="dsh-ma-wide">
      <div className="dsh-ma-model-toolbar">
        <span className="dsh-ma-model-summary">
          {entries.length === 0
            ? t('models.summaryEmpty')
            : t('models.summary', { count: entries.length })}
        </span>
        <div className="dsh-ma-model-actions">
          {shape === 'array' && probe ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled || (!probe.provider && !probe.baseURL)}
              onClick={() => setDiscovering(true)}
            >
              {t('models.discovery.open')}
            </Button>
          ) : null}
          <Button
            variant="secondary"
            size="sm"
            icon={<IconPlus size={14} />}
            disabled={disabled}
            onClick={add}
          >
            {t(
              addKey ??
                (shape === 'record' ? 'addOverride' : 'models.action.add'),
            )}
          </Button>
        </div>
      </div>

      {entries.length > 0 ? (
        <ListShell>
          {entries.map(({ key, model }, index) => {
            const expanded = expandedKey === key
            const modalities = (
              shape === 'record'
                ? model.inputModalities
                : (model.input ?? model.inputModalities)
            ) as readonly Modality[] | undefined
            const facts: string[] = []
            if (typeof model.contextWindow === 'number') {
              facts.push(
                t('models.field.contextWindow') +
                  ' ' +
                  formatCapacity(model.contextWindow),
              )
            }
            if (typeof model.maxTokens === 'number') {
              facts.push(
                t('models.field.maxTokens') +
                  ' ' +
                  formatCapacity(model.maxTokens),
              )
            }
            const displayId =
              shape === 'record'
                ? key
                : model.id || t('models.item.fallback', { index: index + 1 })
            return (
              <Fragment key={key + '-' + String(index)}>
                <ListRow
                  interactive
                  expanded={expanded}
                  onToggle={() =>
                    setExpandedKey((current) => (current === key ? null : key))
                  }
                  expandLabel={displayId}
                  title={<span className="dsh-ma-mono">{displayId}</span>}
                  badge={
                    modalities && modalities.length > 0 ? (
                      <>
                        {modalities.map((modality) => (
                          <Badge key={modality} variant="outline">
                            {t('controls.modality.' + modality)}
                          </Badge>
                        ))}
                      </>
                    ) : undefined
                  }
                  meta={
                    facts.length > 0 ? (
                      <span className="dsh-ma-num">{facts.join(' · ')}</span>
                    ) : undefined
                  }
                  actions={
                    <>
                      <IconButton
                        icon={<IconCopy size={14} />}
                        disabled={disabled}
                        title={t('models.action.cloneTooltip')}
                        aria-label={t('models.action.clone')}
                        onClick={() => cloneAt(key, model)}
                      />
                      <IconButton
                        danger
                        icon={<IconTrash size={14} />}
                        disabled={disabled}
                        title={t('models.action.removeTooltip')}
                        aria-label={
                          shape === 'record'
                            ? t('models.action.removeOverride')
                            : t('models.action.remove')
                        }
                        onClick={() => removeAt(key)}
                      />
                    </>
                  }
                />
                <ListDrawer open={expanded}>
                  {shape === 'record' ? (
                    <OverrideKeyInput
                      recordKey={key}
                      taken={takenKeys}
                      disabled={disabled}
                      onRename={(nextKey) => renameRecordKey(key, nextKey)}
                    />
                  ) : null}
                  <ModelFields
                    model={model}
                    fields={fields}
                    api={api}
                    disabled={disabled}
                    levels={levels}
                    isOverride={shape === 'record'}
                    omitKeys={shape === 'record' ? ['id'] : undefined}
                    onChange={(next) => replaceAt(key, next)}
                  />
                </ListDrawer>
              </Fragment>
            )
          })}
        </ListShell>
      ) : null}

      {probe ? (
        <ModelDiscoveryDialog
          open={discovering}
          probe={probe}
          existing={takenIds}
          onClose={() => setDiscovering(false)}
          onApply={(models) => {
            const known = new Set(takenIds)
            const additions: ModelEntry[] = []
            for (const model of models) {
              if (!model.id || known.has(model.id)) continue
              known.add(model.id)
              additions.push(discoveredModelProfile(model))
            }
            onChange([...list, ...additions])
            setDiscovering(false)
          }}
        />
      ) : null}
    </div>
  )
}
