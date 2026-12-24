import { Navigate, Outlet, useNavigate } from 'react-router'
import { BottomNav } from '../components/common/BottomNav'
import { Header } from '../components/common/Header'
import { withCompany } from '../features/location/companyQuery'
import { ROUTES } from '../constants/routes'
import { LunchNotificationScheduler } from './LunchNotificationScheduler'
import styles from './AppLayout.module.css'
import { useSelectedCompany } from './useSelectedCompany'

/**
 * 모든 페이지를 감싸는 공통 틀 (헤더 + 페이지 + 모바일 아래쪽 탭).
 * 각 페이지에서 헤더 · 탭을 따로 넣지 않는다.
 * 화면을 옮겨도 고른 회사가 유지되도록 여기서 한 번에 이어 준다.
 */
export function AppLayout() {
  const navigate = useNavigate()
  const { companyId, companyName, redirectTo } = useSelectedCompany()

  return (
    <div className={styles.layout}>
      <LunchNotificationScheduler />
      <Header
        companyId={companyId}
        locationName={companyName}
        onLocationClick={() =>
          navigate(
            companyId
              ? withCompany(ROUTES.LOCATION, companyId)
              : ROUTES.LOCATION,
          )
        }
        onLoginClick={() => navigate(ROUTES.LOGIN)}
      />
      <main className={styles.main}>
        {redirectTo ? <Navigate to={redirectTo} replace /> : <Outlet />}
      </main>
      <BottomNav companyId={companyId} />
    </div>
  )
}
