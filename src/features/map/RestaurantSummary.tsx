import { Link } from 'react-router'
import { LABELS } from '../../constants/labels'
import { toRestaurantDetail } from '../../constants/routes'
import type { Id, RestaurantCard } from '../../types'
import { withCompany } from '../location/companyQuery'
import { formatCategory, formatDistance, formatPrice } from './format'
import styles from './RestaurantSummary.module.css'

interface RestaurantSummaryProps {
  restaurant: RestaurantCard
  /** 상세 화면이 같은 회사 기준으로 거리를 계산하도록 넘긴다. */
  companyId: Id
}

/** 핀을 눌렀을 때 지도 아래에 나오는 식당 요약. "상세 보기"는 목록 카드와 같은 주소로 간다. */
export function RestaurantSummary({
  restaurant,
  companyId,
}: RestaurantSummaryProps) {
  const conditions = [
    restaurant.soloFriendly === true ? '혼밥 가능' : null,
    restaurant.hasRoom === true ? '룸 있음' : null,
    restaurant.groupReservation === true ? '단체예약' : null,
  ].filter((condition) => condition !== null)

  return (
    <section className={styles.summary} aria-label="선택한 식당">
      <div className={styles.head}>
        <h2 className={styles.name}>{restaurant.name}</h2>
        <span className={styles.category}>
          {formatCategory(restaurant.category)}
        </span>
        {restaurant.isDemo && (
          <span className={styles.demo}>{LABELS.DEMO_DATA}</span>
        )}
      </div>

      <p className={styles.meta}>
        <span>{formatDistance(restaurant.distanceM)}</span>
        <span>{formatPrice(restaurant.priceKRW)}</span>
        <span>
          {restaurant.maxTableCapacity === null
            ? `최대 인원 ${LABELS.UNKNOWN}`
            : `최대 ${restaurant.maxTableCapacity}인`}
        </span>
        <span>
          {restaurant.score === null
            ? LABELS.RATING_INSUFFICIENT
            : `점심 적합도 ${restaurant.score}점`}
        </span>
      </p>

      {conditions.length > 0 && (
        <ul className={styles.conditions}>
          {conditions.map((condition) => (
            <li key={condition} className={styles.condition}>
              {condition}
            </li>
          ))}
        </ul>
      )}

      <Link
        to={withCompany(toRestaurantDetail(restaurant.id), companyId)}
        className={styles.detailLink}
      >
        상세 보기
      </Link>
      {restaurant.placeUrl && (
        <a
          href={restaurant.placeUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.placeLink}
        >
          네이버 지도에서 메뉴 · 가격 보기
        </a>
      )}
    </section>
  )
}
