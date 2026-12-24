/**
 * 주소(라우트) — 이 파일 한 곳에서만 정의한다.
 *
 * 기준: docs/밥잘알_AI공동개발_통합설계계약서_v2.md 9번
 * - 화면에서 주소를 문자열로 직접 적지 않고 여기서 가져다 쓴다.
 *   예) <Link to={ROUTES.RESTAURANTS}>, navigate(toRestaurantDetail(id))
 */
import type { Id } from '../types'

export const ROUTES = {
  /** 랜딩 A/B (3번) */
  LANDING: '/',
  /** 회사 위치 선택 (4번) */
  LOCATION: '/location',
  /** 1km 지도 (4번) */
  MAP: '/map',
  /** 맛집 목록 (5번) */
  RESTAURANTS: '/restaurants',
  /** 식당 2~3곳 비교 (5번) */
  COMPARE: '/compare',
  /** 맛집 상세 (6번) */
  RESTAURANT_DETAIL: '/restaurants/:id',
  /** 점심 미니게임 — 목록과 같은 조건 쿼리를 받는다 */
  GAMES: '/games',
  /** 데모 로그인 (7번) */
  LOGIN: '/login',
  /** 후기 작성 (7번) — ?restaurantId= */
  REVIEW_NEW: '/reviews/new',
  /** 후기 수정 (7번) */
  REVIEW_EDIT: '/reviews/:id/edit',
  /** 마이페이지 (8번) */
  MY: '/my',
  /** 알림 설정 (8번) */
  MY_NOTIFICATIONS: '/my/notifications',
  /** 커뮤니티 목록 (10번) */
  COMMUNITY: '/community',
  /** 커뮤니티 글 작성 (10번) */
  COMMUNITY_NEW: '/community/new',
  /** 커뮤니티 글 상세 (10번) */
  COMMUNITY_DETAIL: '/community/:id',
  /** 커뮤니티 글 수정 (10번) */
  COMMUNITY_EDIT: '/community/:id/edit',
} as const

/** 식당 상세 주소. 지도 핀과 목록 카드가 같은 함수를 쓴다. */
export function toRestaurantDetail(restaurantId: Id): string {
  return `/restaurants/${encodeURIComponent(restaurantId)}`
}

/** 후기 작성 주소 */
export function toReviewNew(restaurantId: Id): string {
  return `${ROUTES.REVIEW_NEW}?restaurantId=${encodeURIComponent(restaurantId)}`
}

/** 후기 수정 주소 */
export function toReviewEdit(reviewId: Id): string {
  return `/reviews/${encodeURIComponent(reviewId)}/edit`
}

/** 데모 로그인 주소. 로그인이 끝나면 redirectTo로 되돌아간다. */
export function toLogin(redirectTo?: string): string {
  return redirectTo
    ? `${ROUTES.LOGIN}?redirectTo=${encodeURIComponent(redirectTo)}`
    : ROUTES.LOGIN
}

/** 커뮤니티 글 상세 주소 */
export function toCommunityDetail(postId: Id): string {
  return `/community/${encodeURIComponent(postId)}`
}

/** 커뮤니티 글 수정 주소 */
export function toCommunityEdit(postId: Id): string {
  return `/community/${encodeURIComponent(postId)}/edit`
}
