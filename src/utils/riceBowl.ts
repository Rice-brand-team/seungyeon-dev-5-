/**
 * 밥 한 공기 계산 — 마이페이지 · 후기 · 베스트 리뷰어가 모두 이 함수를 쓴다.
 * 기준: 계약서 v2.1 8번
 *   후기 점수     = min(40, 이름을 공개한 후기 수 × 2)
 *   도움돼요 점수 = min(60, 그 후기들이 받은 "도움돼요" 수 × 3)
 *   예) 후기 5개, 도움돼요 4개 → 10 + 12 = 22점
 */
import type { RiceBowl } from '../types'

export const RICE_BOWL_RULE = {
  pointsPerReview: 2,
  maxReviewPoints: 40,
  pointsPerHelpful: 3,
  maxHelpfulPoints: 60,
} as const

export function getRiceBowl(
  publicReviewCount: number,
  helpfulCount: number,
): RiceBowl {
  const reviewPoints = Math.min(
    RICE_BOWL_RULE.maxReviewPoints,
    publicReviewCount * RICE_BOWL_RULE.pointsPerReview,
  )
  const helpfulPoints = Math.min(
    RICE_BOWL_RULE.maxHelpfulPoints,
    helpfulCount * RICE_BOWL_RULE.pointsPerHelpful,
  )
  return { score: reviewPoints + helpfulPoints, reviewPoints, helpfulPoints }
}

/** 점수에 따라 바뀌는 그림. 고봉밥은 수북이 쌓이고, 진수성찬만 그릇 밖으로 넘친다. */
export const RICE_BOWL_SHAPES = [
  { minScore: 0, name: '새싹 밥알' },
  { minScore: 20, name: '반 공기' },
  { minScore: 40, name: '한 공기' },
  { minScore: 60, name: '꽉 찬 한 공기' },
  { minScore: 75, name: '고봉밥' },
  { minScore: 90, name: '진수성찬' },
] as const

/** 점수에 맞는 그림 번호 (0~5) */
export function getRiceBowlShapeIndex(score: number): number {
  return Math.max(
    0,
    RICE_BOWL_SHAPES.findLastIndex(({ minScore }) => score >= minScore),
  )
}
