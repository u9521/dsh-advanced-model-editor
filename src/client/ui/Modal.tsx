import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react'
import { IconButton } from './Button.tsx'
import { IconClose } from './Icons.tsx'
import { usePortalRoot } from './PortalContext.tsx'
import { Z_INDEX } from './z-index.ts'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

export const MODAL_SIZE_WIDTHS: Record<ModalSize, number> = {
  sm: 480,
  md: 600,
  lg: 760,
  xl: 920,
}

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  titleIcon?: ReactNode
  headerExtra?: ReactNode
  closeLabel?: string
  size?: ModalSize
  maxWidth?: number
  children?: ReactNode
  footer?: ReactNode
  zIndex?: number
  dismissible?: boolean
  busy?: boolean
  initialFocusRef?: RefObject<HTMLElement | null>
  flushBody?: boolean
  className?: string
  bodyClassName?: string
}

const FOCUSABLE_SELECTOR =
  "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"

const modalStack: string[] = []
const handledKeyEvents = new WeakSet<KeyboardEvent>()

function pushModalStack(id: string): void {
  removeModalStack(id)
  modalStack.push(id)
}

function removeModalStack(id: string): void {
  const index = modalStack.indexOf(id)
  if (index !== -1) modalStack.splice(index, 1)
}

function isTopModal(id: string): boolean {
  return modalStack.length > 0 && modalStack[modalStack.length - 1] === id
}

function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter(
    (el) =>
      el.closest('[hidden]') === null &&
      el.getAttribute('aria-hidden') !== 'true',
  )
}

