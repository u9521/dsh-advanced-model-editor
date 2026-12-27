import { useLayoutEffect, useRef, type InputHTMLAttributes } from 'react'
import { IconCheck } from './Icons.tsx'

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'checked' | 'onChange' | 'size'
> {
  checked: boolean
  indeterminate?: boolean
  onChange: (checked: boolean) => void
  ariaLabel?: string
  stopPropagation?: boolean
}

export function Checkbox({
  checked,
  indeterminate = false,
  disabled = false,
  onChange,
  ariaLabel,
  stopPropagation = false,
  className,
  onClick,
  ...rest
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  useLayoutEffect(() => {
    if (inputRef.current !== null) {
      inputRef.current.indeterminate = Boolean(indeterminate)
    }
  }, [indeterminate])

  return (
    <span
      className={['dsh-ma-checkbox-wrap', className].filter(Boolean).join(' ')}
      onClick={stopPropagation ? (event) => event.stopPropagation() : undefined}
    >
      <input
        ref={inputRef}
        type="checkbox"
        className="dsh-ma-checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-checked={indeterminate ? 'mixed' : checked}
        onChange={(event) => {
          onChange(event.target.checked)
        }}
        onClick={(event) => {
          onClick?.(event)
          if (stopPropagation) event.stopPropagation()
        }}
        {...rest}
      />
      <span className="dsh-ma-checkbox-mark" aria-hidden="true">
        <IconCheck size={12} />
      </span>
      <span className="dsh-ma-checkbox-dash" aria-hidden="true" />
    </span>
  )
}

export const checkboxStyles = `
.dsh-ma-checkbox-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 16px;
  height: 16px;
}

.dsh-ma-checkbox {
  appearance: none;
  width: 16px;
  height: 16px;
  margin: 0;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-xs);
  background: var(--dsw-alias-bg-layer-1);
  cursor: pointer;
  transition:
    background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    border-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-checkbox:checked,
.dsh-ma-checkbox:indeterminate {
  border-color: var(--dsw-alias-button-primary-fill);
  background: var(--dsw-alias-button-primary-fill);
}

.dsh-ma-checkbox:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.dsh-ma-checkbox:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-ma-checkbox-mark,
.dsh-ma-checkbox-dash {
  position: absolute;
  inset: 0;
  margin: auto;
  pointer-events: none;
  visibility: hidden;
  color: var(--dsw-alias-label-primary-foreground);
}

.dsh-ma-checkbox-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
}

.dsh-ma-checkbox-dash {
  width: 8px;
  height: 2px;
  border-radius: 999px;
  background: var(--dsw-alias-label-primary-foreground);
}

.dsh-ma-checkbox:checked:not(:indeterminate) + .dsh-ma-checkbox-mark {
  visibility: visible;
}

.dsh-ma-checkbox:indeterminate ~ .dsh-ma-checkbox-dash {
  visibility: visible;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-checkbox {
    transition: none;
  }
}
`
