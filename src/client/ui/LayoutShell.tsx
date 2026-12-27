import { Fragment, type ReactNode } from 'react'
import { Badge, StateDot } from './Badge.tsx'
import { Button } from './Button.tsx'

export interface SummaryItem {
  label?: ReactNode
  value: ReactNode
}

export interface SummaryStripProps {
  items?: readonly SummaryItem[]
  actions?: ReactNode
  children?: ReactNode
  ariaLabel?: string
  className?: string
}

export function SummaryStrip({
  items = [],
  actions,
  children,
  ariaLabel,
  className,
}: SummaryStripProps) {
  const classes = ['dsh-ma-summary-bar', className].filter(Boolean).join(' ')
  return (
    <div className={classes} aria-label={ariaLabel}>
      <div className="dsh-ma-summary-strip">
        {items.map((item, idx) => (
          <Fragment key={idx}>
            {idx > 0 ? (
              <span className="dsh-ma-summary-sep" aria-hidden="true">
                ·
              </span>
            ) : null}
            <span className="dsh-ma-summary-item">
              {item.label !== undefined &&
              item.label !== null &&
              item.label !== '' ? (
                <span>{item.label}</span>
              ) : null}
              <strong>{item.value}</strong>
            </span>
          </Fragment>
        ))}
        {children}
      </div>
      {actions !== undefined && actions !== null ? (
        <div className="dsh-ma-summary-actions">{actions}</div>
      ) : null}
    </div>
  )
}

export interface SectionHeaderProps {
  title: ReactNode
  titleId?: string
  description?: ReactNode
  count?: ReactNode
  badge?: ReactNode
  actions?: ReactNode
  className?: string
}

export function SectionHeader({
  title,
  titleId,
  description,
  count,
  badge,
  actions,
  className,
}: SectionHeaderProps) {
  const classes = ['dsh-ma-section-head', className].filter(Boolean).join(' ')
  return (
    <div className={classes}>
      <div className="dsh-ma-section-heading">
        <div className="dsh-ma-section-title-line">
          <h3 className="dsh-ma-section-title" id={titleId}>
            {title}
          </h3>
          {count !== undefined && count !== null ? (
            <Badge variant="neutral">{count}</Badge>
          ) : null}
          {badge}
        </div>
        {description !== undefined &&
        description !== null &&
        description !== '' ? (
          <p className="dsh-ma-section-desc">{description}</p>
        ) : null}
      </div>
      {actions !== undefined && actions !== null ? (
        <div className="dsh-ma-section-actions">{actions}</div>
      ) : null}
    </div>
  )
}

export interface ChangeBarProps {
  visible?: boolean
  count?: number
  label?: ReactNode
  summaryText?: ReactNode
  hasWarning?: boolean
  busy?: boolean
  discardLabel?: string
  saveLabel?: string
  onDiscard?: () => void
  onSave?: () => void
  actions?: ReactNode
  regionLabel?: string
  className?: string
}

export function ChangeBar({
  visible = true,
  count,
  label = 'Unsaved changes',
  summaryText,
  hasWarning = false,
  busy = false,
  discardLabel = 'Discard',
  saveLabel = 'Save',
  onDiscard,
  onSave,
  actions,
  regionLabel = 'Unsaved changes',
  className,
}: ChangeBarProps) {
  if (!visible) return null
  const classes = ['dsh-ma-change-bar', className].filter(Boolean).join(' ')
  return (
    <div
      className={classes}
      role="region"
      aria-label={regionLabel}
      aria-busy={busy || undefined}
    >
      <div className="dsh-ma-change-left">
        <StateDot variant={hasWarning ? 'danger' : 'warn'} />
        <span className="dsh-ma-change-text">
          {summaryText !== undefined && summaryText !== null ? (
            summaryText
          ) : (
            <>
              {label}
              {count !== undefined ? (
                <>
                  {' '}
                  <strong className="dsh-ma-num">{count}</strong>
                </>
              ) : null}
            </>
          )}
        </span>
      </div>
      <div className="dsh-ma-change-actions">
        {actions !== undefined && actions !== null ? (
          actions
        ) : (
          <>
            {onDiscard !== undefined ? (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={onDiscard}
              >
                {discardLabel}
              </Button>
            ) : null}
            {onSave !== undefined ? (
              <Button
                variant="primary"
                size="sm"
                loading={busy}
                onClick={onSave}
              >
                {saveLabel}
              </Button>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}

export const layoutShellStyles = `
.dsh-ma-summary-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
}

.dsh-ma-summary-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-summary-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.dsh-ma-summary-item strong {
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  font-variant-numeric: tabular-nums;
}

.dsh-ma-summary-sep {
  color: var(--dsw-alias-border-l4);
  user-select: none;
}

.dsh-ma-summary-actions,
.dsh-ma-section-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: none;
}

.dsh-ma-section-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 16px;
}

.dsh-ma-section-heading {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1 1 240px;
  min-width: 0;
}

.dsh-ma-section-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-section-desc {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-change-bar {
  position: sticky;
  bottom: 16px;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  min-height: 40px;
  padding: 8px 12px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-2));
  backdrop-filter: var(--dsw-menu-backdrop-filter, var(--dsw-mask-blur));
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter, var(--dsw-mask-blur));
  box-shadow: var(--dsw-elevation-panel, var(--dsw-elevation-prominent));
}

.dsh-ma-change-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 200px;
  min-width: 0;
}

.dsh-ma-change-text {
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-change-text strong {
  font-weight: 500;
}

.dsh-ma-change-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: none;
}
`
