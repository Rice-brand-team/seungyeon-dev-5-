import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { LABELS } from '../../constants/labels'
import { toReviewEdit } from '../../constants/routes'
import { isApiError, reviewService, userService } from '../../services'
import type { Id, Review, User } from '../../types'
import { RatingStars } from './RatingStars'
import { ReviewDeleteDialog } from './ReviewDeleteDialog'
import { formatReviewDate, isReviewOwner } from './reviewValidation'
import styles from './ReviewList.module.css'

const REVIEW_PAGE_SIZE = 5

export interface ReviewListProps {
  restaurantId: Id
  onReviewChanged?: () => void
}

export function ReviewList({
  restaurantId,
  onReviewChanged,
}: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pending, setPending] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [deletingReviewId, setDeletingReviewId] = useState<Id | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const [reviewResponse, meResponse] = await Promise.all([
          reviewService.listByRestaurant(restaurantId, {
            page,
            limit: REVIEW_PAGE_SIZE,
          }),
          userService.getMeOrNull(),
        ])

        if (!active) return
        setCurrentUser(meResponse.data)
        setReviews((previous) =>
          page === 1
            ? reviewResponse.data
            : [
                ...previous,
                ...reviewResponse.data.filter(
                  (review) => !previous.some((item) => item.id === review.id),
                ),
              ],
        )
        setTotal(reviewResponse.meta.total)
        setError('')
      } catch {
        if (active) setError('후기를 불러오지 못했어요.')
      } finally {
        if (active) setPending(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [restaurantId, page, retry])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(''), 2200)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  async function handleConfirmDelete() {
    if (!deletingReviewId || isDeleting) return
    setIsDeleting(true)
    setError('')
    try {
      await reviewService.remove(deletingReviewId)
      setReviews((prev) => prev.filter((item) => item.id !== deletingReviewId))
      setTotal((prev) => Math.max(0, prev - 1))
      setDeletingReviewId(null)
      setToastMessage('후기를 삭제했어요.')
      onReviewChanged?.()
    } catch (removeError) {
      setDeletingReviewId(null)
      setError(
        isApiError(removeError)
          ? removeError.message
          : '후기를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className={styles.wrapper}>
      {toastMessage && (
        <p className={styles.toast} role="status" aria-live="polite">
          {toastMessage}
        </p>
      )}

      {reviews.length > 0 && (
        <ul className={styles.list}>
          {reviews.map((review) => {
            const ownReview = isReviewOwner(review, currentUser)
            const isAdmin = currentUser?.role === 'admin'
            const canDelete = ownReview || isAdmin
            return (
              <li key={review.id} className={styles.item}>
                <div className={styles.topRow}>
                  <span className={styles.author}>
                    {review.isAnonymous
                      ? LABELS.ANONYMOUS
                      : review.authorDisplayName}{' '}
                    · <span className="bj-tabular-nums">{formatReviewDate(review.createdAt)}</span>
                  </span>
                  <RatingStars value={review.rating} readOnly />
                </div>

                <p className={styles.content}>{review.content}</p>

                {review.media && review.media.length > 0 && (
                  <div className={styles.mediaGrid}>
                    {review.media.map((item) => (
                      <div key={item.id} className={styles.mediaItem}>
                        {item.kind === 'image' ? (
                          <img
                            src={item.dataUrl}
                            alt={`후기 사진: ${item.name}`}
                            className={styles.mediaAsset}
                            loading="lazy"
                          />
                        ) : (
                          <video
                            src={item.dataUrl}
                            className={styles.mediaAsset}
                            controls
                            playsInline
                            preload="metadata"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {canDelete && (
                  <div className={styles.bottomRow}>
                    <div className={styles.ownerActions}>
                      {ownReview && (
                        <Link
                          className={styles.editLink}
                          to={toReviewEdit(review.id)}
                        >
                          수정
                        </Link>
                      )}
                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => setDeletingReviewId(review.id)}
                      >
                        {ownReview ? '삭제' : '관리자 삭제'}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {pending ? (
        <p className={styles.meta} role="status">
          후기를 불러오는 중이에요.
        </p>
      ) : error ? (
        <div role="alert" className={styles.errorBox}>
          <p>{error}</p>
          <button
            className={styles.secondaryButton}
            type="button"
            onClick={() => {
              setPending(true)
              setError('')
              setRetry((value) => value + 1)
            }}
          >
            {LABELS.RETRY}
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <p className={styles.meta}>아직 등록된 후기가 없어요.</p>
      ) : (
        reviews.length < total && (
          <button
            type="button"
            className={`${styles.secondaryButton} bj-tabular-nums`}
            onClick={() => {
              setPending(true)
              setPage((value) => value + 1)
            }}
          >
            후기 더 보기 ({reviews.length}/{total})
          </button>
        )
      )}

      <ReviewDeleteDialog
        open={deletingReviewId !== null}
        isDeleting={isDeleting}
        onCancel={() => setDeletingReviewId(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  )
}
