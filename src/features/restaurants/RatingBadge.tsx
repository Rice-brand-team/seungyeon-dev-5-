import { INSUFFICIENT_REVIEWS_LABEL } from '../../constants/labels'
import styles from './RatingBadge.module.css'

export interface RatingBadgeProps {
  score: number | null
  reviewCount: number
  compact?: boolean
}

export function RatingBadge({
  score,
  reviewCount,
  compact = false,
}: RatingBadgeProps) {
  if (score === null) {
    return (
      <span className={`${styles.badge} ${styles.insufficient}`}>
        {INSUFFICIENT_REVIEWS_LABEL}
      </span>
    )
  }

  return (
    <span className={`${styles.badge} ${styles.valid} bj-tabular-nums`}>
      <span className={styles.score}>
        {compact ? `${score}점` : `점심 적합도 ${score}점`}
      </span>
      <span className={styles.count}>리뷰 {reviewCount}</span>
    </span>
  )
}
