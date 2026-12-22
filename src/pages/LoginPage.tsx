import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 데모 로그인 — 7번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function LoginPage() {
  return <PagePlaceholder title="데모 로그인" part={7} path={ROUTES.LOGIN} />
}
