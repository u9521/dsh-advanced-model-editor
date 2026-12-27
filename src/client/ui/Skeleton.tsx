import type { HTMLAttributes } from 'react'

export interface SkeletonListProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'aria-label'
> {
  rows?: number
  ariaLabel?: string
}

export function SkeletonList({
  rows = 4,
  ariaLabel = 'Loading',
  className,
  ...rest
}: SkeletonListProps) {
  const classes = ['dsh-ma-list-shell', 'dsh-ma-skeleton-list', className]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={classes} aria-busy="true" aria-label={ariaLabel} {...rest}>
      {Array.from({ length: Math.max(1, rows) }, (_, index) => {
        const short = index % 2 === 1
        return (
          <div key={index} className="dsh-ma-skeleton-row" aria-hidden="true">
            <span className="dsh-ma-skeleton-fill dsh-ma-sk-icon" />
            <div className="dsh-ma-sk-main">
              <div className="dsh-ma-sk-line">
                <span
                  className={
                    short
                      ? 'dsh-ma-skeleton-fill dsh-ma-sk-title dsh-ma-sk-title--short'
                      : 'dsh-ma-skeleton-fill dsh-ma-sk-title'
                  }
                />
                <span className="dsh-ma-skeleton-fill dsh-ma-sk-badge" />
              </div>
              <span className="dsh-ma-skeleton-fill dsh-ma-sk-meta" />
            </div>
            <span className="dsh-ma-skeleton-fill dsh-ma-sk-action" />
          </div>
        )
      })}
    </div>
  )
}

export const skeletonStyles = `
.dsh-ma-skeleton-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 8px 12px;
}

.dsh-ma-skeleton-row + .dsh-ma-skeleton-row {
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}

.dsh-ma-skeleton-fill {
  display: block;
  border-radius: var(--dsw-radius-xs);
  background: var(--dsw-alias-bg-skeleton);
  animation: dsh-ma-skeleton-pulse 2s cubic-bezier(0.36, 0, 0.64, 1) infinite;
}

@keyframes dsh-ma-skeleton-pulse {
  0% { opacity: 1; }
  40% { opacity: 0.55; }
  80%, 100% { opacity: 1; }
}

.dsh-ma-sk-icon { width: 28px; height: 28px; border-radius: var(--dsw-radius-sm); flex: none; }
.dsh-ma-sk-main { display: flex; flex-direction: column; gap: 6px; flex: 1 1 auto; min-width: 0; }
.dsh-ma-sk-line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dsh-ma-sk-title { width: 42%; height: 12px; }
.dsh-ma-sk-title--short { width: 28%; }
.dsh-ma-sk-badge { width: 48px; height: 16px; border-radius: 999px; flex: none; }
.dsh-ma-sk-meta { width: 40%; height: 12px; }
.dsh-ma-sk-action { width: 32px; height: 20px; border-radius: 999px; flex: none; }

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-skeleton-fill {
    animation: none;
  }
}
`
