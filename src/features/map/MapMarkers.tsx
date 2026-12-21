import { CATEGORY_LABELS } from '../../constants/labels'
import type { Company, RestaurantCard } from '../../types'
import { formatDistance, formatPrice } from './format'
import styles from './MapMarkers.module.css'

interface RestaurantPinProps {
  restaurant: RestaurantCard
  isSelected: boolean
  onSelect: () => void
}

/** 식당 핀 — 가격이 있으면 가격, 없으면 식당 이름을 적는다. 실제 지도와 모의 지도가 같이 쓴다. */
export function RestaurantPin({
  restaurant,
  isSelected,
  onSelect,
}: RestaurantPinProps) {
  const label = [
    restaurant.name,
    CATEGORY_LABELS[restaurant.category],
    formatDistance(restaurant.distanceM),
    formatPrice(restaurant.priceKRW),
  ].join(', ')

  return (
    <button
      type="button"
      className={isSelected ? styles.pinSelected : styles.pin}
      aria-label={label}
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      {restaurant.priceKRW === null
        ? restaurant.name
        : formatPrice(restaurant.priceKRW)}
    </button>
  )
}

/** 회사 위치 표시 */
export function CompanyMarker({ company }: { company: Company }) {
  return (
    <span className={styles.company} title={company.name}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h7A1.5 1.5 0 0 1 15 4.5V9h2.5A1.5 1.5 0 0 1 19 10.5V21h-5v-3h-4v3H5Zm3-13h1.6V6.4H8V8Zm2.9 0h1.6V6.4h-1.6V8ZM8 11.2h1.6V9.6H8v1.6Zm2.9 0h1.6V9.6h-1.6v1.6ZM8 14.4h1.6v-1.6H8v1.6Zm2.9 0h1.6v-1.6h-1.6v1.6Zm4.1 0h1.6v-1.6H15v1.6Z" />
      </svg>
      <span className={styles.srOnly}>{company.name} (회사 위치)</span>
    </span>
  )
}
