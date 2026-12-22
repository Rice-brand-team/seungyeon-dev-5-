import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

/** 식당 비교 — 5번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function ComparePage() {
  return <PagePlaceholder title="식당 비교" part={5} path={ROUTES.COMPARE} />
}
