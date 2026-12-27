import {
  forwardRef,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { IconChevronDown } from './Icons.tsx'

export type ControlSize = 'sm' | 'md'

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size'
> {
  size?: ControlSize
  invalid?: boolean
  mono?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = 'md', invalid = false, mono = false, className, ...rest },
  ref,
) {
  const classes = [
    'dsh-ma-input',
    size === 'sm' ? 'dsh-ma-input--sm' : undefined,
    invalid || rest['aria-invalid'] === true || rest['aria-invalid'] === 'true'
      ? 'dsh-ma-input--invalid'
      : undefined,
    mono ? 'dsh-ma-mono' : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <input
      ref={ref}
      className={classes}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  mono?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { invalid = false, mono = false, className, ...rest },
    ref,
  ) {
    const classes = [
      'dsh-ma-textarea',
      invalid ? 'dsh-ma-input--invalid' : undefined,
      mono ? 'dsh-ma-mono' : undefined,
      className,
    ]
      .filter(Boolean)
      .join(' ')
    return (
      <textarea
        ref={ref}
        className={classes}
        aria-invalid={invalid || undefined}
        {...rest}
      />
    )
  },
)

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'size'
> {
  size?: ControlSize
  invalid?: boolean
  wrapperClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      size = 'md',
      invalid = false,
      wrapperClassName,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const wrapperClasses = [
      'dsh-ma-select-wrap',
      size === 'sm' ? 'dsh-ma-select-wrap--sm' : undefined,
      wrapperClassName,
    ]
      .filter(Boolean)
      .join(' ')
    const selectClasses = [
      'dsh-ma-select',
      size === 'sm' ? 'dsh-ma-select--sm' : undefined,
      invalid ? 'dsh-ma-input--invalid' : undefined,
      className,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <span className={wrapperClasses}>
        <select
          ref={ref}
          className={selectClasses}
          aria-invalid={invalid || undefined}
          {...rest}
        >
          {children}
        </select>
        <span className="dsh-ma-select-chevron" aria-hidden="true">
          <IconChevronDown size={14} />
        </span>
      </span>
    )
  },
)

export interface FieldProps {
  label?: ReactNode
  htmlFor?: string
  required?: boolean
  extra?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  full?: boolean
  children: ReactNode
  className?: string
}

export function Field({
  label,
  htmlFor,
  required = false,
  extra,
  hint,
  error,
  full = false,
  children,
  className,
}: FieldProps) {
  const classes = [
    'dsh-ma-field',
    full ? 'dsh-ma-field--full' : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  const hasLabel = label !== undefined && label !== null
  const hasExtra = extra !== undefined && extra !== null
  const hasError = error !== undefined && error !== null && error !== ''
  const hasHint = hint !== undefined && hint !== null && hint !== ''

  return (
    <div className={classes}>
      {hasLabel || hasExtra ? (
        <div className="dsh-ma-field-head">
          {hasLabel ? (
            <label className="dsh-ma-field-label" htmlFor={htmlFor}>
              {label}
              {required ? (
                <span className="dsh-ma-field-required" aria-hidden="true">
                  *
                </span>
              ) : null}
            </label>
          ) : (
            <span />
          )}
          {hasExtra ? <div className="dsh-ma-field-extra">{extra}</div> : null}
        </div>
      ) : null}
      {children}
      {hasError ? (
        <p className="dsh-ma-field-error" role="alert">
          {error}
        </p>
      ) : hasHint ? (
        <p className="dsh-ma-field-hint">{hint}</p>
      ) : null}
    </div>
  )
}

export interface FormGridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4
}

export function FormGrid({
  columns = 2,
  className,
  children,
  ...rest
}: FormGridProps) {
  const classes = [
    'dsh-ma-form-grid',
    'dsh-ma-form-grid--' + columns,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  )
}

export interface ControlRowProps extends HTMLAttributes<HTMLDivElement> {
  label?: ReactNode
  htmlFor?: string
  hint?: ReactNode
  extra?: ReactNode
}

export function ControlRow({
  label,
  htmlFor,
  hint,
  extra,
  className,
  children,
  ...rest
}: ControlRowProps) {
  const classes = ['dsh-ma-control-row', className].filter(Boolean).join(' ')
  const hasLabel = label !== undefined && label !== null
  const hasHint = hint !== undefined && hint !== null
  return (
    <div className={classes} {...rest}>
      {hasLabel || hasHint ? (
        <div className="dsh-ma-control-row-text">
          {hasLabel ? (
            <label className="dsh-ma-field-label" htmlFor={htmlFor}>
              {label}
            </label>
          ) : null}
          {hasHint ? <div className="dsh-ma-field-hint">{hint}</div> : null}
        </div>
      ) : null}
      <div className="dsh-ma-control-row-body">{children}</div>
      {extra !== undefined && extra !== null ? (
        <div className="dsh-ma-control-row-extra">{extra}</div>
      ) : null}
    </div>
  )
}

export const formControlsStyles = `
.dsh-ma-input,
.dsh-ma-textarea,
.dsh-ma-select {
  width: 100%;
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

.dsh-ma-input {
  height: 32px;
  padding: 0 12px;
}

.dsh-ma-input--sm {
  height: 28px;
  padding: 0 8px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-textarea {
  min-height: 80px;
  padding: 8px 12px;
  resize: vertical;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-select-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  min-width: 0;
}

.dsh-ma-select {
  appearance: none;
  height: 32px;
  padding: 0 32px 0 12px;
  cursor: pointer;
}

.dsh-ma-select--sm {
  height: 28px;
  padding: 0 32px 0 8px;
  border-radius: var(--dsw-radius-sm);
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-select-chevron {
  position: absolute;
  right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
}

.dsh-ma-input::placeholder,
.dsh-ma-textarea::placeholder {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-input:focus-visible,
.dsh-ma-textarea:focus-visible,
.dsh-ma-select:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 0;
}

.dsh-ma-input:disabled,
.dsh-ma-textarea:disabled,
.dsh-ma-select:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.dsh-ma-input--invalid,
.dsh-ma-textarea.dsh-ma-input--invalid,
.dsh-ma-select.dsh-ma-input--invalid {
  border-color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.dsh-ma-field--full {
  grid-column: 1 / -1;
}

.dsh-ma-field-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 8px;
}

.dsh-ma-field-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-field-required {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-field-extra {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dsh-ma-field-hint,
.dsh-ma-field-error {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
}

.dsh-ma-field-hint {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-field-error {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-form-grid {
  display: grid;
  gap: 12px 16px;
  min-width: 0;
}

.dsh-ma-form-grid--1 { grid-template-columns: minmax(0, 1fr); }
.dsh-ma-form-grid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.dsh-ma-form-grid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dsh-ma-form-grid--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }

.dsh-ma-control-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  min-width: 0;
}

.dsh-ma-control-row-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 160px;
  min-width: 0;
}

.dsh-ma-control-row-body {
  flex: 1 1 200px;
  min-width: 0;
}

.dsh-ma-control-row-extra {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

@container (max-width: 640px) {
  .dsh-ma-form-grid--2,
  .dsh-ma-form-grid--3,
  .dsh-ma-form-grid--4 {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .dsh-ma-form-grid--2,
  .dsh-ma-form-grid--3,
  .dsh-ma-form-grid--4 {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (pointer: coarse) {
  .dsh-ma-input,
  .dsh-ma-textarea,
  .dsh-ma-select {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-input,
  .dsh-ma-textarea,
  .dsh-ma-select {
    transition: none;
  }
}
`
