import type { Company, Id, RestaurantCard } from '../../types'
import { isCompactMap } from './format'
import { CompanyMarker, RestaurantPin } from './MapMarkers'
import { RADIUS_PERCENT, toMapPercent, toMapPoint } from './projection'
import styles from './MockMap.module.css'

interface MockMapProps {
  company: Company
  restaurants: RestaurantCard[]
  selectedId: Id | null
  onSelect: (restaurantId: Id) => void
}

const HALF_RADIUS_PERCENT = toMapPercent(500)

/**
 * 모의 지도 — 실제 지도를 불러오지 못할 때 대신 보여 주는 거리 그림.
 * 위쪽이 북쪽이고, 원 안쪽이 회사에서 1km 이내다. 거리 글자는 원의 아래쪽에 적는다.
 */
export function MockMap({
  company,
  restaurants,
  selectedId,
  onSelect,
}: MockMapProps) {
  return (
    <div
      className={styles.map}
      role="group"
      aria-label={`${company.name} 기준 1km 모의 지도, 식당 ${restaurants.length}곳`}
    >
      <svg
        className={styles.drawing}
        viewBox="0 0 100 100"
        aria-hidden="true"
        focusable="false"
      >
        <circle className={styles.radius} cx="50" cy="50" r={RADIUS_PERCENT} />
        <circle
          className={styles.halfRadius}
          cx="50"
          cy="50"
          r={HALF_RADIUS_PERCENT}
        />
      </svg>

      <span
        className={styles.ringLabel}
        style={{ top: `${50 + HALF_RADIUS_PERCENT}%` }}
        aria-hidden="true"
      >
        500m
      </span>
      <span
        className={styles.ringLabel}
        style={{ top: `${50 + RADIUS_PERCENT}%` }}
        aria-hidden="true"
      >
        1km
      </span>

      <span className={styles.spot} style={{ left: '50%', top: '50%' }}>
        <CompanyMarker company={company} />
      </span>

      {restaurants.map((restaurant) => {
        const point = toMapPoint(company, restaurant)
        const isSelected = restaurant.id === selectedId
        return (
          <span
            key={restaurant.id}
            className={isSelected ? styles.spotSelected : styles.spot}
            style={{ left: `${point.left}%`, top: `${point.top}%` }}
          >
            <RestaurantPin
              restaurant={restaurant}
              isSelected={isSelected}
              isCompact={isCompactMap(restaurants.length)}
              onSelect={() => onSelect(restaurant.id)}
            />
          </span>
        )
      })}
    </div>
  )
}
