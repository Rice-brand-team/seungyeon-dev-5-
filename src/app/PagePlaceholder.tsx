import { Link } from 'react-router'
import { ROUTES } from '../constants/routes'
import styles from './PagePlaceholder.module.css'

interface PagePlaceholderProps {
  /** 페이지 이름 */
  title: string
  /** 담당 파트 번호 */
  part: number
  /** 이 페이지의 주소 */
  path: string
}

/** 아직 만들지 않은 페이지끼리 오갈 수 있게 해 주는 임시 링크 */
const DEV_LINKS: { label: string; to: string }[] = [
  { label: '랜딩', to: ROUTES.LANDING },
  { label: '위치 선택', to: ROUTES.LOCATION },
  { label: '지도', to: ROUTES.MAP },
  { label: '맛집 목록', to: ROUTES.RESTAURANTS },
  { label: '비교', to: ROUTES.COMPARE },
  { label: '로그인', to: ROUTES.LOGIN },
  { label: '마이페이지', to: ROUTES.MY },
  { label: '알림 설정', to: ROUTES.MY_NOTIFICATIONS },
]

/**
 * 아직 만들지 않은 페이지의 임시 화면.
 * 담당 파트가 자기 페이지 파일에서 이 부품을 지우고 실제 화면으로 바꾼다.
 */
export function PagePlaceholder({ title, part, path }: PagePlaceholderProps) {
  return (
    <section className={styles.placeholder}>
      <p className={styles.part}>{part}번 파트</p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.path}>
        <code>{path}</code>
      </p>
      <p className={styles.description}>아직 준비 중인 화면이에요.</p>
      <nav className={styles.links} aria-label="임시 페이지 이동">
        {DEV_LINKS.map((link) => (
          <Link key={link.to} to={link.to} className={styles.link}>
            {link.label}
          </Link>
        ))}
      </nav>
    </section>
  )
}
