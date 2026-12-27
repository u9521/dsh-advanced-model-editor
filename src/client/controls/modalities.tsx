import { MODALITIES } from '../constants.ts'
import { useI18n } from '../i18n.tsx'
import { Checkbox } from '../ui/index.ts'
import type { Modality } from '../types.ts'

export interface ModalitiesProps {
  value?: readonly Modality[]
  onChange?: (value: Modality[]) => void
  disabled?: boolean
}

export function Modalities({
  value,
  onChange,
  disabled = false,
}: ModalitiesProps) {
  const { t } = useI18n()
  const selected = Array.isArray(value) ? value : []
  return (
    <div className="dsh-ma-checks">
      {MODALITIES.map((item) => {
        const checked = selected.includes(item)
        return (
          <label key={item} className="dsh-ma-check-chip">
            <Checkbox
              checked={checked}
              disabled={disabled}
              ariaLabel={t('controls.modality.' + item)}
              onChange={(nextChecked) => {
                const next = nextChecked
                  ? [...selected.filter((entry) => entry !== item), item]
                  : selected.filter((entry) => entry !== item)
                onChange?.(next)
              }}
            />
            <span>{t('controls.modality.' + item)}</span>
          </label>
        )
      })}
    </div>
  )
}
