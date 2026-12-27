import type { ReactNode } from 'react'
import { Badge, Field as BaseField, Switch } from '../ui/index.ts'
import { useI18n } from '../i18n.tsx'

export interface OverrideFieldProps {
  label: ReactNode
  overridden: boolean
  onOverrideChange?: (next: boolean) => void
  readOnly?: boolean
  hint?: ReactNode
  error?: ReactNode
  full?: boolean
  children: ReactNode
}

/**
 * Profile field wrapper that renders an inherited/overridden Badge and a
 * Switch in the Field's extra slot to toggle explicit override state.
 */
export function OverrideField({
  label,
  overridden,
  onOverrideChange,
  readOnly = false,
  hint,
  error,
  full = false,
  children,
}: OverrideFieldProps) {
  const { t } = useI18n()
  const labelText = typeof label === 'string' ? label : undefined
  return (
    <BaseField
      label={label}
      full={full}
      hint={hint}
      error={error}
      extra={
        onOverrideChange ? (
          <>
            <Badge variant={overridden ? 'info' : 'neutral'}>
              {overridden ? t('override.overridden') : t('override.inherited')}
            </Badge>
            <Switch
              checked={overridden}
              onChange={onOverrideChange}
              disabled={readOnly}
              ariaLabel={t('controls.field.override', {
                label: labelText ?? '',
              })}
            />
          </>
        ) : undefined
      }
    >
      {children}
    </BaseField>
  )
}

export { BaseField as Field }
