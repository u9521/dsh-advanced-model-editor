import { badgeStyles } from './Badge.tsx'
import { bannerStyles } from './Banner.tsx'
import { buttonStyles } from './Button.tsx'
import { checkboxStyles } from './Checkbox.tsx'
import { confirmDialogStyles } from './ConfirmDialog.tsx'
import { emptyStateStyles } from './EmptyState.tsx'
import { formControlsStyles } from './FormControls.tsx'
import { iconStyles } from './Icons.tsx'
import { layoutShellStyles } from './LayoutShell.tsx'
import { listShellStyles } from './ListShell.tsx'
import { modalStyles } from './Modal.tsx'
import { searchInputStyles } from './SearchInput.tsx'
import { skeletonStyles } from './Skeleton.tsx'
import { switchStyles } from './Switch.tsx'

export const baseStyles = `
[hidden] { display: none !important; }

.dsh-ma-root,
.dsh-ma-root *,
.dsh-ma-root *::before,
.dsh-ma-root *::after,
.dsh-ma-modal-root,
.dsh-ma-modal-root *,
.dsh-ma-modal-root *::before,
.dsh-ma-modal-root *::after {
  box-sizing: border-box;
}

.dsh-ma-root {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: none;
  padding: 0;
  background: transparent;
  font-family: var(--dsw-font-family, inherit);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-root [hidden],
.dsh-ma-modal-root [hidden] {
  display: none !important;
}

.dsh-ma-mono {
  font-family: var(--ds-font-family-code);
  font-size: 12px;
}

.dsh-ma-num {
  font-variant-numeric: tabular-nums;
}

.dsh-ma-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.dsh-ma-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.dsh-ma-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dsh-ma-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  min-width: 0;
}

.dsh-ma-scroll {
  overflow: auto;
  overscroll-behavior: contain;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-ma-text-secondary {
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-text-tertiary {
  color: var(--dsw-alias-label-tertiary);
}

.dsh-ma-text-error {
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-divider {
  height: 0;
  border: 0;
  border-top: 0.5px solid var(--dsw-alias-border-l3);
  margin: 0;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-root *,
  .dsh-ma-modal-root * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`

export const CSS = [
  baseStyles,
  iconStyles,
  buttonStyles,
  switchStyles,
  checkboxStyles,
  badgeStyles,
  bannerStyles,
  emptyStateStyles,
  skeletonStyles,
  searchInputStyles,
  listShellStyles,
  formControlsStyles,
  layoutShellStyles,
  modalStyles,
  confirmDialogStyles,
].join('\n')

export const UI_KIT_CSS = CSS

export function composeStyles(...extraStyles: readonly string[]): string {
  return [CSS, ...extraStyles].filter(Boolean).join('\n')
}

export default CSS
