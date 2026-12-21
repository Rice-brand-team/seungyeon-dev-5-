import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 랜딩 · 사전예약 — 3번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function LandingPage() {
  return <PagePlaceholder title="랜딩 · 사전예약" part={3} path={ROUTES.LANDING} />
}
