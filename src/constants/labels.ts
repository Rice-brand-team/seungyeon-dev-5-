import type { FoodCategory, SortOption } from '../types'

export const DEMO_DATA_LABEL = '시연용 가상 데이터'
export const UNKNOWN_LABEL = '미확인'
export const UNKNOWN_PRICE_LABEL = '가격 미확인'
export const UNKNOWN_DISTANCE_LABEL = '거리 미확인'
export const INSUFFICIENT_REVIEWS_LABEL = '평가 부족'
export const INSUFFICIENT_REVIEWS_DETAIL_LABEL = '평가 부족 (리뷰 3건 미만)'

export const EMPTY_RESTAURANTS_TITLE = '조건에 맞는 식당이 아직 없어요'
export const EMPTY_RESTAURANTS_DESC = '필터를 초기화하면 주변 식당을 다시 볼 수 있어요.'
export const ERROR_RESTAURANTS_TITLE = '식당 정보를 불러오지 못했어요'
export const ERROR_RESTAURANTS_DESC = '잠시 후 다시 시도해 주세요.'

export const RADIUS_LIMIT_M = 1000
export const MIN_REVIEW_COUNT_FOR_SCORE = 3
export const MIN_COMPARE_COUNT = 2
export const MAX_COMPARE_COUNT = 3

export const CATEGORY_OPTIONS: readonly FoodCategory[] = [
  'korean',
  'chinese',
  'japanese',
  'western',
  'snack',
  'other',
] as const

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  korean: '한식',
  chinese: '중식',
  japanese: '일식',
  western: '양식',
  snack: '분식',
  other: '기타',
}

export const SORT_OPTIONS: readonly SortOption[] = [
  'distanceAsc',
  'priceAsc',
  'scoreDesc',
] as const

export const SORT_LABELS: Record<SortOption, string> = {
  distanceAsc: '거리순',
  priceAsc: '가격 낮은순',
  scoreDesc: '점심 적합도순',
}

export const MAX_PRICE_OPTIONS = [
  { label: '8,000원 이하', value: 8000 },
  { label: '10,000원 이하', value: 10000 },
  { label: '12,000원 이하', value: 12000 },
  { label: '15,000원 이하', value: 15000 },
] as const

export const PARTY_SIZE_OPTIONS = [
  { label: '2인 이상', value: 2 },
  { label: '4인 이상', value: 4 },
  { label: '6인 이상', value: 6 },
  { label: '8인 이상', value: 8 },
] as const
