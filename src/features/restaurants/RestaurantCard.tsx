import {
  CATEGORY_LABELS,
  DEMO_DATA_LABEL,
  UNKNOWN_LABEL,
} from '../../constants/labels'
import type { RestaurantCard as RestaurantCardModel } from '../../types'
import { formatDistanceM } from '../../utils/distance'
import { formatPriceKRW } from '../../utils/filters'
import { RatingBadge } from './RatingBadge'
import styles from './RestaurantCard.module.css'

export interface RestaurantCardProps {
  restaurant: RestaurantCardModel
  isFavorite: boolean
  isSelectedForCompare: boolean
  compareLimitReached: boolean
  onSelect: (restaurantId: string) => void
  onToggleFavorite: (restaurantId: string) => void
  onToggleCompare: (restaurantId: string) => void
}

function buildFacilitySummary(restaurant: RestaurantCardModel): string[] {
  const tags: string[] = []
  if (restaurant.soloFriendly === true) tags.push('혼밥 가능')
  if (restaurant.hasRoom === true) tags.push('룸 있음')
  if (restaurant.groupReservation === true) tags.push('단체예약')

  const hasUnknown =
    restaurant.soloFriendly === null ||
    restaurant.hasRoom === null ||
    restaurant.groupReservation === null

  if (tags.length === 0 && hasUnknown) {
    tags.push(`시설 ${UNKNOWN_LABEL}`)
  }

  return tags
}

export function RestaurantCard({
  restaurant,
  isFavorite,
  isSelectedForCompare,
  compareLimitReached,
  onSelect,
  onToggleFavorite,
  onToggleCompare,
}: RestaurantCardProps) {
  const facilityItems = buildFacilitySummary(restaurant)
  const compareDisabled = !isSelectedForCompare && compareLimitReached

  return (
    <article
      className={`${styles.card}${isSelectedForCompare ? ` ${styles.cardSelected}` : ''}`}
    >
      <div className={styles.topRow}>
        <div className={styles.titleBlock}>
          <a
            href={`/restaurants/${restaurant.id}`}
            className={styles.titleLink}
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              ) {
                return
              }
              event.preventDefault()
              onSelect(restaurant.id)
            }}
          >
            <h2 className={styles.name}>{restaurant.name}</h2>
          </a>
          <p className={styles.subtitle}>
            <span>{CATEGORY_LABELS[restaurant.category]}</span>
            <span aria-hidden="true">·</span>
            <span>{restaurant.region}</span>
            {restaurant.representativeMenuName && (
              <>
                <span aria-hidden="true">·</span>
                <span className={styles.menuName}>
                  {restaurant.representativeMenuName}
                </span>
              </>
            )}
          </p>
        </div>

        <div className={styles.topRight}>
          <RatingBadge
            score={restaurant.score}
            reviewCount={restaurant.reviewCount}
            compact
          />
          <button
            type="button"
            className={`${styles.favoriteButton}${isFavorite ? ` ${styles.favoriteActive}` : ''}`}
            aria-label={isFavorite ? `${restaurant.name} 찜 해제` : `${restaurant.name} 찜하기`}
            aria-pressed={isFavorite}
            onClick={() => onToggleFavorite(restaurant.id)}
          >
            <span
              className={`material-symbols-rounded material-symbols-rounded--md${isFavorite ? ' material-symbols-rounded--filled' : ''}`}
              aria-hidden="true"
            >
              favorite
            </span>
          </button>
        </div>
      </div>

      <dl className={`${styles.metaRow} bj-tabular-nums`}>
        <div className={styles.metaItem}>
          <dt className={styles.metaLabel}>거리</dt>
          <dd className={styles.metaValue}>
            {formatDistanceM(restaurant.distanceM)}
          </dd>
        </div>
        <div className={styles.metaItem}>
          <dt className={styles.metaLabel}>대표 가격</dt>
          <dd className={styles.metaValue}>
            {formatPriceKRW(restaurant.priceKRW)}
          </dd>
        </div>
        <div className={styles.metaItem}>
          <dt className={styles.metaLabel}>최대 좌석</dt>
          <dd className={styles.metaValue}>
            {restaurant.maxTableCapacity !== null
              ? `최대 ${restaurant.maxTableCapacity}인`
              : UNKNOWN_LABEL}
          </dd>
        </div>
      </dl>

      <div className={styles.footer}>
        <p className={styles.inlineInfo}>
          {facilityItems.length > 0 && (
            <span>{facilityItems.join(' · ')}</span>
          )}
          {facilityItems.length > 0 && restaurant.isDemo && (
            <span aria-hidden="true"> · </span>
          )}
          {restaurant.isDemo && (
            <span className={styles.demoText}>{DEMO_DATA_LABEL}</span>
          )}
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.compareButton}${isSelectedForCompare ? ` ${styles.compareButtonActive}` : ''}`}
            aria-pressed={isSelectedForCompare}
            disabled={compareDisabled}
            onClick={() => onToggleCompare(restaurant.id)}
          >
            <span
              className="material-symbols-rounded material-symbols-rounded--sm"
              aria-hidden="true"
            >
              {isSelectedForCompare ? 'check' : 'compare_arrows'}
            </span>
            {isSelectedForCompare ? '비교 선택됨' : '비교 담기'}
          </button>
        </div>
      </div>
    </article>
  )
}
