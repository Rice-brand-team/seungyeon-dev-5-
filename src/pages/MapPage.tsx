import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 1km 지도 — 4번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function MapPage() {
  return <PagePlaceholder title="1km 지도" part={4} path={ROUTES.MAP} />
}
