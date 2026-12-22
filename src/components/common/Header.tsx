import { Link } from 'react-router'
import { ROUTES } from '../../constants/routes'
import styles from './Header.module.css'

export interface HeaderProps {
  locationName?: string
  onLocationClick?: () => void
  onLoginClick?: () => void
}

export function Header({
  locationName = '회사 위치 설정',
  onLocationClick,
  onLoginClick,
}: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          className={styles.brand}
          to={ROUTES.LANDING}
          aria-label="밥잘알 홈으로 이동"
        >
          <span className="bj-logo">밥잘알</span>
        </Link>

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
