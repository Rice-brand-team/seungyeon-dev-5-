import { Outlet } from 'react-router'
import styles from './AppLayout.module.css'

/**
 * 모든 페이지를 감싸는 공통 틀.
 *
 * 2번 파트: 공통 헤더와 아래쪽 탭이 완성되면 아래 표시한 두 자리에 넣는다.
 * 각 페이지에서 헤더 · 탭을 따로 넣지 않는다.
 */
export function AppLayout() {
  return (
    <div className={styles.layout}>
      {/* 2번 파트: <Header /> 자리 */}
      <main className={styles.main}>
        <Outlet />
      </main>
      {/* 2번 파트: <BottomNav /> 자리 */}
    </div>
  )
}
