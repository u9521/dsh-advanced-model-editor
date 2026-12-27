import { useI18n } from '../i18n.tsx'
import { Button, IconButton, IconPlus, IconTrash } from '../ui/index.ts'
import { isObject } from '../utils.ts'
import { Select, TextInput } from './inputs.tsx'

export interface KeyValueListProps {
  kind: 'headers' | 'efforts' | 'budgets'
  value?: Record<string, string | number | null>
  onChange?: (value: Record<string, string | number | null>) => void
  disabled?: boolean
  levels?: readonly string[]
  values?: readonly string[]
}

export function KeyValueList({
  kind,
  value,
  onChange,
  disabled = false,
  levels = [],
  values,
}: KeyValueListProps) {
  const { t } = useI18n()
  const record = isObject(value) ? value : {}
  const isEfforts = kind === 'efforts'
  const levelChoices = isEfforts ? [...levels] : []

  const entries = isEfforts
    ? Object.entries(record).sort(([a], [b]) => {
        const indexA = levelChoices.indexOf(a)
        const indexB = levelChoices.indexOf(b)
        return (
          (indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA) -
          (indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB)
        )
      })
    : Object.entries(record)

  const sortEfforts = (
    nextRecord: Record<string, string | number | null>,
  ): Record<string, string | number | null> => {
    const sorted: Record<string, string | number | null> = {}
    for (const level of levelChoices) {
      if (Object.prototype.hasOwnProperty.call(nextRecord, level)) {
        sorted[level] = nextRecord[level]
      }
    }
    for (const [key, entry] of Object.entries(nextRecord)) {
      if (!Object.prototype.hasOwnProperty.call(sorted, key))
        sorted[key] = entry
    }
    return sorted
  }

  const setEntry = (
    from: string,
    to: string | undefined,
    nextValue: string | number | null | undefined,
  ) => {
    const targetKey = to ?? ''
    const next: Record<string, string | number | null> = {}
    for (const [key, entryValue] of entries) {
      next[key === from ? targetKey : key] =
        key === from ? (nextValue ?? null) : entryValue
    }
    onChange?.(isEfforts ? sortEfforts(next) : next)
  }

  const add = () => {
    if (isEfforts) {
      const available = levelChoices.find(
        (level) => !Object.prototype.hasOwnProperty.call(record, level),
      )
      if (available !== undefined) {
        onChange?.(
          sortEfforts({
            ...record,
            [available]: available === 'off' ? null : available,
          }),
        )
      }
      return
    }
    let index = 1
    let name = 'X-Custom-' + String(index)
    while (Object.prototype.hasOwnProperty.call(record, name)) {
      index += 1
      name = 'X-Custom-' + String(index)
    }
    onChange?.({ ...record, [name]: '' })
  }

  return (
    <div className="dsh-ma-kv-list">
      {entries.map(([key, entryValue], index) => (
        <div key={key + '-' + String(index)} className="dsh-ma-kv-row">
          {isEfforts ? (
            <Select
              value={key}
              disabled={disabled}
              allowUnset={false}
              choices={levelChoices}
              choiceKeyPrefix="controls.reasoningLevel"
              onChange={(nextKey) => setEntry(key, nextKey, entryValue)}
            />
          ) : (
            <TextInput
              value={key}
              disabled={disabled}
              mono
              placeholder={t('controls.keyValue.headers.keyPlaceholder')}
              ariaLabel={t('controls.keyValue.headers.keyPlaceholder')}
              onChange={(nextKey) =>
                setEntry(
                  key,
                  nextKey === undefined ? '' : String(nextKey),
                  entryValue,
                )
              }
            />
          )}
          {isEfforts && values !== undefined ? (
            <Select
              value={entryValue === null ? '' : String(entryValue)}
              disabled={disabled}
              allowUnset={key === 'off'}
              unsetLabel={t('controls.keyValue.efforts.offValuePlaceholder')}
              choices={[...values]}
              onChange={(nextValue) => setEntry(key, key, nextValue ?? null)}
            />
          ) : (
            <TextInput
              value={entryValue === null ? '' : entryValue}
              disabled={disabled}
              type={kind === 'budgets' ? 'number' : 'text'}
              min={kind === 'budgets' ? 0 : undefined}
              placeholder={
                isEfforts
                  ? key === 'off'
                    ? t('controls.keyValue.efforts.offValuePlaceholder')
                    : t('controls.keyValue.efforts.valuePlaceholder')
                  : t('controls.keyValue.headers.valuePlaceholder')
              }
              ariaLabel={
                isEfforts
                  ? t('controls.keyValue.efforts.valuePlaceholder')
                  : t('controls.keyValue.headers.valuePlaceholder')
              }
              onChange={(nextValue) => {
                const nextText =
                  nextValue === undefined ? '' : String(nextValue)
                setEntry(
                  key,
                  key,
                  isEfforts && key === 'off' && nextText === ''
                    ? null
                    : kind === 'budgets'
                      ? nextValue
                      : nextText,
                )
              }}
            />
          )}
          <IconButton
            danger
            disabled={disabled}
            title={t('controls.keyValue.remove')}
            aria-label={t('controls.keyValue.remove')}
            icon={<IconTrash size={14} />}
            onClick={() => {
              const next = { ...record }
              delete next[key]
              onChange?.(next)
            }}
          />
        </div>
      ))}
      <div>
        <Button
          variant="secondary"
          size="sm"
          icon={<IconPlus size={14} />}
          disabled={
            disabled || (isEfforts && entries.length >= levelChoices.length)
          }
          onClick={add}
        >
          {isEfforts
            ? t('controls.keyValue.efforts.add')
            : kind === 'headers'
              ? t('controls.keyValue.headers.add')
              : t('addEffort')}
        </Button>
      </div>
    </div>
  )
}