export function Modal({
  open,
  onClose,
  title,
  description,
  titleIcon,
  headerExtra,
  closeLabel = 'Close',
  size = 'sm',
  maxWidth,
  children,
  footer,
  zIndex = Z_INDEX.MODAL,
  dismissible = true,
  busy = false,
  initialFocusRef,
  flushBody = false,
  className,
  bodyClassName,
}: ModalProps) {
  const instanceId = useId()
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const wasOpenRef = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const canDismiss = dismissible && !busy
  const dismissibleRef = useRef(canDismiss)
  dismissibleRef.current = canDismiss
  const openRef = useRef(open)
  openRef.current = open

  const Portal = usePortalRoot()

  const handleDocumentKeyDown = useRef((event: KeyboardEvent): void => {
    if (!openRef.current || !isTopModal(instanceId)) return
    if (handledKeyEvents.has(event)) return
    handledKeyEvents.add(event)

    if (event.key === 'Escape') {
      if (dismissibleRef.current) {
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
      }
      return
    }

    if (event.key !== 'Tab') return
    const root = dialogRef.current
    if (root === null) return
    const focusable = getFocusableElements(root)
    if (focusable.length === 0) {
      event.preventDefault()
      root.focus()
      return
    }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (first === undefined || last === undefined) return
    const active = document.activeElement
    if (event.shiftKey) {
      if (
        active === first ||
        active === root ||
        active === null ||
        !root.contains(active)
      ) {
        event.preventDefault()
        last.focus()
      }
    } else if (active === last || active === null || !root.contains(active)) {
      event.preventDefault()
      first.focus()
    }
  }).current

  useLayoutEffect(() => {
    if (open && !wasOpenRef.current) {
      pushModalStack(instanceId)
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      wasOpenRef.current = true
      const preferred = initialFocusRef?.current
      if (preferred && preferred.isConnected) {
        preferred.focus()
      } else if (dialogRef.current) {
        const focusable = getFocusableElements(dialogRef.current)
        if (focusable[0]) focusable[0].focus()
        else dialogRef.current.focus()
      }
      return
    }
    if (!open && wasOpenRef.current) {
      removeModalStack(instanceId)
      wasOpenRef.current = false
      const prev = previousFocusRef.current
      previousFocusRef.current = null
      if (prev && prev.isConnected) prev.focus()
    }
  }, [open, instanceId, initialFocusRef])

  useEffect(() => {
    return () => {
      removeModalStack(instanceId)
      if (wasOpenRef.current) {
        wasOpenRef.current = false
        const prev = previousFocusRef.current
        previousFocusRef.current = null
        if (prev && prev.isConnected) prev.focus()
      }
    }
  }, [instanceId])

  if (!open) return null

  const resolvedWidth = maxWidth ?? MODAL_SIZE_WIDTHS[size]
  const dialogClasses = [
    'dsh-ma-modal-dialog',
    'dsh-ma-modal-dialog--' + size,
    flushBody ? 'dsh-ma-modal-dialog--flush' : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ')
  const bodyClasses = [
    'dsh-ma-modal-body',
    flushBody ? 'dsh-ma-modal-body--flush' : undefined,
    bodyClassName,
  ]
    .filter(Boolean)
    .join(' ')

  const hasTitle = title !== undefined && title !== null
  const hasDescription =
    description !== undefined && description !== null && description !== ''
  const hasHeader =
    hasTitle || titleIcon !== undefined || headerExtra !== undefined

  return (
    <Portal onKeyDown={handleDocumentKeyDown}>
      <div
        className="dsh-ma-modal-root"
        role="presentation"
        style={{ zIndex }}
        onKeyDown={(event) => {
          handleDocumentKeyDown(event.nativeEvent)
        }}
      >
        <div
          className="dsh-ma-modal-mask"
          aria-hidden="true"
          onClick={() => {
            if (canDismiss && isTopModal(instanceId)) onClose()
          }}
        />
        <div
          ref={dialogRef}
          tabIndex={-1}
          className={dialogClasses}
          role="dialog"
          aria-modal="true"
          aria-busy={busy || undefined}
          aria-labelledby={hasTitle ? titleId : undefined}
          aria-describedby={hasDescription ? descriptionId : undefined}
          style={{ width: 'min(' + resolvedWidth + 'px, 100%)' }}
        >
          {hasHeader ? (
            <div className="dsh-ma-modal-header">
              <h2
                className="dsh-ma-modal-title"
                id={hasTitle ? titleId : undefined}
              >
                {titleIcon !== undefined && titleIcon !== null ? (
                  <span className="dsh-ma-modal-title-icon" aria-hidden="true">
                    {titleIcon}
                  </span>
                ) : null}
                <span className="dsh-ma-modal-title-text">{title}</span>
              </h2>
              <div className="dsh-ma-modal-header-actions">
                {headerExtra}
                <IconButton
                  aria-label={closeLabel}
                  disabled={!canDismiss}
                  onClick={() => {
                    if (canDismiss) onClose()
                  }}
                  icon={<IconClose size={16} />}
                />
              </div>
            </div>
          ) : null}
          <div className={bodyClasses}>
            {hasDescription ? (
              <p className="dsh-ma-modal-desc" id={descriptionId}>
                {description}
              </p>
            ) : null}
            {children}
          </div>
          {footer !== undefined && footer !== null ? (
            <div className="dsh-ma-modal-footer">{footer}</div>
          ) : null}
        </div>
      </div>
    </Portal>
  )
}

export const modalStyles = `
.dsh-ma-modal-root,
.dsh-ma-modal-root *,
.dsh-ma-modal-root *::before,
.dsh-ma-modal-root *::after {
  box-sizing: border-box;
}

.dsh-ma-modal-root {
  pointer-events: auto;
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
  font-family: var(--dsw-font-family, inherit);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-modal-mask {
  position: absolute;
  inset: 0;
  backdrop-filter: var(--dsw-mask-blur);
  -webkit-backdrop-filter: var(--dsw-mask-blur);
  background: var(--dsw-alias-bg-mask-1);
  animation: dsh-ma-modal-enter var(--ds-transition-duration) var(--ds-ease-in-out);
}

.dsh-ma-modal-dialog {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: min(480px, 100%);
  max-height: calc(100dvh - 48px);
  padding: 0 0 20px;
  overflow: hidden;
  border: 0;
  border-radius: var(--dsw-radius-panel);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: var(--dsw-elevation-prominent);
  animation: dsh-ma-modal-enter var(--ds-transition-duration) var(--ds-ease-in-out);
  font-family: var(--dsw-font-family, inherit);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-modal-dialog--sm { width: min(480px, 100%); }
.dsh-ma-modal-dialog--md { width: min(600px, 100%); }
.dsh-ma-modal-dialog--lg { width: min(760px, 100%); }
.dsh-ma-modal-dialog--xl { width: min(920px, 100%); }

.dsh-ma-modal-dialog--flush {
  gap: 0;
  padding: 0;
}

@keyframes dsh-ma-modal-enter {
  from { opacity: 0; }
  to { opacity: 1; }
}

.dsh-ma-modal-dialog:focus-visible {
  outline: none;
}

.dsh-ma-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: none;
  padding: 20px 24px 0;
}

.dsh-ma-modal-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  line-height: 24px;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-modal-title-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dsh-ma-modal-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dsh-ma-modal-header-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.dsh-ma-modal-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 24px;
  overflow-y: auto;
  overscroll-behavior: contain;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-modal-body--flush {
  gap: 0;
  padding: 0;
  overflow: hidden;
}

.dsh-ma-modal-desc {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}

.dsh-ma-modal-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex: none;
  padding: 0 24px;
}

@media (prefers-reduced-motion: reduce) {
  .dsh-ma-modal-mask,
  .dsh-ma-modal-dialog {
    animation: none;
  }
}
`
