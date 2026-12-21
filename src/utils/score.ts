import { MIN_REVIEW_COUNT_FOR_SCORE } from '../constants/labels'

export interface ScoreInput {
  valueScore: number
  tasteScore: number
  convenienceScore: number
  groupScore: number
  reviewCount: number
}

export function calculateLunchScore(input: ScoreInput): number | null {
  if (input.reviewCount < MIN_REVIEW_COUNT_FOR_SCORE) {
    return null
  }

  const weighted =
    0.4 * input.valueScore +
    0.3 * input.tasteScore +
    0.2 * input.convenienceScore +
    0.1 * input.groupScore

  return Math.round(20 * weighted)
}
