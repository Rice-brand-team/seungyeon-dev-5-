import { LABELS } from '../../constants/labels'
import { RICE_BOWL_RULE, RICE_BOWL_SHAPES } from '../../utils/riceBowl'
import { RiceBowl } from './RiceBowl'
import styles from './RiceBowlGuide.module.css'

/** 밥 한 공기 점수 기준. 로그인하지 않은 사람도 볼 수 있게 점수가 나오는 곳마다 둔다. */
export function RiceBowlGuide() {
  const { pointsPerReview, maxReviewPoints, pointsPerHelpful, maxHelpfulPoints } =
    RICE_BOWL_RULE

  return (
    <details className={styles.guide}>
      <summary className={styles.summary}>밥 한 공기 점수 기준 보기</summary>
      <div className={styles.content}>
        <p>
          후기 활동을 나타내는 0~100점 지표예요. 방문을 인증한 것은 아니에요.
        </p>
        <ul className={styles.rules}>
          <li>
            이름을 공개한 후기 1개에 {pointsPerReview}점 (최대 {maxReviewPoints}
            점)
          </li>
          <li>
            그 후기가 받은 “도움돼요” 1개에 {pointsPerHelpful}점 (최대{' '}
            {maxHelpfulPoints}점)
          </li>
          <li>익명 후기는 포함되지 않아요.</li>
        </ul>
        <ul className={styles.shapes} aria-label="점수별 밥그릇 그림">
          {RICE_BOWL_SHAPES.map(({ minScore, name }, index) => {
            const maxScore = (RICE_BOWL_SHAPES[index + 1]?.minScore ?? 101) - 1
            return (
              <li key={name}>
                <RiceBowl
                  score={Math.round((minScore + maxScore) / 2)}
                  size={72}
                />
                <strong>
                  {minScore}~{maxScore}점
                </strong>
                <span>{name}</span>
              </li>
            )
          })}
        </ul>
        <p className={styles.demo}>{LABELS.DEMO_DATA}로 계산한 점수예요.</p>
      </div>
    </details>
  )
}
