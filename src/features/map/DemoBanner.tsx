import styles from './DemoBanner.module.css'

interface DemoBannerProps {
  children: string
}

/** 시연용임을 알리는 얇은 안내 바 */
export function DemoBanner({ children }: DemoBannerProps) {
  return (
    <p className={styles.banner} role="note">
      {children}
    </p>
  )
}
