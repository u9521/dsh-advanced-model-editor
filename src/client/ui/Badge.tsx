import type { HTMLAttributes, ReactNode } from 'react'

export type BadgeVariant =
  'neutral' | 'outline' | 'info' | 'warn' | 'danger' | 'success'

export type StateDotVariant =
  'active' | 'info' | 'warn' | 'success' | 'danger' | 'neutral'

export interface StateDotProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: StateDotVariant
}

export function StateDot({
  variant = 'active',
  className,
  ...rest
}: StateDotProps) {
  const dotVariant = variant === 'info' ? 'active' : variant
  const classes = ['dsh-ma-dot', 'dsh-ma-dot--' + dotVariant, className]
    .filter(Boolean)
    .join(' ')
  return <span className={classes} aria-hidden="true" {...rest} />
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  dot?: StateDotVariant
  children?: ReactNode
}

export function Badge({
  variant = 'neutral',
  dot,
  className,
  children,
  ...rest
}: BadgeProps) {
  const classes = ['dsh-ma-badge', 'dsh-ma-badge--' + variant, className]
    .filter(Boolean)
    .join(' ')
  return (
    <span className={classes} {...rest}>
      {dot !== undefined ? <StateDot variant={dot} /> : null}
      {children}
    </span>
  )
}

export const badgeStyles = `
.dsh-ma-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  corner-shape: round;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.dsh-ma-badge--neutral {
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-badge--outline {
  background: transparent;
  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l4);
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-badge--info {
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent);
  color: var(--dsw-alias-state-business-primary);
}

.dsh-ma-badge--warn {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
  color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary));
}

.dsh-ma-badge--danger {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent);
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-badge--success {
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent);
  color: var(--dsw-alias-state-success-primary);
}

.dsh-ma-dot {
  display: inline-block;
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  corner-shape: round;
}

.dsh-ma-dot--active {
  background: var(--dsw-alias-state-business-primary);
  animation: dsh-ma-dot-pulse 1.8s var(--ds-ease-in-out) infinite;
}

.dsh-ma-dot--warn {
  background: var(--dsw-alias-state-warn-primary);
}

.dsh-ma-dot--success {
  background: var(--dsw-alias-state-success-primary);
}

.dsh-ma-dot--danger {
  background: var(--dsw-alias-state-error-primary);
}

.dsh-ma-dot--neutral {
  background: var(--dsw-alias-border-l4);
}

@keyframes dsh-ma-dot-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-dot--active {
    animation: none;
  }
}
`
