/**
 * 후기 저장소 — 통로 안에서만 쓴다.
 * 예시 후기(reviews.json) 위에, 이 브라우저에서 쓰고 고치고 지운 내용을 덧씌운다.
 */
import { LABELS } from '../constants/labels'
import type { Review, ReviewRecord } from '../types'
import { seedReviews } from './mockDb'
import { findUserById } from './session'
import { STORAGE_KEYS, readStorage, writeStorage } from './storage'

interface ReviewChanges {
  /** 새로 썼거나 고친 후기 */
  upserts: ReviewRecord[]
  /** 지운 후기 ID */
  deletedIds: string[]
}

const EMPTY_CHANGES: ReviewChanges = { upserts: [], deletedIds: [] }

function readChanges(): ReviewChanges {
  const changes = readStorage<ReviewChanges>(
    STORAGE_KEYS.REVIEW_CHANGES,
    EMPTY_CHANGES,
  )
  return {
    upserts: Array.isArray(changes.upserts) ? changes.upserts : [],
    deletedIds: Array.isArray(changes.deletedIds) ? changes.deletedIds : [],
  }
}

/** 지금 보이는 모든 후기 (최신순) */
export function getAllReviewRecords(): ReviewRecord[] {
  const { upserts, deletedIds } = readChanges()
  const byId = new Map<string, ReviewRecord>()
  for (const review of seedReviews) byId.set(review.id, review)
  for (const review of upserts) byId.set(review.id, review)
  for (const id of deletedIds) byId.delete(id)
  return [...byId.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}

export function saveReviewRecord(review: ReviewRecord): void {
  const changes = readChanges()
  writeStorage<ReviewChanges>(STORAGE_KEYS.REVIEW_CHANGES, {
    upserts: [
      ...changes.upserts.filter((item) => item.id !== review.id),
      review,
    ],
    deletedIds: changes.deletedIds.filter((id) => id !== review.id),
  })
}

export function deleteReviewRecord(reviewId: string): void {
  const changes = readChanges()
  writeStorage<ReviewChanges>(STORAGE_KEYS.REVIEW_CHANGES, {
    upserts: changes.upserts.filter((item) => item.id !== reviewId),
    deletedIds: [...new Set([...changes.deletedIds, reviewId])],
  })
}

/** 화면용 후기로 바꾼다. 익명이면 작성자 이름을 숨긴다 (내부 userId는 유지). */
export function toReview(record: ReviewRecord): Review {
  const author = findUserById(record.userId)
  return {
    ...record,
    authorDisplayName: record.isAnonymous
      ? LABELS.ANONYMOUS
      : (author?.displayName ?? LABELS.UNKNOWN),
  }
}
