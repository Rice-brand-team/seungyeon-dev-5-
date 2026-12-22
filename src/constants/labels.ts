/**
 * 여러 화면에 똑같이 나와야 하는 문구 — 이 파일 한 곳에서만 정의한다.
 *
 * 기준: docs/frontend/design/UX_PRINCIPLES.md 3번 (도메인 표준 문구 사전)
 * - 화면 코드에 아래 문구를 직접 적지 않고 여기서 가져다 쓴다.
 * - 한 화면에서만 쓰는 제목 · 버튼 글은 그 페이지에 그대로 쓴다.
 * - 새 공통 문구가 필요하면 1번 파트 담당에게 요청한다.
 */
import type { Category, Policy, SortOption } from '../types'

export const LABELS = {
  /** 예시 데이터가 나오는 모든 화면에 붙인다 */
  DEMO_DATA: '시연용 가상 데이터',
  /** 실제 지도 API를 쓰지 않을 때 지도 위에 붙인다 */
  DEMO_MAP: '시연용 모의 지도예요',
  DEMO_LOGIN: '시연용 데모 로그인이에요',
  DEMO_PRE_REGISTRATION:
    '시연용 가상 사전예약이에요. 실제 연락처는 저장되지 않아요.',
  DEMO_NOTIFICATION:
    '브라우저 알림은 앱이 열려 있고 알림 권한이 허용된 동안 설정한 시간에 하루 한 번 표시돼요.',

  /** 값이 null일 때 */
  UNKNOWN: '미확인',
  PRICE_UNKNOWN: '가격 미확인',
  DISTANCE_UNKNOWN: '거리 미확인',

  /** 평가가 3건 미만일 때 */
  RATING_INSUFFICIENT: '평가 부족',
  RATING_INSUFFICIENT_DETAIL: '평가 부족 (리뷰 3건 미만)',

  ANONYMOUS: '익명',

  EMPTY_TITLE: '조건에 맞는 식당이 아직 없어요',
  EMPTY_DESCRIPTION: '필터를 초기화하면 주변 식당을 다시 볼 수 있어요.',
  RESET_FILTERS: '필터 초기화',

  ERROR_TITLE: '식당 정보를 불러오지 못했어요',
  ERROR_DESCRIPTION: '잠시 후 다시 시도해 주세요.',
  RETRY: '다시 시도하기',

  LOGIN_REQUIRED: '후기를 쓰려면 먼저 로그인해야 해요',
  LOGIN: '로그인하기',

  REVIEW_DELETE_TITLE: '작성한 후기를 삭제할까요?',
  REVIEW_DELETE_DESCRIPTION: '삭제한 후기는 다시 되돌릴 수 없어요.',
  CANCEL: '취소',
  DELETE: '삭제하기',

  TOAST_FAVORITE_ADDED: '찜 목록에 담았어요',
  TOAST_REVIEW_CREATED: '후기가 등록되었어요',

  NOT_FOUND_TITLE: '찾으시는 페이지를 찾을 수 없어요',
  GO_HOME: '홈으로 돌아가기',
} as const

/** 음식 종류 이름 */
export const CATEGORY_LABELS: Record<Category, string> = {
  korean: '한식',
  chinese: '중식',
  japanese: '일식',
  western: '양식',
  snack: '분식',
  other: '기타',
}

/** 정렬 이름 */
export const SORT_LABELS: Record<SortOption, string> = {
  distanceAsc: '거리순',
  priceAsc: '가격 낮은순',
  scoreDesc: '점심 적합도순',
}

/** 노키즈존 · 반려동물 정책 이름 */
export const POLICY_LABELS: Record<Policy, string> = {
  allowed: '가능',
  restricted: '제한',
  unknown: '미확인',
}

/** 비교할 수 있는 식당 수 */
export const MIN_COMPARE_COUNT = 2
export const MAX_COMPARE_COUNT = 3

/** 걸러 보기: 가격 선택지 */
export const MAX_PRICE_OPTIONS = [
  { label: '8,000원 이하', value: 8000 },
  { label: '10,000원 이하', value: 10000 },
  { label: '12,000원 이하', value: 12000 },
  { label: '15,000원 이하', value: 15000 },
] as const

/** 걸러 보기: 인원 선택지 */
export const PARTY_SIZE_OPTIONS = [
  { label: '2인 이상', value: 2 },
  { label: '4인 이상', value: 4 },
  { label: '6인 이상', value: 6 },
  { label: '8인 이상', value: 8 },
] as const
