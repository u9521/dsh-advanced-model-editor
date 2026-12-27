import {
  forwardRef,
  useRef,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { IconClose, IconSearch } from './Icons.tsx'

export type SearchInputSize = 'sm' | 'md' | 'lg'

export interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'size'
> {
  value: string
  onChange: (value: string) => void
  clearLabel?: string
  size?: SearchInputSize
  onClear?: () => void
  onSubmit?: () => void
  wrapperClassName?: string
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(
    {
      value,
      onChange,
      clearLabel = 'Clear search',
      size = 'md',
      onClear,
      onSubmit,
      wrapperClassName,
      className,
      disabled,
      onKeyDown,
      ...rest
    },
    ref,
  ) {
    const localRef = useRef<HTMLInputElement | null>(null)
    const setRefs = (node: HTMLInputElement | null): void => {
      localRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref !== null) ref.current = node
    }

    const handleKeyDown = (
      event: ReactKeyboardEvent<HTMLInputElement>,
    ): void => {
      onKeyDown?.(event)
      if (event.defaultPrevented) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        if (value.length > 0) {
          onChange('')
          onClear?.()
        } else {
          localRef.current?.blur()
        }
      } else if (event.key === 'Enter' && onSubmit) {
        event.preventDefault()
        onSubmit()
      }
    }

    const wrapperClasses = [
      'dsh-ma-search-box',
      'dsh-ma-search-box--' + size,
      wrapperClassName,
    ]
      .filter(Boolean)
      .join(' ')
    const inputClasses = ['dsh-ma-search-input', className]
      .filter(Boolean)
      .join(' ')

    return (
      <div className={wrapperClasses}>
        <span className="dsh-ma-search-icon" aria-hidden="true">
          <IconSearch size={16} />
        </span>
        <input
          ref={setRefs}
          type="text"
          className={inputClasses}
          value={value}
          disabled={disabled}
          onChange={(event) => {
            onChange(event.target.value)
          }}
          onKeyDown={handleKeyDown}
          {...rest}
        />
        {value.length > 0 && !disabled ? (
          <button
            type="button"
            className="dsh-ma-search-clear"
            aria-label={clearLabel}
            onClick={() => {
              onChange('')
              onClear?.()
              localRef.current?.focus()
            }}
          >
            <IconClose size={12} />
          </button>
        ) : null}
      </div>
    )
  },
)

export const searchInputStyles = `
.dsh-ma-search-box {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: 1 1 240px;
  min-width: 0;
}

.dsh-ma-search-icon {
  position: absolute;
  left: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
}

.dsh-ma-search-input {
  width: 100%;
  height: 32px;
  padding: 0 32px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  outline: none;
  transition: border-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-search-input::placeholder {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-search-input:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 0;
}

.dsh-ma-search-input:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dsh-ma-search-box--sm .dsh-ma-search-input {
  height: 28px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-search-box--md .dsh-ma-search-input {
  height: 32px;
}

.dsh-ma-search-box--lg .dsh-ma-search-input {
  height: 40px;
  border-radius: var(--dsw-radius-lg);
  font-size: 14px;
  line-height: 20px;
}

.dsh-ma-search-clear {
  position: absolute;
  right: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  corner-shape: round;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}

@media (hover: hover) {
  .dsh-ma-search-clear:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}

.dsh-ma-search-clear:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

@container (max-width: 520px) {
  .dsh-ma-search-box {
    width: 100%;
    flex-basis: auto;
  }
}

@media (pointer: coarse) {
  .dsh-ma-search-input {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-search-input {
    transition: none;
  }
}
`
