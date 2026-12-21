/** 지도 화면의 숫자 표기 (4번 파트). null은 "미확인" 문구로 보여 준다. */
import { CATEGORY_LABELS, LABELS } from '../../constants/labels'
import type { Category } from '../../types'

export function formatCategory(category: Category | null): string {
  return category === null
    ? `음식 종류 ${LABELS.UNKNOWN}`
    : CATEGORY_LABELS[category]
}

export function formatPrice(priceKRW: number | null): string {
  return priceKRW === null
    ? LABELS.PRICE_UNKNOWN
    : `${priceKRW.toLocaleString('ko-KR')}원`
}

export function formatDistance(distanceM: number | null): string {
  return distanceM === null ? LABELS.DISTANCE_UNKNOWN : `${distanceM}m`
}

/** 식당이 이보다 많으면 핀을 점으로 보여 준다 */
const MAX_TEXT_PINS = 30

export function isCompactMap(restaurantCount: number): boolean {
  return restaurantCount > MAX_TEXT_PINS
}
