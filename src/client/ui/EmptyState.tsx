import type { ReactNode } from 'react'
import { Button } from './Button.tsx'

export interface EmptyStateProps {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  extra?: ReactNode
  action?: ReactNode
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  extra,
  action,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  const classes = ['dsh-ma-empty', className].filter(Boolean).join(' ')
  const resolvedAction =
    action !== undefined && action !== null ? (
      action
    ) : actionLabel !== undefined || onAction !== undefined ? (
      <Button variant="primary" size="md" onClick={onAction}>
        {actionLabel ?? title}
      </Button>
    ) : null

  return (
    <div className={classes}>
      {icon !== undefined && icon !== null ? (
        <span className="dsh-ma-empty-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <p className="dsh-ma-empty-title">{title}</p>
      {description !== undefined &&
      description !== null &&
      description !== '' ? (
        <p className="dsh-ma-empty-desc">{description}</p>
      ) : null}
      {extra !== undefined && extra !== null ? (
        <div className="dsh-ma-empty-extra">{extra}</div>
      ) : null}
      {resolvedAction !== null ? (
        <div className="dsh-ma-empty-action">{resolvedAction}</div>
      ) : null}
    </div>
  )
}

export const emptyStateStyles = `
.dsh-ma-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 16px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
  text-align: center;
}

.dsh-ma-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-empty-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-empty-desc {
  margin: 0;
  max-width: 480px;
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-empty-extra {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 4px;
}

.dsh-ma-empty-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 4px;
}
`
