/**
 * 점심 적합도 계산 — 카드 · 상세 · 비교가 모두 이 함수를 쓴다.
 * 기준: 계약서 v2 8번
 *   round(20 × (0.4×가성비 + 0.3×맛 + 0.2×편의 + 0.1×인원적합)), 각 항목 1~5점
 *   예) 4, 5, 3, 4 → 82점
 *   평가가 3건 미만이면 점수 없음(null) → 화면에는 "평가 부족"
 */
import type { RatingMethodology, RatingSummary } from '../types'

export const RATING_METHODOLOGY: RatingMethodology = {
  weights: {
    valueScore: 0.4,
    tasteScore: 0.3,
    convenienceScore: 0.2,
    groupScore: 0.1,
  },
  minimumReviewCount: 3,
}

/** 점심 적합도 0~100. 평점이 없거나 평가가 3건 미만이면 null. */
export function getLunchScore(
  rating: RatingSummary | null | undefined,
): number | null {
  if (!rating) return null
  if (rating.reviewCount < RATING_METHODOLOGY.minimumReviewCount) return null
  const { weights } = RATING_METHODOLOGY
  const weighted =
    weights.valueScore * rating.valueScore +
    weights.tasteScore * rating.tasteScore +
    weights.convenienceScore * rating.convenienceScore +
    weights.groupScore * rating.groupScore
  // 0.1 + 0.2 같은 소수 오차로 반올림이 어긋나지 않게 한 번 정리한다.
  return Math.round(Number((20 * weighted).toFixed(6)))
}
