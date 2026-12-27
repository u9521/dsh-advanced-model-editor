import type {
  HTMLAttributes,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from 'react'
import { IconChevronRight } from './Icons.tsx'

const INTERACTIVE_TARGET_SELECTOR =
  "input, button, a, label, select, textarea, [role='button'], [role='switch'], [role='checkbox'], [role='link']"

export function isInteractiveRowClick(
  event: Pick<MouseEvent | ReactMouseEvent, 'target'>,
): boolean {
  if (
    event.target instanceof Element &&
    event.target.closest(INTERACTIVE_TARGET_SELECTOR) !== null
  ) {
    return true
  }
  if (typeof window !== 'undefined') {
    const selection = window.getSelection()?.toString() ?? ''
    if (selection.length > 0) return true
  }
  return false
}

export interface ListShellProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
}

export function ListShell({ className, children, ...rest }: ListShellProps) {
  const classes = ['dsh-ma-list-shell', className].filter(Boolean).join(' ')
  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  )
}

export interface ListHeaderProps extends HTMLAttributes<HTMLDivElement> {
  leading?: ReactNode
  trailing?: ReactNode
}

export function ListHeader({
  leading,
  trailing,
  className,
  children,
  ...rest
}: ListHeaderProps) {
  const classes = ['dsh-ma-list-header', className].filter(Boolean).join(' ')
  return (
    <div className={classes} {...rest}>
      {leading !== undefined || trailing !== undefined ? (
        <>
          <div className="dsh-ma-list-header-main">{leading ?? children}</div>
          {trailing !== undefined ? (
            <div className="dsh-ma-list-header-end">{trailing}</div>
          ) : null}
        </>
      ) : (
        children
      )}
    </div>
  )
}

export interface ListRowProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'onToggle'
> {
  leading?: ReactNode
  title?: ReactNode
  badge?: ReactNode
  meta?: ReactNode
  secondary?: ReactNode
  actions?: ReactNode
  selected?: boolean
  disabled?: boolean
  muted?: boolean
  interactive?: boolean
  expanded?: boolean
  onToggle?: () => void
  showChevron?: boolean
  expandLabel?: string
}

export function ListRow({
  leading,
  title,
  badge,
  meta,
  secondary,
  actions,
  selected = false,
  disabled = false,
  muted = false,
  interactive,
  expanded,
  onToggle,
  showChevron = true,
  expandLabel,
  onClick,
  className,
  children,
  ...rest
}: ListRowProps) {
  const isInteractive =
    interactive ?? (onToggle !== undefined || onClick !== undefined)
  const hasTextSlots =
    title !== undefined ||
    badge !== undefined ||
    meta !== undefined ||
    secondary !== undefined
  const hasSlots =
    leading !== undefined || hasTextSlots || actions !== undefined

  const classes = [
    'dsh-ma-list-row',
    isInteractive && !disabled ? 'dsh-ma-list-row--interactive' : undefined,
    muted ? 'dsh-ma-list-row--muted' : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const textSlots = (
    <>
      {title !== undefined || badge !== undefined ? (
        <div className="dsh-ma-list-row-title-line">
          {title !== undefined && title !== null ? (
            <span className="dsh-ma-list-row-title">{title}</span>
          ) : null}
          {badge}
        </div>
      ) : null}
      {meta !== undefined && meta !== null && meta !== '' ? (
        <div className="dsh-ma-list-row-meta">{meta}</div>
      ) : null}
      {secondary !== undefined && secondary !== null ? (
        <div className="dsh-ma-list-row-secondary">{secondary}</div>
      ) : null}
    </>
  )

  return (
    <div
      className={classes}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-expanded={expanded !== undefined ? String(expanded) : undefined}
      {...rest}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || disabled || onToggle === undefined) return
        if (isInteractiveRowClick(event)) return
        onToggle()
      }}
    >
      {leading !== undefined && leading !== null ? (
        <div className="dsh-ma-list-row-leading">{leading}</div>
      ) : null}
      {hasSlots ? (
        <>
          <div className="dsh-ma-list-row-main">
            {onToggle !== undefined ? (
              <button
                type="button"
                className="dsh-ma-list-row-trigger"
                disabled={disabled}
                aria-expanded={expanded}
                aria-label={expandLabel}
                onClick={(event) => {
                  event.stopPropagation()
                  if (!disabled) onToggle()
                }}
              >
                {hasTextSlots ? textSlots : null}
                {showChevron ? (
                  <span
                    className={
                      'dsh-ma-list-row-chevron' +
                      (expanded ? ' dsh-ma-list-row-chevron--open' : '')
                    }
                    aria-hidden="true"
                  >
                    <IconChevronRight size={16} />
                  </span>
                ) : null}
              </button>
            ) : hasTextSlots ? (
              <div className="dsh-ma-list-row-static">{textSlots}</div>
            ) : null}
            {children}
          </div>
          {actions !== undefined && actions !== null ? (
            <div className="dsh-ma-list-row-actions">{actions}</div>
          ) : null}
        </>
      ) : (
        children
      )}
    </div>
  )
}

