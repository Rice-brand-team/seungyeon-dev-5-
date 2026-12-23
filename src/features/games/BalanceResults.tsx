import type { Ref } from 'react'
import { Link } from 'react-router'
import { toRestaurantDetail } from '../../constants/routes'
import type { Id } from '../../types'
import { formatDistanceM } from '../../utils/distance'
import { formatPriceKRW } from '../../utils/filters'
import { withCompany } from '../location/companyQuery'
import type { BalanceResult } from './balance'
import type { BalanceOption } from './balanceMatch'
import styles from './BalanceResults.module.css'

interface BalanceResultsProps {
  headingRef: Ref<HTMLHeadingElement>
  companyId: Id
  categoryLabel: string
  results: readonly BalanceResult[]
  answers: readonly BalanceOption[]
  listPath: string
  onRestart: () => void
}

function joinLabels(options: readonly BalanceOption[]): string {
  return options.map(({ label }) => `“${label}”`).join(', ')
}

/** 밸런스게임 결과 — 답과 많이 맞는 순서로 최대 3곳 */
export function BalanceResults({
  headingRef,
  companyId,
  categoryLabel,
  results,
  answers,
  listPath,
  onRestart,
}: BalanceResultsProps) {
  const unused = answers.filter(
    (answer) => !results.some(({ matched }) => matched.includes(answer)),
  )

  return (
    <section className={styles.results} aria-labelledby="balance-result">
      <h2
        ref={headingRef}
        id="balance-result"
        className={styles.title}
        tabIndex={-1}
      >
        오늘 점심은 <em>{categoryLabel}</em>!
      </h2>
      <p className={styles.note}>
        답과 많이 맞는 순서예요. 맛과 재료는 메뉴 이름으로 짐작했어요.
      </p>

      <ol className={styles.list}>
        {results.map(({ candidate: { restaurant }, matched }) => (
          <li key={restaurant.id} className={styles.item}>
            <div className={styles.info}>
              <h3 className={styles.name}>{restaurant.name}</h3>
              <p className={`${styles.meta} bj-tabular-nums`}>
                {restaurant.representativeMenuName &&
                  `${restaurant.representativeMenuName} · `}
                {formatPriceKRW(restaurant.priceKRW)} ·{' '}
                {formatDistanceM(restaurant.distanceM)}
              </p>
              {matched.length > 0 && (
                <p className={styles.matched}>맞는 답: {joinLabels(matched)}</p>
              )}
            </div>
            <Link
              className={styles.detail}
              to={withCompany(toRestaurantDetail(restaurant.id), companyId)}
              aria-label={`${restaurant.name} 상세 보기`}
            >
              상세 보기
            </Link>
          </li>
        ))}
      </ol>

      {unused.length > 0 && (
        <p className={styles.note}>
          {joinLabels(unused)} 답은 위 식당과 맞지 않거나 재미로 물어본
          것이에요.
        </p>
      )}

      <div className={styles.actions}>
        <button type="button" className={styles.secondary} onClick={onRestart}>
          다시 하기
        </button>
        <Link className={styles.primary} to={listPath}>
          맛집 목록에서 더 보기
        </Link>
      </div>
    </section>
  )
}
