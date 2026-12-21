import { useEffect, useState } from 'react'
import styles from './BottomNav.module.css'

const NAV_ITEMS = [
  { label: '지도', href: '/map', icon: 'map' },
  { label: '맛집', href: '/restaurants', icon: 'restaurant' },
  { label: '비교', href: '/compare', icon: 'compare' },
  { label: '마이', href: '/my', icon: 'person' },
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
    (href === '/restaurants' && currentPath.startsWith('/restaurants/')) ||
    (href === '/my' && currentPath.startsWith('/my/'))
  )
}

export function BottomNav() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname)

  useEffect(() => {
    const handlePopState = () => setCurrentPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (href: string) => {
    window.history.pushState({}, '', href)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <>
      <nav className={styles.nav} aria-label="주요 메뉴">
        {NAV_ITEMS.map(({ label, href, icon }) => {
          const isActive = isActivePath(currentPath, href)

          return (
            <a
              key={href}
              className={`${styles.item}${isActive ? ` ${styles.active}` : ''}`}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                ) {
                  return
                }

                event.preventDefault()
                navigate(href)
              }}
            >
              <NavIconGraphic name={icon} emphasized={isActive} />
              <span className={styles.label}>{label}</span>
            </a>
          )
        })}
      </nav>
      <div className={styles.contentInset} aria-hidden="true" />
    </>
  )
}
