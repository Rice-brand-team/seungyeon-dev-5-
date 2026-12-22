import type { ReactNode } from 'react'
import styles from './StateMessage.module.css'

interface StateMessageProps {
  title: string
  description?: string
  /** 다음에 할 수 있는 행동 (버튼이나 링크) */
  action?: ReactNode
}

/**
 * 불러오는 중 · 결과 없음 · 오류 안내 (4번 파트 임시 부품).
 * 2번 파트의 공통 EmptyState · ErrorState가 완성되면 그것으로 바꾼다.
 */
export function StateMessage({ title, description, action }: StateMessageProps) {
  return (
    <div className={styles.state} role="status">
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {action}
    </div>
  )
}
