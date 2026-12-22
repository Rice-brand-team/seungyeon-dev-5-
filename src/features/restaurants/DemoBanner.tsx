import { LABELS } from '../../constants/labels'
import styles from './DemoBanner.module.css'

export interface DemoBannerProps {
  message?: string
}

export function DemoBanner({
  message = '현재 표시되는 식당·가격·점수 정보는 시연용 예시예요.',
}: DemoBannerProps) {
  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <span className={styles.pill}>{LABELS.DEMO_DATA}</span>
      <span className={styles.text}>{message}</span>
    </div>
  )
}
