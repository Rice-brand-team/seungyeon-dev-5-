import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 점심 알림 설정 — 8번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function NotificationPage() {
  return <PagePlaceholder title="점심 알림 설정" part={8} path={ROUTES.MY_NOTIFICATIONS} />
}
