import { Outlet, useNavigate } from 'react-router'
import { BottomNav } from '../components/common/BottomNav'
import { Header } from '../components/common/Header'
import { ROUTES } from '../constants/routes'
import { LunchNotificationScheduler } from './LunchNotificationScheduler'
import styles from './AppLayout.module.css'

/**
 * 모든 페이지를 감싸는 공통 틀 (헤더 + 페이지 + 모바일 아래쪽 탭).
 * 각 페이지에서 헤더 · 탭을 따로 넣지 않는다.
 */
export function AppLayout() {
  const navigate = useNavigate()

  return (
    <div className={styles.layout}>
      <LunchNotificationScheduler />
      <Header
        onLocationClick={() => navigate(ROUTES.LOCATION)}
        onLoginClick={() => navigate(ROUTES.LOGIN)}
      />
      <main className={styles.main}>
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
