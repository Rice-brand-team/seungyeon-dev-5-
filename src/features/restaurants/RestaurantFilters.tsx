import {
  CATEGORY_LABELS,
  MAX_PRICE_OPTIONS,
  PARTY_SIZE_OPTIONS,
} from '../../constants/labels'
import { CATEGORIES, type Category } from '../../types'
import {
  countActiveFilters,
  type RestaurantListParams,
} from '../../utils/filters'
import styles from './RestaurantFilters.module.css'

export interface RestaurantFiltersProps {
  filters: RestaurantListParams
  onChange: (next: RestaurantListParams) => void
  onReset: () => void
}

export function RestaurantFilters({
  filters,
  onChange,
  onReset,
}: RestaurantFiltersProps) {
  const activeCount = countActiveFilters(filters)
  const selectedCategories = filters.categories ?? []

  const toggleCategory = (category: Category) => {
    const exists = selectedCategories.includes(category)
    const nextCategories = exists
      ? selectedCategories.filter((item) => item !== category)
      : [...selectedCategories, category]

    onChange({
      ...filters,
      categories: nextCategories,
      page: 1,
    })
  }

  const toggleMaxPrice = (price: number) => {
    onChange({
      ...filters,
      maxPrice: filters.maxPrice === price ? undefined : price,
      page: 1,
    })
  }

  const togglePartySize = (size: number) => {
    onChange({
      ...filters,
      partySize: filters.partySize === size ? undefined : size,
      page: 1,
    })
  }

  return (
    <section className={styles.panel} aria-label="식당 조건 필터">
      <div className={styles.row}>
        <span className={styles.groupLabel}>음식 종류</span>
        <div className={styles.chipGroup} role="group" aria-label="음식 종류 선택">
          {CATEGORIES.map((category) => {
            const active = selectedCategories.includes(category)
            return (
              <button
                key={category}
                type="button"
                className={`${styles.chip}${active ? ` ${styles.chipActive}` : ''}`}
                aria-pressed={active}
                onClick={() => toggleCategory(category)}
              >
                {CATEGORY_LABELS[category]}
              </button>
            )
          })}
        </div>
      </div>

      <div className={styles.row}>
        <span className={styles.groupLabel}>가격</span>
        <div className={styles.chipGroup} role="group" aria-label="대표 메뉴 가격 조건">
          {MAX_PRICE_OPTIONS.map((option) => {
            const active = filters.maxPrice === option.value
            return (
              <button
                key={option.value}
                type="button"
                className={`${styles.chip} bj-tabular-nums${active ? ` ${styles.chipAccent}` : ''}`}
                aria-pressed={active}
                onClick={() => toggleMaxPrice(option.value)}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className={styles.row}>
        <span className={styles.groupLabel}>인원 · 편의</span>
        <div className={styles.chipGroup} role="group" aria-label="인원 및 편의시설 조건">
          {PARTY_SIZE_OPTIONS.map((option) => {
            const active = filters.partySize === option.value
            return (
              <button
                key={option.value}
                type="button"
                className={`${styles.chip} bj-tabular-nums${active ? ` ${styles.chipAccent}` : ''}`}
                aria-pressed={active}
                onClick={() => togglePartySize(option.value)}
              >
                {option.label}
              </button>
            )
          })}

          <button
            type="button"
            className={`${styles.chip}${filters.solo ? ` ${styles.chipAccent}` : ''}`}
            aria-pressed={filters.solo}
            onClick={() =>
              onChange({ ...filters, solo: !filters.solo, page: 1 })
            }
          >
            혼밥 가능
          </button>

          <button
            type="button"
            className={`${styles.chip}${filters.hasRoom ? ` ${styles.chipAccent}` : ''}`}
            aria-pressed={filters.hasRoom}
            onClick={() =>
              onChange({ ...filters, hasRoom: !filters.hasRoom, page: 1 })
            }
          >
            룸 있음
          </button>

          <button
            type="button"
            className={`${styles.chip}${filters.reservation ? ` ${styles.chipAccent}` : ''}`}
            aria-pressed={filters.reservation}
            onClick={() =>
              onChange({
                ...filters,
                reservation: !filters.reservation,
                page: 1,
              })
            }
          >
            단체예약
          </button>

          {activeCount > 0 && (
            <button
              type="button"
              className={styles.resetButton}
              onClick={onReset}
            >
              <span
                className="material-symbols-rounded material-symbols-rounded--sm"
                aria-hidden="true"
              >
                restart_alt
              </span>
              필터 초기화
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
