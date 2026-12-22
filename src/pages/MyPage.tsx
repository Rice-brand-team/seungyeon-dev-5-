import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 마이페이지 — 8번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function MyPage() {
  return <PagePlaceholder title="마이페이지" part={8} path={ROUTES.MY} />
}
