import { useEffect, useState } from 'react'
import { LABELS } from '../../constants/labels'
import { reviewService } from '../../services'
import type { BestReviewer } from '../../types'
import { formatWeekRange } from '../../utils/week'
import styles from './BestReviewers.module.css'
import { RiceBowl } from './RiceBowl'
import { RiceBowlGuide } from './RiceBowlGuide'

/** 첫 화면의 이번 주 베스트 리뷰어 배너. 뽑을 사람이 없으면 숨긴다. */
export function BestReviewers() {
  const [reviewers, setReviewers] = useState<BestReviewer[]>([])

  useEffect(() => {
    let isActive = true
    reviewService
      .getBestReviewers()
      .then(({ data }) => {
        if (isActive) setReviewers(data)
      })
      .catch((error: unknown) => {
        // 덤으로 보여 주는 정보라 실패하면 배너만 숨긴다
        console.error('베스트 리뷰어를 불러오지 못했어요.', error)
      })
    return () => {
      isActive = false
    }
  }, [])

  if (reviewers.length === 0) return null

  return (
    <section className={styles.banner} aria-labelledby="best-reviewers-title">
      <div className={styles.heading}>
        <h2 id="best-reviewers-title">이번 주 베스트 리뷰어</h2>
        <span className={styles.demoBadge}>{LABELS.DEMO_DATA}</span>
      </div>
      <p className={styles.description}>
        {formatWeekRange()}에 “도움돼요”를 많이 받은 순이에요. 익명 후기는 세지
        않아요.
      </p>
      <ol className={styles.list}>
        {reviewers.map((reviewer) => (
          <li
            className={reviewer.rank === 1 ? styles.best : undefined}
            key={reviewer.rank}
          >
            <span className={styles.rank}>{reviewer.rank}위</span>
            <RiceBowl
              score={reviewer.riceBowlScore}
              size={reviewer.rank === 1 ? 104 : 72}
            />
            <span className={styles.info}>
              <strong>{reviewer.displayName}</strong>
              <span>
                이번 주 도움돼요 <b>{reviewer.weeklyHelpfulCount}개</b>
              </span>
              <span>밥 한 공기 {reviewer.riceBowlScore}점</span>
            </span>
          </li>
        ))}
      </ol>
      <RiceBowlGuide />
    </section>
  )
}
