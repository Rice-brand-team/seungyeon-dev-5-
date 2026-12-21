import { PagePlaceholder } from '../app/PagePlaceholder'
import { ROUTES } from '../constants/routes'

interface ReviewEditorPageProps {
  /** new: 후기 작성(/reviews/new?restaurantId=) · edit: 후기 수정(/reviews/:id/edit) */
  mode: 'new' | 'edit'
}

/** 후기 작성 · 수정 — 7번 파트가 이 파일을 실제 화면으로 바꾼다. */
export function ReviewEditorPage({ mode }: ReviewEditorPageProps) {
  return mode === 'new' ? (
    <PagePlaceholder title="후기 작성" part={7} path={ROUTES.REVIEW_NEW} />
  ) : (
    <PagePlaceholder title="후기 수정" part={7} path={ROUTES.REVIEW_EDIT} />
  )
}
