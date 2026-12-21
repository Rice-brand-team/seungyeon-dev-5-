import {
  CATEGORY_LABELS,
  INSUFFICIENT_REVIEWS_LABEL,
  UNKNOWN_LABEL,
} from '../../constants/labels'
import type { RestaurantCard } from '../../types'
import { formatDistanceM } from '../../utils/distance'
import { formatPriceKRW } from '../../utils/filters'
import styles from './RestaurantCompare.module.css'

export interface RestaurantCompareProps {
  restaurants: readonly RestaurantCard[]
  onRemove: (restaurantId: string) => void
  onSelectDetail: (restaurantId: string) => void
}

function formatBooleanCell(
  value: boolean | null,
  trueText: string,
  falseText: string,
): string {
  if (value === null) return UNKNOWN_LABEL
  return value ? trueText : falseText
}

export function RestaurantCompare({
  restaurants,
  onRemove,
  onSelectDetail,
}: RestaurantCompareProps) {
  const knownPrices = restaurants
    .map((item) => item.priceKRW)
    .filter((price): price is number => price !== null)
  const minPrice = knownPrices.length > 0 ? Math.min(...knownPrices) : null

  const knownDistances = restaurants
    .map((item) => item.distanceM)
    .filter((dist): dist is number => dist !== null)
  const minDistance =
    knownDistances.length > 0 ? Math.min(...knownDistances) : null

  const knownScores = restaurants
    .map((item) => item.score)
    .filter((score): score is number => score !== null)
  const maxScore = knownScores.length > 0 ? Math.max(...knownScores) : null

  return (
    <div className={styles.wrapper}>
      <div className={styles.scrollArea}>
        <table className={styles.table}>
          <caption className={styles.srOnly}>선택한 식당 조건 비교표</caption>
          <thead>
            <tr>
              <th scope="col" className={`${styles.th} ${styles.stickyCol}`}>
                비교 항목
              </th>
              {restaurants.map((restaurant) => (
                <th key={restaurant.id} scope="col" className={styles.th}>
                  <div className={styles.colHeader}>
                    <div className={styles.colTitleGroup}>
                      <span className={styles.category}>
                        {CATEGORY_LABELS[restaurant.category]}
                      </span>
                      <span className={styles.restaurantName}>
                        {restaurant.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.removeButton}
                      aria-label={`${restaurant.name} 비교에서 제외`}
                      onClick={() => onRemove(restaurant.id)}
                    >
                      <span
                        className="material-symbols-rounded material-symbols-rounded--sm"
                        aria-hidden="true"
                      >
                        close
                      </span>
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                대표 가격
              </th>
              {restaurants.map((restaurant) => {
                const isBest =
                  minPrice !== null && restaurant.priceKRW === minPrice
                return (
                  <td
                    key={restaurant.id}
                    className={`${styles.td} bj-tabular-nums${isBest ? ` ${styles.bestCell}` : ''}`}
                  >
                    <div className={styles.cellStack}>
                      <span className={styles.cellMain}>
                        {formatPriceKRW(restaurant.priceKRW)}
                      </span>
                      {restaurant.representativeMenuName && (
                        <span className={styles.cellSub}>
                          {restaurant.representativeMenuName}
                        </span>
                      )}
                      {isBest && <span className={styles.bestTag}>최저가</span>}
                    </div>
                  </td>
                )
              })}
            </tr>

            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                거리
              </th>
              {restaurants.map((restaurant) => {
                const isBest =
                  minDistance !== null && restaurant.distanceM === minDistance
                return (
                  <td
                    key={restaurant.id}
                    className={`${styles.td} bj-tabular-nums${isBest ? ` ${styles.bestCell}` : ''}`}
                  >
                    <div className={styles.cellStack}>
                      <span className={styles.cellMain}>
                        {formatDistanceM(restaurant.distanceM)}
                      </span>
                      {isBest && (
                        <span className={styles.bestTag}>최단거리</span>
                      )}
                    </div>
                  </td>
                )
              })}
            </tr>

            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                점심 적합도
              </th>
              {restaurants.map((restaurant) => {
                const isBest =
                  maxScore !== null && restaurant.score === maxScore
                return (
                  <td
                    key={restaurant.id}
                    className={`${styles.td} bj-tabular-nums${isBest ? ` ${styles.bestCell}` : ''}`}
                  >
                    <div className={styles.cellStack}>
                      {restaurant.score !== null ? (
                        <>
                          <span className={styles.cellMain}>
                            {restaurant.score}점
                          </span>
                          <span className={styles.cellSub}>
                            리뷰 {restaurant.reviewCount}건
                          </span>
                        </>
                      ) : (
                        <span className={styles.unknownText}>
                          {INSUFFICIENT_REVIEWS_LABEL}
                        </span>
                      )}
                      {isBest && <span className={styles.bestTag}>최고점</span>}
                    </div>
                  </td>
                )
              })}
            </tr>

            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                최대 좌석
              </th>
              {restaurants.map((restaurant) => (
                <td key={restaurant.id} className={`${styles.td} bj-tabular-nums`}>
                  {restaurant.maxTableCapacity !== null ? (
                    `최대 ${restaurant.maxTableCapacity}인`
                  ) : (
                    <span className={styles.unknownText}>{UNKNOWN_LABEL}</span>
                  )}
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                혼밥
              </th>
              {restaurants.map((restaurant) => (
                <td key={restaurant.id} className={styles.td}>
                  <span
                    className={
                      restaurant.soloFriendly === null
                        ? styles.unknownText
                        : undefined
                    }
                  >
                    {formatBooleanCell(restaurant.soloFriendly, '가능', '어려움')}
                  </span>
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                룸 여부
              </th>
              {restaurants.map((restaurant) => (
                <td key={restaurant.id} className={styles.td}>
                  <span
                    className={
                      restaurant.hasRoom === null
                        ? styles.unknownText
                        : undefined
                    }
                  >
                    {formatBooleanCell(restaurant.hasRoom, '있음', '없음')}
                  </span>
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                단체예약
              </th>
              {restaurants.map((restaurant) => (
                <td key={restaurant.id} className={styles.td}>
                  <span
                    className={
                      restaurant.groupReservation === null
                        ? styles.unknownText
                        : undefined
                    }
                  >
                    {formatBooleanCell(
                      restaurant.groupReservation,
                      '가능',
                      '불가',
                    )}
                  </span>
                </td>
              ))}
            </tr>

            <tr>
              <th scope="row" className={`${styles.rowHeader} ${styles.stickyCol}`}>
                상세 보기
              </th>
              {restaurants.map((restaurant) => (
                <td key={restaurant.id} className={styles.td}>
                  <button
                    type="button"
                    className={styles.detailButton}
                    onClick={() => onSelectDetail(restaurant.id)}
                  >
                    상세 보기
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
