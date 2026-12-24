import { useEffect } from 'react'
import { LABELS } from '../../constants/labels'
import styles from './ReviewDeleteDialog.module.css'

export interface ReviewDeleteDialogProps {
  open: boolean
  isDeleting?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ReviewDeleteDialog({
  open,
  isDeleting = false,
  onCancel,
  onConfirm,
}: ReviewDeleteDialogProps) {
  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, isDeleting, onCancel])

  if (!open) return null

  return (
    <div
      className={styles.overlay}
      role="presentation"
      onClick={() => {
        if (!isDeleting) onCancel()
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-delete-title"
        aria-describedby="review-delete-description"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className={styles.title} id="review-delete-title">
          {LABELS.REVIEW_DELETE_TITLE}
        </h2>
        <p className={styles.description} id="review-delete-description">
          {LABELS.REVIEW_DELETE_DESCRIPTION}
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            disabled={isDeleting}
            onClick={onCancel}
          >
            {LABELS.CANCEL}
          </button>
          <button
            type="button"
            className={styles.deleteButton}
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting ? '삭제 중…' : LABELS.DELETE}
          </button>
        </div>
      </div>
    </div>
  )
}
