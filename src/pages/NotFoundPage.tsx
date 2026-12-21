import { Link } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import styles from './NotFoundPage.module.css'

/** 없는 주소로 들어왔을 때 보여 주는 화면 (1번 파트) */
export function NotFoundPage() {
  return (
    <section className={styles.page}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>{LABELS.NOT_FOUND_TITLE}</h1>
      <p className={styles.description}>
        주소가 바뀌었거나 잘못 입력됐을 수 있어요.
      </p>
      <Link to={ROUTES.LANDING} className={styles.homeLink}>
        {LABELS.GO_HOME}
      </Link>
    </section>
  )
}
