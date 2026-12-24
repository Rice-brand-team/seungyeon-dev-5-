import { Link, useLocation } from 'react-router'
import { ROUTES } from '../../constants/routes'
import { withCompany } from '../../features/location/companyQuery'
import type { Id } from '../../types'
import styles from './Header.module.css'

export interface HeaderProps {
  companyId?: Id
  locationName?: string
  onLocationClick?: () => void
  onLoginClick?: () => void
}

export function Header({
  companyId,
  locationName = '회사 위치 설정',
  onLocationClick,
  onLoginClick,
}: HeaderProps) {
  const { pathname } = useLocation()
  const mapTo = companyId ? withCompany(ROUTES.MAP, companyId) : ROUTES.MAP
  const isMapActive = pathname === ROUTES.MAP
  const isCommunityActive =
    pathname === ROUTES.COMMUNITY ||
    pathname.startsWith(`${ROUTES.COMMUNITY}/`)

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.leftGroup}>
          <Link
            className={styles.brand}
            to={ROUTES.LANDING}
            aria-label="밥잘알 홈으로 이동"
          >
            <span className="bj-logo">밥잘알</span>
          </Link>

          <nav className={styles.primaryNav} aria-label="주요 화면 이동">
            <Link
              className={`${styles.navLink}${isMapActive ? ` ${styles.navLinkActive}` : ''}`}
              to={mapTo}
              aria-current={isMapActive ? 'page' : undefined}
            >
              지도
            </Link>
            <Link
              className={`${styles.navLink}${isCommunityActive ? ` ${styles.navLinkActive}` : ''}`}
              to={ROUTES.COMMUNITY}
              aria-current={isCommunityActive ? 'page' : undefined}
            >
              커뮤니티
            </Link>
          </nav>
        </div>

        <nav className={styles.actions} aria-label="헤더 메뉴">
          <button
            className={styles.locationButton}
            type="button"
            onClick={onLocationClick}
            aria-label={`회사 위치: ${locationName}`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span className={styles.locationText}>{locationName}</span>
          </button>

          <button
            className={styles.loginButton}
            type="button"
            onClick={onLoginClick}
            aria-label="로그인"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  )
}