export interface ListDrawerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title'
> {
  open?: boolean
  title?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
}

export function ListDrawer({
  open = true,
  title,
  actions,
  footer,
  className,
  children,
  ...rest
}: ListDrawerProps) {
  if (!open) return null
  const classes = ['dsh-ma-list-drawer', className].filter(Boolean).join(' ')
  return (
    <div className={classes} {...rest}>
      {title !== undefined || actions !== undefined ? (
        <div className="dsh-ma-list-drawer-head">
          {title !== undefined ? (
            <div className="dsh-ma-list-drawer-title">{title}</div>
          ) : null}
          {actions !== undefined && actions !== null ? (
            <div className="dsh-ma-list-drawer-actions">{actions}</div>
          ) : null}
        </div>
      ) : null}
      <div className="dsh-ma-list-drawer-body">{children}</div>
      {footer !== undefined && footer !== null ? (
        <div className="dsh-ma-list-drawer-footer">{footer}</div>
      ) : null}
    </div>
  )
}

export const listShellStyles = `
.dsh-ma-list-shell {
  width: 100%;
  min-width: 0;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-base);
  overflow: hidden;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 32px;
  padding: 0 12px;
  background: var(--dsw-alias-bg-layer-1);
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-list-header-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1 1 auto;
}

.dsh-ma-list-header-end {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex: none;
  white-space: nowrap;
}

.dsh-ma-list-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 8px 12px;
  min-width: 0;
  transition: background-color var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-list-row + .dsh-ma-list-row,
.dsh-ma-list-row + .dsh-ma-list-drawer,
.dsh-ma-list-drawer + .dsh-ma-list-row {
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}

.dsh-ma-list-row--interactive {
  cursor: pointer;
}

.dsh-ma-list-row[data-selected="true"] {
  background: var(--dsw-alias-bg-multi-select);
}

.dsh-ma-list-row[data-disabled="true"] {
  opacity: 0.55;
  cursor: default;
}

.dsh-ma-list-row--muted .dsh-ma-list-row-title {
  color: var(--dsw-alias-label-secondary);
}

@media (hover: hover) {
  .dsh-ma-list-row--interactive:not([data-selected="true"]):not([data-disabled="true"]):hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.dsh-ma-list-row-leading {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dsh-ma-list-row-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1 1 0%;
  min-width: 0;
}

.dsh-ma-list-row-trigger,
.dsh-ma-list-row-static {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}

.dsh-ma-list-row-trigger {
  cursor: pointer;
  border-radius: var(--dsw-radius-xs);
}

.dsh-ma-list-row-trigger:disabled {
  cursor: not-allowed;
}

.dsh-ma-list-row-trigger:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

.dsh-ma-list-row-chevron {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  flex: none;
  color: var(--dsw-alias-label-tertiary);
  transition: transform var(--ds-transition-duration-fast) var(--ds-ease-in-out);
}

.dsh-ma-list-row-chevron--open {
  transform: rotate(90deg);
}

.dsh-ma-list-row-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-list-row-title {
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.dsh-ma-list-row-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  min-width: 0;
}

.dsh-ma-list-row-secondary {
  flex-basis: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  min-width: 0;
}

.dsh-ma-list-row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  flex: none;
  white-space: nowrap;
}

.dsh-ma-list-drawer {
  padding: 12px 16px;
  background: var(--dsw-alias-bg-layer-1);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-list-drawer-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 8px;
}

.dsh-ma-list-drawer-title {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-list-drawer-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.dsh-ma-list-drawer-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.dsh-ma-list-drawer-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}

@container (max-width: 560px) {
  .dsh-ma-list-row {
    flex-wrap: wrap;
  }
  .dsh-ma-list-row-actions {
    flex: 1 0 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-list-row,
  .dsh-ma-list-row-chevron {
    transition: none;
  }
}
`
