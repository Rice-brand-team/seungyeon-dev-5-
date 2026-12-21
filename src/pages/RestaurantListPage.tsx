import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 맛집 목록 — 5번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function RestaurantListPage() {
  return <PagePlaceholder title="맛집 목록" part={5} path={ROUTES.RESTAURANTS} />
}
