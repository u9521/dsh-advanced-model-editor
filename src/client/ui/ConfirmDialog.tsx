import { useRef, type ReactNode } from 'react'
import { Button } from './Button.tsx'
import { IconAlertTriangle, IconInfo } from './Icons.tsx'
import { Modal } from './Modal.tsx'

export type ConfirmDialogVariant = 'danger' | 'primary'

export interface ConfirmDetailItem {
  label: ReactNode
  value?: ReactNode
}

export interface ConfirmDialogProps {
  open: boolean
  variant?: ConfirmDialogVariant
  title: ReactNode
  description?: ReactNode
  details?: readonly ConfirmDetailItem[] | ReactNode
  note?: ReactNode
  children?: ReactNode
  cancelLabel?: string
  confirmLabel?: string
  closeLabel?: string
  busy?: boolean
  /** Alias for busy. */
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
  maxWidth?: number
  zIndex?: number
}

function isDetailList(
  value: readonly ConfirmDetailItem[] | ReactNode,
): value is readonly ConfirmDetailItem[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) => item !== null && typeof item === 'object' && 'label' in item,
    )
  )
}

export function ConfirmDialog({
  open,
  variant = 'danger',
  title,
  description,
  details,
  note,
  children,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  closeLabel = 'Close',
  busy = false,
  loading = false,
  onCancel,
  onConfirm,
  maxWidth,
  zIndex,
}: ConfirmDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null)
  const isBusy = busy || loading
  const titleIcon =
    variant === 'danger' ? (
      <span className="dsh-ma-confirm-icon--danger" aria-hidden="true">
        <IconAlertTriangle size={16} />
      </span>
    ) : (
      <span className="dsh-ma-confirm-icon--primary" aria-hidden="true">
        <IconInfo size={16} />
      </span>
    )

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      titleIcon={titleIcon}
      closeLabel={closeLabel}
      size="sm"
      maxWidth={maxWidth}
      zIndex={zIndex}
      busy={isBusy}
      dismissible={!isBusy}
      initialFocusRef={cancelButtonRef}
      footer={
        <>
          <Button
            ref={cancelButtonRef}
            variant="secondary"
            size="md"
            disabled={isBusy}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant === 'danger' ? 'danger' : 'primary'}
            size="md"
            loading={isBusy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {description !== undefined &&
      description !== null &&
      description !== '' ? (
        <p className="dsh-ma-modal-desc">{description}</p>
      ) : null}
      {isDetailList(details) ? (
        <ul className="dsh-ma-confirm-list">
          {details.map((item, idx) => (
            <li key={idx} className="dsh-ma-confirm-item">
              <span className="dsh-ma-confirm-label">{item.label}</span>
              {item.value !== undefined &&
              item.value !== null &&
              item.value !== '' ? (
                <span className="dsh-ma-confirm-value">{item.value}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        details
      )}
      {note !== undefined && note !== null && note !== '' ? (
        <p className="dsh-ma-confirm-note">{note}</p>
      ) : null}
      {children}
    </Modal>
  )
}

export const confirmDialogStyles = `
.dsh-ma-confirm-icon--danger {
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-state-error-primary);
}

.dsh-ma-confirm-icon--primary {
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-state-business-primary);
}

.dsh-ma-confirm-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
}

.dsh-ma-confirm-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  font-size: 13px;
  line-height: 20px;
}

.dsh-ma-confirm-item + .dsh-ma-confirm-item {
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}

.dsh-ma-confirm-label {
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.dsh-ma-confirm-value {
  font-family: var(--ds-font-family-code);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}

.dsh-ma-confirm-note {
  margin: 0;
  padding: 8px 12px;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
  border-radius: var(--dsw-radius-md);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-warn-label, var(--dsw-alias-state-warn-primary));
}
`
