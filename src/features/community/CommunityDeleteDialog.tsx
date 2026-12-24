import { useEffect } from 'react'
import { LABELS } from '../../constants/labels'
import styles from './CommunityDeleteDialog.module.css'

export interface CommunityDeleteDialogProps {
  open: boolean
  title?: string
  description?: string
  isDeleting?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function CommunityDeleteDialog({
  open,
  title = '게시글을 삭제할까요?',
  description = '삭제한 글은 다시 되돌릴 수 없어요.',
  isDeleting = false,
  onCancel,
  onConfirm,
}: CommunityDeleteDialogProps) {
  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isDeleting) onCancel()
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
        aria-labelledby="community-delete-title"
        aria-describedby="community-delete-desc"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className={styles.title} id="community-delete-title">
          {title}
        </h2>
        <p className={styles.description} id="community-delete-desc">
          {description}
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
