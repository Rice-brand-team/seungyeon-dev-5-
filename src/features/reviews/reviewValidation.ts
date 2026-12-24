import type { Review, ReviewMedia, User } from '../../types'

export const REVIEW_CONTENT_MIN_LENGTH = 5
export const REVIEW_CONTENT_MAX_LENGTH = 1000

export const RATING_SCORES = [1, 2, 3, 4, 5] as const

export const RATING_LABELS: Record<number, string> = {
  1: '아쉬워요',
  2: '별로예요',
  3: '무난해요',
  4: '만족해요',
  5: '추천해요',
}

export interface ReviewDraft {
  rating: number
  content: string
  isAnonymous: boolean
  media: ReviewMedia[]
}

export interface ReviewFieldErrors {
  rating?: string
  content?: string
}

export function validateReviewDraft(draft: ReviewDraft): ReviewFieldErrors {
  const errors: ReviewFieldErrors = {}

  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) {
    errors.rating = '별점을 1~5점 사이로 선택해 주세요.'
  }

  const trimmed = draft.content.trim()
  if (trimmed.length === 0) {
    errors.content = '후기 내용을 입력해 주세요.'
  } else if (trimmed.length < REVIEW_CONTENT_MIN_LENGTH) {
    errors.content = `후기는 ${REVIEW_CONTENT_MIN_LENGTH}자 이상 작성해 주세요.`
  } else if (trimmed.length > REVIEW_CONTENT_MAX_LENGTH) {
    errors.content = `후기는 ${REVIEW_CONTENT_MAX_LENGTH}자 이하로 작성해 주세요.`
  }

  return errors
}

export function isReviewOwner(
  review: Pick<Review, 'userId'>,
  currentUser: Pick<User, 'id'> | null,
): boolean {
  return currentUser !== null && review.userId === currentUser.id
}

export function formatReviewDate(isoDate: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).format(new Date(isoDate))
}
