import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { IconLoading } from './Icons.tsx'

export type ButtonVariant =
  'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline'

export type ButtonSize = 'sm' | 'md'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  loading?: boolean
  iconOnly?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'secondary',
      size = 'md',
      icon,
      loading = false,
      iconOnly = false,
      disabled,
      type = 'button',
      className,
      children,
      onClick,
      'aria-disabled': ariaDisabled,
      ...rest
    },
    ref,
  ) {
    const isDisabled = Boolean(disabled || loading)
    const classes = [
      'dsh-ma-btn',
      'dsh-ma-btn--' + size,
      'dsh-ma-btn--' + variant,
      iconOnly ? 'dsh-ma-btn--icon-only' : undefined,
      className,
    ]
      .filter(Boolean)
      .join(' ')

    const renderedIcon = loading ? <IconLoading size={16} /> : icon

    return (
      <button
        ref={ref}
        type={type}
        className={classes}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        aria-disabled={ariaDisabled ?? (isDisabled ? true : undefined)}
        onClick={(event) => {
          if (isDisabled) {
            event.preventDefault()
            return
          }
          onClick?.(event)
        }}
        {...rest}
      >
        {renderedIcon !== undefined && renderedIcon !== null ? (
          <span className="dsh-ma-btn-icon" aria-hidden="true">
            {renderedIcon}
          </span>
        ) : null}
        {iconOnly ? null : children}
      </button>
    )
  },
)

export interface IconButtonProps extends Omit<
  ButtonProps,
  'iconOnly' | 'aria-label'
> {
  'aria-label': string
  danger?: boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { danger = false, size = 'sm', className, icon, children, ...rest },
    ref,
  ) {
    const classes = [
      'dsh-ma-icon-btn',
      danger ? 'dsh-ma-icon-btn--danger' : undefined,
      className,
    ]
      .filter(Boolean)
      .join(' ')
    return (
      <Button
        ref={ref}
        size={size}
        variant="ghost"
        iconOnly
        icon={icon ?? children}
        className={classes}
        {...rest}
      />
    )
  },
)

export const buttonStyles = `
.dsh-ma-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    color var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    box-shadow var(--ds-transition-duration-fast) var(--ds-ease-in-out),
    opacity var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dsh-ma-btn--sm {
  height: 28px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-btn--icon-only {
  padding: 0;
  flex: none;
  width: 32px;
}

.dsh-ma-btn--icon-only.dsh-ma-btn--sm {
  width: 28px;
  height: 28px;
}

.dsh-ma-icon-btn {
  width: 28px;
  height: 28px;
  padding: 0;
}

.dsh-ma-btn--primary {
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
}

@media (hover: hover) {
  .dsh-ma-btn--primary:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover);
  }
}

.dsh-ma-btn--secondary {
  background: transparent;
  color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l4);
}

@media (hover: hover) {
  .dsh-ma-btn--secondary:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-btn--secondary:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}

.dsh-ma-btn--ghost {
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}

@media (hover: hover) {
  .dsh-ma-btn--ghost:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
  .dsh-ma-icon-btn--danger:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover-danger);
    color: var(--dsw-alias-state-error-primary);
  }
}

.dsh-ma-btn--ghost:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}

.dsh-ma-icon-btn--danger {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-btn--danger {
  background: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-label-primary-foreground);
}

@media (hover: hover) {
  .dsh-ma-btn--danger:hover:not(:disabled) {
    opacity: 0.9;
  }
}

.dsh-ma-btn--danger-outline {
  background: transparent;
  color: var(--dsw-alias-state-error-primary);
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent);
}

@media (hover: hover) {
  .dsh-ma-btn--danger-outline:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover-danger);
  }
}

.dsh-ma-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dsh-ma-btn:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-btn {
    transition: none;
  }
}
`
