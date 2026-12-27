import type { ReactNode } from 'react'
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCheckCircle,
  IconInfo,
} from './Icons.tsx'

export type BannerVariant = 'info' | 'warn' | 'error' | 'success'
export type BannerTone = BannerVariant

export interface BannerProps {
  variant?: BannerVariant
  /** Alias for variant, matching dsh-session-settings. */
  tone?: BannerVariant
  icon?: ReactNode
  title?: ReactNode
  description?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  role?: 'status' | 'alert'
  className?: string
}

function defaultBannerIcon(variant: BannerVariant): ReactNode {
  switch (variant) {
    case 'warn':
      return <IconAlertTriangle size={16} />
    case 'error':
      return <IconAlertCircle size={16} />
    case 'success':
      return <IconCheckCircle size={16} />
    case 'info':
    default:
      return <IconInfo size={16} />
  }
}

export function Banner({
  variant,
  tone,
  icon,
  title,
  description,
  children,
  actions,
  role,
  className,
}: BannerProps) {
  const resolved = variant ?? tone ?? 'info'
  const classes = ['dsh-ma-banner', 'dsh-ma-banner--' + resolved, className]
    .filter(Boolean)
    .join(' ')
  const computedRole = role ?? (resolved === 'error' ? 'alert' : 'status')
  const body = description ?? children
  const hasTitle = title !== undefined && title !== null && title !== ''
  const hasBody = body !== undefined && body !== null && body !== ''

  return (
    <div className={classes} role={computedRole}>
      <span className="dsh-ma-banner-icon" aria-hidden="true">
        {icon ?? defaultBannerIcon(resolved)}
      </span>
      <div className="dsh-ma-banner-body">
        {hasTitle ? <p className="dsh-ma-banner-title">{title}</p> : null}
        {hasBody ? <div className="dsh-ma-banner-desc">{body}</div> : null}
      </div>
      {actions !== undefined && actions !== null ? (
        <div className="dsh-ma-banner-actions">{actions}</div>
      ) : null}
    </div>
  )
}

export const bannerStyles = `
.dsh-ma-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px 12px;
  padding: 12px 16px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-banner-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  margin-top: 2px;
}

.dsh-ma-banner-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1 1 200px;
  min-width: 0;
}

.dsh-ma-banner-title {
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-banner-desc {
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-banner-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: none;
  align-self: center;
}

.dsh-ma-banner--info {
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, transparent);
}

.dsh-ma-banner--info .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-business-primary);
}

.dsh-ma-banner--warn {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
}

.dsh-ma-banner--warn .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-warn-primary);
}

.dsh-ma-banner--error {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 24%, transparent);
  background: var(--dsw-alias-interactive-bg-hover-danger);
}

.dsh-ma-banner--error .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-banner--success {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 24%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent);
}

.dsh-ma-banner--success .dsh-ma-banner-icon {
  color: var(--dsw-alias-state-success-primary);
}
`
