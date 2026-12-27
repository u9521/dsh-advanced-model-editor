import { useId, type ReactNode } from 'react'

export interface SwitchProps {
  checked: boolean
  onChange: (next: boolean) => void
  /** Accessible label, or visible label when showLabel is true. */
  label?: string
  ariaLabel?: string
  showLabel?: boolean
  statusLabel?: ReactNode
  disabled?: boolean
  title?: string
  id?: string
  stopPropagation?: boolean
  className?: string
}

export function Switch({
  checked,
  onChange,
  label,
  ariaLabel,
  showLabel = false,
  statusLabel,
  disabled = false,
  title,
  id,
  stopPropagation = true,
  className,
}: SwitchProps) {
  const labelId = useId()
  const classes = ['dsh-ma-switch', className].filter(Boolean).join(' ')
  const button = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? (showLabel ? undefined : label)}
      aria-labelledby={showLabel && label ? labelId : undefined}
      title={title}
      disabled={disabled}
      className={classes}
      onClick={(event) => {
        if (stopPropagation) event.stopPropagation()
        if (!disabled) onChange(!checked)
      }}
    >
      <span className="dsh-ma-switch-thumb" aria-hidden="true" />
    </button>
  )

  if (!showLabel && statusLabel === undefined) return button

  return (
    <span className="dsh-ma-switch-wrap">
      {showLabel && label ? (
        <span className="dsh-ma-switch-label" id={labelId}>
          {label}
        </span>
      ) : null}
      {button}
      {statusLabel !== undefined && statusLabel !== null ? (
        <span className="dsh-ma-switch-status">{statusLabel}</span>
      ) : null}
    </span>
  )
}

export const switchStyles = `
.dsh-ma-switch-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-switch-label {
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-switch-status {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-switch {
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-border-l3);
  cursor: pointer;
  transition: background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-switch[aria-checked="true"] {
  background: var(--dsw-alias-brand-primary);
}

.dsh-ma-switch:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.dsh-ma-switch:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-ma-switch-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-label-primary-foreground);
  transition: transform var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-switch[aria-checked="false"] .dsh-ma-switch-thumb {
  background: var(--dsw-alias-switch-thumb, var(--dsw-alias-bg-layer-1));
}

.dsh-ma-switch[aria-checked="true"] .dsh-ma-switch-thumb {
  transform: translateX(16px);
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-switch,
  .dsh-ma-switch-thumb {
    transition: none;
  }
}
`
