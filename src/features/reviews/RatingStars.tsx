import { useState } from 'react'
import { RATING_LABELS, RATING_SCORES } from './reviewValidation'
import styles from './RatingStars.module.css'

export interface RatingStarsProps {
  value: number
  onChange?: (nextRating: number) => void
  readOnly?: boolean
  disabled?: boolean
  label?: string
}

function StarIcon({ filled, size }: { filled: boolean; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={filled ? styles.starFilled : styles.starEmpty}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.5l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.38 6.16 20.46l1.11-6.5-4.72-4.6 6.53-.95L12 2.5z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function RatingStars({
  value,
  onChange,
  readOnly = false,
  disabled = false,
  label = '별점 선택',
}: RatingStarsProps) {
  const [hoveredScore, setHoveredScore] = useState<number | null>(null)
  const displayScore = hoveredScore ?? value

  if (readOnly) {
    return (
      <span
        className={`${styles.readOnly} bj-tabular-nums`}
        aria-label={`5점 만점에 ${value}점`}
      >
        <span className={styles.readOnlyStars} aria-hidden="true">
          {RATING_SCORES.map((score) => (
            <StarIcon key={score} filled={score <= value} size={18} />
          ))}
        </span>
        <span className={styles.readOnlyValue}>{value}점</span>
      </span>
    )
  }

  return (
    <div className={styles.interactive}>
      <div
        className={styles.starGroup}
        role="radiogroup"
        aria-label={label}
        onMouseLeave={() => setHoveredScore(null)}
      >
        {RATING_SCORES.map((score) => {
          const isFilled = score <= displayScore
          const isChecked = score === value
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={isChecked}
              aria-label={`${score}점 (${RATING_LABELS[score]})`}
              disabled={disabled}
              className={styles.starButton}
              onMouseEnter={() => setHoveredScore(score)}
              onClick={() => onChange?.(score)}
            >
              <StarIcon filled={isFilled} size={28} />
            </button>
          )
        })}
      </div>
      <span className={`${styles.scoreCaption} bj-tabular-nums`}>
        {displayScore > 0
          ? `${displayScore}점 · ${RATING_LABELS[displayScore]}`
          : '별점을 눌러 선택해 주세요'}
      </span>
    </div>
  )
}
