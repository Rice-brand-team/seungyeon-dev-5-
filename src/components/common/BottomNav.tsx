import { Link, useLocation } from 'react-router'
import { ROUTES } from '../../constants/routes'
import { withCompany } from '../../features/location/companyQuery'
import type { Id } from '../../types'
import styles from './BottomNav.module.css'

const NAV_ITEMS = [
  { label: '지도', href: ROUTES.MAP, icon: 'map' },
  { label: '맛집', href: ROUTES.RESTAURANTS, icon: 'restaurant' },
  { label: '비교', href: ROUTES.COMPARE, icon: 'compare' },
  { label: '마이', href: ROUTES.MY, icon: 'person' },
] as const

type NavIcon = (typeof NAV_ITEMS)[number]['icon']

function NavIconGraphic({ name, emphasized }: { name: NavIcon; emphasized: boolean }) {
  return (
    <svg
      className={styles.icon}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={emphasized ? 2.4 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'map' && (
        <>
          <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
          <path d="M9 3v15M15 6v15" />
        </>
      )}
      {name === 'restaurant' && (
        <>
          <path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18" />
          <path d="M17 3v18M17 3c-2 2-3 4.5-3 7h3" />
        </>
      )}
      {name === 'compare' && (
        <path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4" />
      )}
      {name === 'person' && (
        <>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 21a7 7 0 0 1 14 0" />
        </>
      )}
    </svg>
  )
}

function isActivePath(currentPath: string, href: string) {
  return (
    currentPath === href ||
    (href === ROUTES.RESTAURANTS && currentPath.startsWith(`${href}/`)) ||
    (href === ROUTES.MY && currentPath.startsWith(`${href}/`))
  )
}

export interface BottomNavProps {
  /** 고른 회사. 지도 · 맛집 · 비교 탭이 이 회사를 이어서 보여 준다. */
  companyId?: Id
}

export function BottomNav({ companyId }: BottomNavProps) {
  const { pathname } = useLocation()

  return (
    <>
      <nav className={styles.nav} aria-label="주요 메뉴">
        {NAV_ITEMS.map(({ label, href, icon }) => {
          const isActive = isActivePath(pathname, href)
          const to =
            companyId && href !== ROUTES.MY ? withCompany(href, companyId) : href

          return (
            <Link
              key={href}
              className={`${styles.item}${isActive ? ` ${styles.active}` : ''}`}
              to={to}
              aria-current={isActive ? 'page' : undefined}
            >
              <NavIconGraphic name={icon} emphasized={isActive} />
              <span className={styles.label}>{label}</span>
            </Link>
          )
        })}
      </nav>
      <div className={styles.contentInset} aria-hidden="true" />
    </>
  )
}
