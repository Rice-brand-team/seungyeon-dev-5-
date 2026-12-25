/**
 * 후기 데이터 통로.
 *
 * 계약서 v2 6번의 아래 API와 같은 입력 · 출력을 낸다.
 *   GET    /restaurants/:id/reviews → listByRestaurant(restaurantId, page)
 *   GET    /me/reviews              → listMine(page)          (로그인 필요)
 *   POST   /reviews                 → create(input)           (로그인 필요)
 *   PATCH  /reviews/:id             → update(id, input)       (본인만)
 *   DELETE /reviews/:id             → remove(id)              (본인만)
 *
 * 로그인하지 않았으면 401, 남의 후기를 고치거나 지우려 하면 403 오류를 던진다.
 * 화면에서 버튼을 숨기는 것과 별개로, 통로에서도 한 번 더 막는다.
 */
import type {
  ApiResponse,
  Id,
  PageQuery,
  PagedResponse,
  Review,
  ReviewCreateInput,
  ReviewRecord,
  ReviewUpdateInput,
} from '../types'
import { badRequest, forbidden, notFound } from './apiError'
import { createId, paginate } from './mockDb'
import { assertRestaurantExists } from './restaurantService'
import {
  deleteReviewRecord,
  getAllReviewRecords,
  saveReviewRecord,
  toReview,
} from './reviewStore'
import { isAdminUser, requireSessionUser } from './session'

const CONTENT_MAX_LENGTH = 1000

function validateRating(rating: number): void {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw badRequest('rating must be 1..5')
  }
}

function validateContent(content: string): string {
  const trimmed = content.trim()
  if (trimmed.length === 0) throw badRequest('content is required')
  if (trimmed.length > CONTENT_MAX_LENGTH) {
    throw badRequest(`content must be ${CONTENT_MAX_LENGTH} characters or less`)
  }
  return trimmed
}

function findOwnReview(reviewId: Id): ReviewRecord {
  const user = requireSessionUser()
  const review = getAllReviewRecords().find((item) => item.id === reviewId)
  if (!review) throw notFound('후기')
  if (review.userId !== user.id) throw forbidden()
  return review
}

export const reviewService = {
  /** 식당의 후기 목록 (최신순). 로그인 없이 볼 수 있다. */
  async listByRestaurant(
    restaurantId: Id,
    page: PageQuery = {},
  ): Promise<PagedResponse<Review>> {
    await assertRestaurantExists(restaurantId)
    const reviews = getAllReviewRecords()
      .filter((review) => review.restaurantId === restaurantId)
      .map(toReview)
    return paginate(reviews, page.page, page.limit)
  },

  /** 후기 한 건. 수정 화면에서 기존 내용을 불러올 때 쓴다. 본인 후기가 아니면 403. */
  async getMineById(reviewId: Id): Promise<ApiResponse<Review>> {
    return { data: toReview(findOwnReview(reviewId)) }
  },

  /** 내가 쓴 후기 목록 (최신순) */
  async listMine(page: PageQuery = {}): Promise<PagedResponse<Review>> {
    const user = requireSessionUser()
    const reviews = getAllReviewRecords()
      .filter((review) => review.userId === user.id)
      .map(toReview)
    return paginate(reviews, page.page, page.limit)
  },

  /** 후기 쓰기. 작성자는 로그인한 사용자로 정해진다 (입력으로 받지 않는다). */
  async create(input: ReviewCreateInput): Promise<ApiResponse<Review>> {
    const user = requireSessionUser()
    await assertRestaurantExists(input.restaurantId)
    validateRating(input.rating)
    const content = validateContent(input.content)
    const now = new Date().toISOString()
    const record: ReviewRecord = {
      id: createId(),
      restaurantId: input.restaurantId,
      userId: user.id,
      rating: input.rating,
      content,
      isAnonymous: input.isAnonymous,
      media: input.media && input.media.length > 0 ? input.media : undefined,
      isDemo: user.authProvider === 'demo',
      createdAt: now,
      updatedAt: now,
    }
    saveReviewRecord(record)
    return { data: toReview(record) }
  },

  /** 내 후기 고치기. 바꿀 항목만 넘기면 된다. */
  async update(
    reviewId: Id,
    input: ReviewUpdateInput,
  ): Promise<ApiResponse<Review>> {
    const review = findOwnReview(reviewId)
    if (input.rating !== undefined) validateRating(input.rating)
    const record: ReviewRecord = {
      ...review,
      rating: input.rating ?? review.rating,
      content:
        input.content !== undefined
          ? validateContent(input.content)
          : review.content,
      isAnonymous: input.isAnonymous ?? review.isAnonymous,
      media:
        input.media !== undefined
          ? input.media.length > 0
            ? input.media
            : undefined
          : review.media,
      updatedAt: new Date().toISOString(),
    }
    saveReviewRecord(record)
    return { data: toReview(record) }
  },

  /** 내 후기 또는 관리자 권한으로 후기 지우기 */
  async remove(reviewId: Id): Promise<void> {
    const user = requireSessionUser()
    const review = getAllReviewRecords().find((item) => item.id === reviewId)
    if (!review) throw notFound('후기')
    if (review.userId !== user.id && !isAdminUser(user)) {
      throw forbidden()
    }
    deleteReviewRecord(reviewId)
  },
}
