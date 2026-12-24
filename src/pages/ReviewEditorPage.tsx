import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES, toRestaurantDetail } from '../constants/routes'
import { LoginGate } from '../features/auth/LoginGate'
import { ReviewDeleteDialog } from '../features/reviews/ReviewDeleteDialog'
import { ReviewForm } from '../features/reviews/ReviewForm'
import type { ReviewDraft } from '../features/reviews/reviewValidation'
import { isApiError, restaurantService, reviewService } from '../services'
import type { Id, Review } from '../types'
import styles from './ReviewEditorPage.module.css'

interface ReviewEditorPageProps {
  /** new: 후기 작성(/reviews/new?restaurantId=) · edit: 후기 수정(/reviews/:id/edit) */
  mode: 'new' | 'edit'
}

type EditorLoadState =
  | { status: 'loading' }
  | { status: 'ready'; restaurantId: Id; restaurantName: string; review?: Review }
  | { status: 'forbidden' }
  | { status: 'notFound'; message: string }
  | { status: 'error'; message: string }

export function ReviewEditorPage({ mode }: ReviewEditorPageProps) {
  return (
    <LoginGate message={LABELS.LOGIN_REQUIRED}>
      <ReviewEditorContent mode={mode} />
    </LoginGate>
  )
}

function ReviewEditorContent({ mode }: ReviewEditorPageProps) {
  const navigate = useNavigate()
  const { id: reviewId } = useParams()
  const [searchParams] = useSearchParams()
  const queryRestaurantId = searchParams.get('restaurantId') ?? ''

  const [state, setState] = useState<EditorLoadState>({ status: 'loading' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  useEffect(() => {
    let active = true

    async function loadEditorTarget() {
      setState({ status: 'loading' })
      setSubmitError('')

      try {
        if (mode === 'new') {
          if (!queryRestaurantId) {
            if (active) {
              setState({
                status: 'notFound',
                message: '후기를 작성할 식당 정보가 없어요. 식당 상세에서 다시 들어와 주세요.',
              })
            }
            return
          }

          const { data: restaurant } =
            await restaurantService.getById(queryRestaurantId)
          if (active) {
            setState({
              status: 'ready',
              restaurantId: restaurant.id,
              restaurantName: restaurant.name,
            })
          }
          return
        }

        if (!reviewId) {
          if (active) {
            setState({
              status: 'notFound',
              message: '수정할 후기 정보를 찾을 수 없어요.',
            })
          }
          return
        }

        const { data: review } = await reviewService.getMineById(reviewId)
        let restaurantName = '식당'
        try {
          const { data: restaurant } = await restaurantService.getById(
            review.restaurantId,
          )
          restaurantName = restaurant.name
        } catch {
          restaurantName = '선택한 식당'
        }

        if (active) {
          setState({
            status: 'ready',
            restaurantId: review.restaurantId,
            restaurantName,
            review,
          })
        }
      } catch (error) {
        if (!active) return
        if (isApiError(error) && error.status === 403) {
          setState({ status: 'forbidden' })
        } else if (isApiError(error) && error.status === 404) {
          setState({
            status: 'notFound',
            message:
              mode === 'new'
                ? '식당 정보를 찾을 수 없어요.'
                : '수정할 후기를 찾을 수 없어요.',
          })
        } else {
          setState({
            status: 'error',
            message: '후기 작성 화면을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
          })
        }
      }
    }

    void loadEditorTarget()
    return () => {
      active = false
    }
  }, [mode, queryRestaurantId, reviewId])

  async function handleSubmit(draft: ReviewDraft) {
    if (state.status !== 'ready' || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError('')
    try {
      if (mode === 'new') {
        await reviewService.create({
          restaurantId: state.restaurantId,
          rating: draft.rating,
          content: draft.content,
          isAnonymous: draft.isAnonymous,
          media: draft.media,
        })
      } else if (reviewId) {
        await reviewService.update(reviewId, {
          rating: draft.rating,
          content: draft.content,
          isAnonymous: draft.isAnonymous,
          media: draft.media,
        })
      }
      navigate(toRestaurantDetail(state.restaurantId), { replace: true })
    } catch (error) {
      setSubmitError(
        isApiError(error)
          ? error.message
          : '후기를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleConfirmDelete() {
    if (state.status !== 'ready' || !reviewId || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError('')
    try {
      await reviewService.remove(reviewId)
      setDeleteDialogOpen(false)
      navigate(toRestaurantDetail(state.restaurantId), { replace: true })
    } catch (error) {
      setDeleteDialogOpen(false)
      setSubmitError(
        isApiError(error)
          ? error.message
          : '후기를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        {state.status === 'loading' && (
          <div className={styles.stateBox} role="status" aria-live="polite">
            <div className={styles.loaderDots} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className={styles.stateDesc}>후기 화면을 준비하고 있어요.</p>
          </div>
        )}

        {state.status === 'forbidden' && (
          <div className={styles.stateBox} role="alert">
            <span
              className={`material-symbols-rounded material-symbols-rounded--lg ${styles.stateIcon}`}
              aria-hidden="true"
            >
              lock
            </span>
            <h1 className={styles.stateTitle}>수정 권한이 없어요</h1>
            <p className={styles.stateDesc}>
              본인이 작성한 후기만 수정하거나 삭제할 수 있어요.
            </p>
            <Link className={styles.primaryLink} to={ROUTES.RESTAURANTS}>
              맛집 목록으로 가기
            </Link>
          </div>
        )}

        {(state.status === 'notFound' || state.status === 'error') && (
          <div className={styles.stateBox} role="alert">
            <span
              className={`material-symbols-rounded material-symbols-rounded--lg ${styles.stateIcon}`}
              aria-hidden="true"
            >
              error_outline
            </span>
            <h1 className={styles.stateTitle}>
              {state.status === 'notFound'
                ? LABELS.NOT_FOUND_TITLE
                : LABELS.ERROR_TITLE}
            </h1>
            <p className={styles.stateDesc}>{state.message}</p>
            <Link className={styles.primaryLink} to={ROUTES.RESTAURANTS}>
              맛집 목록으로 가기
            </Link>
          </div>
        )}

        {state.status === 'ready' && (
          <>
            <ReviewForm
              mode={mode}
              restaurantName={state.restaurantName}
              initialValues={
                state.review
                  ? {
                      rating: state.review.rating,
                      content: state.review.content,
                      isAnonymous: state.review.isAnonymous,
                      media: state.review.media ?? [],
                    }
                  : undefined
              }
              isSubmitting={isSubmitting}
              submitError={submitError}
              onSubmit={handleSubmit}
              onCancel={() => navigate(toRestaurantDetail(state.restaurantId))}
              onRequestDelete={
                mode === 'edit' ? () => setDeleteDialogOpen(true) : undefined
              }
            />

            <ReviewDeleteDialog
              open={deleteDialogOpen}
              isDeleting={isSubmitting}
              onCancel={() => setDeleteDialogOpen(false)}
              onConfirm={() => void handleConfirmDelete()}
            />
          </>
        )}
      </section>
    </div>
  )
}
