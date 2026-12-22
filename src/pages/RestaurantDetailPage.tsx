import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 맛집 상세 — 6번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function RestaurantDetailPage() {
  return <PagePlaceholder title="맛집 상세" part={6} path={ROUTES.RESTAURANT_DETAIL} />
}
