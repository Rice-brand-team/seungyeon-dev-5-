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
        <a className={styles.brand} href="/" aria-label="밥잘알 홈으로 이동">
          <span className="bj-logo">밥잘알</span>
        </a>

        <nav className={styles.actions} aria-label="헤더 메뉴">
          <button
            className={styles.locationButton}
            type="button"
            onClick={onLocationClick}
            aria-label={`회사 위치: ${locationName}`}
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              location_on
            </span>
            <span className={styles.locationText}>{locationName}</span>
          </button>

          <button
            className={styles.loginButton}
            type="button"
            onClick={onLoginClick}
            aria-label="로그인"
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              person
            </span>
          </button>
        </nav>
      </div>
    </header>
  )
}
