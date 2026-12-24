import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { LABELS } from '../../constants/labels'
import type { ReviewMedia } from '../../types'
import { RatingStars } from './RatingStars'
import {
  MAX_REVIEW_MEDIA_COUNT,
  processReviewMediaFiles,
} from './reviewMedia'
import {
  REVIEW_CONTENT_MAX_LENGTH,
  REVIEW_CONTENT_MIN_LENGTH,
  validateReviewDraft,
  type ReviewDraft,
  type ReviewFieldErrors,
} from './reviewValidation'
import styles from './ReviewForm.module.css'

export interface ReviewFormProps {
  mode: 'new' | 'edit'
  restaurantName: string
  initialValues?: Partial<ReviewDraft>
  isSubmitting?: boolean
  submitError?: string
  onSubmit: (draft: ReviewDraft) => Promise<void> | void
  onCancel: () => void
  onRequestDelete?: () => void
}

export function ReviewForm({
  mode,
  restaurantName,
  initialValues,
  isSubmitting = false,
  submitError = '',
  onSubmit,
  onCancel,
  onRequestDelete,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialValues?.rating ?? 0)
  const [content, setContent] = useState(initialValues?.content ?? '')
  const [isAnonymous, setIsAnonymous] = useState(
    initialValues?.isAnonymous ?? false,
  )
  const [media, setMedia] = useState<ReviewMedia[]>(initialValues?.media ?? [])
  const [mediaError, setMediaError] = useState('')
  const [isProcessingMedia, setIsProcessingMedia] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<ReviewFieldErrors>({})
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const trimmedLength = content.trim().length

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const { files } = event.currentTarget
    if (!files || files.length === 0) return

    setIsProcessingMedia(true)
    setMediaError('')
    try {
      const { added, errors } = await processReviewMediaFiles(
        files,
        media.length,
      )
      if (added.length > 0) {
        setMedia((prev) => [...prev, ...added])
      }
      if (errors.length > 0) {
        setMediaError(errors[0])
      }
    } finally {
      setIsProcessingMedia(false)
      event.currentTarget.value = ''
    }
  }

  function handleRemoveMedia(mediaId: string) {
    setMedia((prev) => prev.filter((item) => item.id !== mediaId))
    setMediaError('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const draft: ReviewDraft = { rating, content, isAnonymous, media }
    const errors = validateReviewDraft(draft)

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    void onSubmit(draft)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <span className={styles.demoBadge}>{LABELS.DEMO_DATA}</span>
        <h1 className={styles.title}>
          {mode === 'new' ? '후기 작성' : '후기 수정'}
        </h1>
        <p className={styles.restaurantName}>{restaurantName}</p>
      </div>

      <fieldset className={styles.section} disabled={isSubmitting}>
        <legend className={styles.label}>점심 만족도 별점</legend>
        <RatingStars
          value={rating}
          onChange={(next) => {
            setRating(next)
            if (fieldErrors.rating) {
              setFieldErrors((prev) => ({ ...prev, rating: undefined }))
            }
          }}
        />
        {fieldErrors.rating && (
          <p className={styles.error} role="alert">
            {fieldErrors.rating}
          </p>
        )}
      </fieldset>

      <div className={styles.section}>
        <div className={styles.labelRow}>
          <label className={styles.label} htmlFor="review-content">
            방문 후기
          </label>
          <span className={`${styles.charCount} bj-tabular-nums`}>
            {trimmedLength}/{REVIEW_CONTENT_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id="review-content"
          name="content"
          className={`${styles.textarea}${fieldErrors.content ? ` ${styles.textareaError}` : ''}`}
          value={content}
          maxLength={REVIEW_CONTENT_MAX_LENGTH}
          placeholder={`맛, 가격대, 웨이팅, 혼밥이나 단체 식사 분위기 등을 ${REVIEW_CONTENT_MIN_LENGTH}자 이상 남겨 주세요.`}
          aria-invalid={Boolean(fieldErrors.content)}
          aria-describedby={fieldErrors.content ? 'review-content-error' : 'review-content-hint'}
          disabled={isSubmitting}
          onChange={(event) => {
            setContent(event.currentTarget.value)
            if (fieldErrors.content) {
              setFieldErrors((prev) => ({ ...prev, content: undefined }))
            }
          }}
        />
        {fieldErrors.content ? (
          <p id="review-content-error" className={styles.error} role="alert">
            {fieldErrors.content}
          </p>
        ) : (
          <p id="review-content-hint" className={styles.hint}>
            작성한 후기는 이 브라우저에 시연용으로 저장돼요.
          </p>
        )}
      </div>

      <div className={styles.section}>
        <div className={styles.labelRow}>
          <span className={styles.label}>사진 · 영상 첨부 (선택)</span>
          <span className={`${styles.charCount} bj-tabular-nums`}>
            {media.length}/{MAX_REVIEW_MEDIA_COUNT}
          </span>
        </div>

        <input
          ref={fileInputRef}
          id="review-media-input"
          type="file"
          accept="image/*,video/*"
          multiple
          className={styles.hiddenInput}
          disabled={
            isSubmitting ||
            isProcessingMedia ||
            media.length >= MAX_REVIEW_MEDIA_COUNT
          }
          onChange={(event) => void handleFileChange(event)}
        />

        <button
          type="button"
          className={styles.uploadButton}
          disabled={
            isSubmitting ||
            isProcessingMedia ||
            media.length >= MAX_REVIEW_MEDIA_COUNT
          }
          onClick={() => fileInputRef.current?.click()}
        >
          <span
            className="material-symbols-rounded material-symbols-rounded--md"
            aria-hidden="true"
          >
            add_photo_alternate
          </span>
          <span>
            {isProcessingMedia
              ? '파일 불러오는 중…'
              : media.length >= MAX_REVIEW_MEDIA_COUNT
                ? `최대 ${MAX_REVIEW_MEDIA_COUNT}개까지 첨부되었어요`
                : '사진 · 영상 추가하기'}
          </span>
        </button>

        <p className={styles.hint}>
          사진(10MB 이하) 또는 짧은 영상(4MB 이하)을 최대 {MAX_REVIEW_MEDIA_COUNT}개 첨부할 수 있어요.
        </p>

        {mediaError && (
          <p className={styles.error} role="alert">
            {mediaError}
          </p>
        )}

        {media.length > 0 && (
          <div className={styles.mediaGrid}>
            {media.map((item) => (
              <div key={item.id} className={styles.mediaItem}>
                {item.kind === 'image' ? (
                  <img
                    src={item.dataUrl}
                    alt={`첨부 사진: ${item.name}`}
                    className={styles.mediaPreview}
                  />
                ) : (
                  <video
                    src={item.dataUrl}
                    className={styles.mediaPreview}
                    controls
                    muted
                    playsInline
                    preload="metadata"
                  />
                )}
                <button
                  type="button"
                  className={styles.mediaRemoveButton}
                  aria-label={`${item.name} 첨부 삭제`}
                  disabled={isSubmitting}
                  onClick={() => handleRemoveMedia(item.id)}
                >
                  <span
                    className="material-symbols-rounded material-symbols-rounded--sm"
                    aria-hidden="true"
                  >
                    close
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <label className={styles.anonymousRow}>
        <input
          type="checkbox"
          checked={isAnonymous}
          disabled={isSubmitting}
          onChange={(event) => setIsAnonymous(event.currentTarget.checked)}
        />
        <span className={styles.anonymousCopy}>
          <strong>익명으로 작성하기</strong>
          <span>화면에 작성자 이름 대신 &ldquo;{LABELS.ANONYMOUS}&rdquo;으로 표시돼요. 수정·삭제 권한은 그대로 유지돼요.</span>
        </span>
      </label>

      {submitError && (
        <p className={styles.error} role="alert">
          {submitError}
        </p>
      )}

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? mode === 'new'
              ? '후기 등록 중…'
              : '후기 수정 중…'
            : mode === 'new'
              ? '후기 등록하기'
              : '후기 수정하기'}
        </button>

        <div className={styles.secondaryActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            disabled={isSubmitting}
            onClick={onCancel}
          >
            {LABELS.CANCEL}
          </button>

          {mode === 'edit' && onRequestDelete && (
            <button
              type="button"
              className={styles.dangerButton}
              disabled={isSubmitting}
              onClick={onRequestDelete}
            >
              후기 삭제하기
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
