import type { Ref } from 'react'
import { Link } from 'react-router'
import { toRestaurantDetail } from '../../constants/routes'
import type { Id, RestaurantCard } from '../../types'
import { formatDistanceM } from '../../utils/distance'
import { formatPriceKRW } from '../../utils/filters'
import { withCompany } from '../location/companyQuery'
import styles from './GameResult.module.css'

interface GameResultProps {
  ref?: Ref<HTMLElement>
  companyId: Id
  restaurant: RestaurantCard
  /** 없으면 "다시 하기"를 보여 주지 않는다 (후보가 1곳일 때) */
  onRetry?: () => void
}

/** 게임 결과로 정해진 식당 — 이름 · 가격 · 거리와 상세 보기 · 다시 하기 */
export function GameResult({
  ref,
  companyId,
  restaurant,
  onRetry,
}: GameResultProps) {
  return (
    <section
      ref={ref}
      className={styles.result}
      tabIndex={-1}
      aria-labelledby="game-result-title"
    >
      <h2 id="game-result-title" className={styles.title}>
        <span className={styles.label}>오늘 점심은 </span>
        {restaurant.name}
      </h2>
      <p className={`${styles.meta} bj-tabular-nums`}>
        {formatPriceKRW(restaurant.priceKRW)} ·{' '}
        {formatDistanceM(restaurant.distanceM)}
      </p>
      <div className={styles.actions}>
        {onRetry && (
          <button type="button" className={styles.secondary} onClick={onRetry}>
            다시 하기
          </button>
        )}
        <Link
          className={styles.primary}
          to={withCompany(toRestaurantDetail(restaurant.id), companyId)}
        >
          상세 보기
        </Link>
      </div>
    </section>
  )
}
