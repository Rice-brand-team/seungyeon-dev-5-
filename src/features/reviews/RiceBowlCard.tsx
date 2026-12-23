import { LABELS } from '../../constants/labels'
import type { RiceBowl as RiceBowlScore } from '../../types'
import {
  RICE_BOWL_RULE,
  RICE_BOWL_SHAPES,
  getRiceBowlShapeIndex,
} from '../../utils/riceBowl'
import { RiceBowl } from './RiceBowl'
import styles from './RiceBowlCard.module.css'
import { RiceBowlGuide } from './RiceBowlGuide'

/** 마이페이지의 밥 한 공기 */
export function RiceBowlCard({
  score,
  reviewPoints,
  helpfulPoints,
}: RiceBowlScore) {
  const shapeIndex = getRiceBowlShapeIndex(score)
  const next = RICE_BOWL_SHAPES[shapeIndex + 1]

  return (
    <section className={styles.card} aria-labelledby="rice-bowl-title">
      <div className={styles.main}>
        <RiceBowl score={score} size={144} />
        <div className={styles.info}>
          <h2 id="rice-bowl-title">밥 한 공기</h2>
          <p className={styles.score}>
            <strong>{score}</strong>점 · {RICE_BOWL_SHAPES[shapeIndex].name}
          </p>
          {next && (
            <p>
              다음 그림 “{next.name}”까지 {next.minScore - score}점 남았어요.
            </p>
          )}
          <dl className={styles.points}>
            <div>
              <dt>후기</dt>
              <dd>
                {reviewPoints}/{RICE_BOWL_RULE.maxReviewPoints}점
              </dd>
            </div>
            <div>
              <dt>도움돼요</dt>
              <dd>
                {helpfulPoints}/{RICE_BOWL_RULE.maxHelpfulPoints}점
              </dd>
            </div>
          </dl>
          <p>익명 후기는 포함되지 않아요.</p>
          <span className={styles.demoBadge}>{LABELS.DEMO_DATA}</span>
        </div>
      </div>
      <RiceBowlGuide />
    </section>
  )
}
