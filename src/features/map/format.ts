/** 지도 화면의 숫자 표기 (4번 파트). null은 "미확인" 문구로 보여 준다. */
import { LABELS } from '../../constants/labels'

export function formatPrice(priceKRW: number | null): string {
  return priceKRW === null
    ? LABELS.PRICE_UNKNOWN
    : `${priceKRW.toLocaleString('ko-KR')}원`
}

export function formatDistance(distanceM: number | null): string {
  return distanceM === null ? LABELS.DISTANCE_UNKNOWN : `${distanceM}m`
}
