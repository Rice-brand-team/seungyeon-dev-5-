import styles from './AuthorRiceBowl.module.css'
import { RiceBowl } from './RiceBowl'

/** 이름 옆에 붙는 작은 밥그릇과 점수 */
export function AuthorRiceBowl({ score }: { score: number }) {
  return (
    <span className={styles.author}>
      <RiceBowl score={score} size={32} />
      <span className={styles.srOnly}>밥 한 공기</span> {score}점
    </span>
  )
}
