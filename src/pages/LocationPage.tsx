import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 회사 위치 선택 — 4번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function LocationPage() {
  return <PagePlaceholder title="회사 위치 선택" part={4} path={ROUTES.LOCATION} />
}
