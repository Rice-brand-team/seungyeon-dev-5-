/**
 * 밥잘알 공통 타입 — 데이터 모양은 이 파일 한 곳에서만 정의한다.
 *
 * 기준: docs/밥잘알_AI공동개발_통합설계계약서_v2.md (3번 DB, 5~7번 API)
 * - 항목 이름과 ID 형식(UUID 문자열)을 임의로 바꾸지 않는다.
 * - 값이 없을 수 있는 항목은 `null`을 허용한다. 화면에서는 "미확인"으로 보여 준다.
 * - 이 파일을 고쳐야 하면 1번 파트 담당에게 요청한다 (skill.md 3번).
 */

/** UUID 문자열. 1, 2, 3 같은 번호를 쓰지 않는다. */
export type Id = string

/** ISO 8601 UTC 문자열. 예: "2026-12-19T00:00:00Z" */
export type IsoDateTime = string

// ---------------------------------------------------------------------------
// 정해진 값 목록
// ---------------------------------------------------------------------------

export const CATEGORIES = [
  'korean',
  'chinese',
  'japanese',
  'western',
  'snack',
  'other',
] as const
/** 음식 종류 */
export type Category = (typeof CATEGORIES)[number]

export const SORT_OPTIONS = ['distanceAsc', 'priceAsc', 'scoreDesc'] as const
/** 정렬: 가까운 순 · 저렴한 순 · 점수 높은 순 */
export type SortOption = (typeof SORT_OPTIONS)[number]

/** 노키즈존 · 반려동물 정책. `null`은 미확인. */
export type Policy = 'allowed' | 'restricted' | 'unknown'

/** 랜딩 A안 / B안 */
export type LandingVariant = 'A' | 'B'

// ---------------------------------------------------------------------------
// 예시 데이터(src/mocks/*.json)에 들어가는 원본 모양
// ---------------------------------------------------------------------------

/** 회사 (위치 선택용) — companies.json 또는 검색한 실제 장소 */
export interface Company {
  id: Id
  name: string
  region: string
  lat: number
  lng: number
  /** 시연용 회사면 true, 검색한 실제 장소면 false */
  isDemo: boolean
}

/** 식당 원본 — restaurants.json. 거리 · 가격 · 점수는 여기 넣지 않는다 (통로가 계산). */
export interface RestaurantRecord {
  id: Id
  name: string
  /** 모르면 null ("미확인") */
  category: Category | null
  region: string
  lat: number
  lng: number
  /** 한 테이블에 앉을 수 있는 최대 인원 */
  maxTableCapacity: number | null
  /** 혼밥 가능 */
  soloFriendly: boolean | null
  /** 룸 있음 */
  hasRoom: boolean | null
  /** 단체예약 가능 */
  groupReservation: boolean | null
  kidsPolicy: Policy | null
  petPolicy: Policy | null
  smokingArea: boolean | null
  /** 네이버 지도에서 이 식당을 찾는 주소 (메뉴 · 가격 확인용). 예시 데이터에는 없다. */
  placeUrl?: string | null
  /** 예시 데이터는 true, 실제 식당은 false */
  isDemo: boolean
  updatedAt: IsoDateTime
}

/** 메뉴 — menus.json. 대표 메뉴(isRepresentative)는 식당당 0~1개. */
export interface Menu {
  id: Id
  restaurantId: Id
  name: string
  /** 원 단위 정수. 모르면 null. */
  priceKRW: number | null
  isRepresentative: boolean
}

/** 평점 요약 — ratings.json. 각 항목 1~5점. */
export interface RatingSummary {
  restaurantId: Id
  /** 가성비 (40%) */
  valueScore: number
  /** 맛 (30%) */
  tasteScore: number
  /** 편의 (20%) */
  convenienceScore: number
  /** 인원 적합 (10%) */
  groupScore: number
  /** 평가 수. 3 미만이면 "평가 부족". */
  reviewCount: number
}

/** 후기 원본 — reviews.json */
export interface ReviewRecord {
  id: Id
  restaurantId: Id
  userId: Id
  /** 1~5 */
  rating: number
  content: string
  isAnonymous: boolean
  isDemo: boolean
  /** 예시 후기에만 있는 가상의 "도움돼요" 시작 개수 */
  demoHelpfulCount?: number
  /** 그중 이번 주에 받은 것으로 치는 가상의 개수. 날짜가 지나도 이번 주로 본다. */
  demoWeeklyHelpfulCount?: number
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

/** 사용자 — users.json */
export interface User {
  id: Id
  displayName: string
  /** 데모 로그인은 'demo', 이메일 인증은 'supabase-email', 관리자는 'admin' */
  authProvider: string
  role?: 'user' | 'admin'
  createdAt: IsoDateTime
}

// ---------------------------------------------------------------------------
// 통로(src/services)가 화면에 돌려주는 모양
// ---------------------------------------------------------------------------

/** 목록 카드 · 지도 핀 · 비교에 쓰는 식당 요약 */
export interface RestaurantCard {
  id: Id
  name: string
  /** 모르면 null ("미확인") */
  category: Category | null
  region: string
  lat: number
  lng: number
  /** 선택한 회사에서의 거리(미터, 정수). 회사를 모르면 null. */
  distanceM: number | null
  /** 대표 메뉴 가격(원). 대표 메뉴가 없거나 가격을 모르면 null. */
  priceKRW: number | null
  /** 대표 메뉴 이름. 대표 메뉴가 없으면 null. */
  representativeMenuName: string | null
  maxTableCapacity: number | null
  soloFriendly: boolean | null
  hasRoom: boolean | null
  groupReservation: boolean | null
  /** 점심 적합도 0~100. 평가가 3건 미만이면 null ("평가 부족"). */
  score: number | null
  reviewCount: number
  /** 네이버 지도에서 이 식당을 찾는 주소. 없으면 null. */
  placeUrl: string | null
  isDemo: boolean
}

/** 편의 조건. null은 "미확인". */
export interface Amenities {
  kidsPolicy: Policy | null
  petPolicy: Policy | null
  smokingArea: boolean | null
}

/** 식당 상세 = 카드 + 메뉴 + 편의 조건 + 후기 미리보기 */
export interface RestaurantDetail extends RestaurantCard {
  menus: Menu[]
  amenities: Amenities
  reviewsPreview: Review[]
  updatedAt: IsoDateTime
}

/** 화면에 보여 주는 후기. 익명이면 authorDisplayName이 "익명"이다. */
export interface Review extends ReviewRecord {
  authorDisplayName: string
  helpfulCount: number
  /** 지금 로그인한 사용자가 "도움돼요"를 눌렀는지. 로그인하지 않았으면 false. */
  isHelpfulByMe: boolean
  /** 작성자의 밥 한 공기 점수 0~100. 익명 후기는 null. */
  authorRiceBowlScore: number | null
}

/** 후기 활동을 나타내는 "밥 한 공기" 점수 */
export interface RiceBowl {
  /** 0~100 */
  score: number
  /** 0~40 */
  reviewPoints: number
  /** 0~60 */
  helpfulPoints: number
}

export interface BestReviewer {
  /** 1부터 */
  rank: number
  displayName: string
  /** 이번 주(월~일)에 공개 후기가 받은 "도움돼요" 수 */
  weeklyHelpfulCount: number
  riceBowlScore: number
  isDemo: boolean
}

/** 브라우저 점심 알림 설정과 마지막 발송일. */
export interface NotificationSetting {
  userId: Id
  enabled: boolean
  /** "HH:mm" 예: "11:30" */
  localTime: string
  /** 예: "Asia/Seoul" */
  timezone: string
  lastSentDate: string | null
}

/** 점수 계산 기준 */
export interface RatingMethodology {
  weights: {
    valueScore: number
    tasteScore: number
    convenienceScore: number
    groupScore: number
  }
  minimumReviewCount: number
}

// ---------------------------------------------------------------------------
// 통로에 넘기는 입력
// ---------------------------------------------------------------------------

/** 식당 목록 조건. companyId만 필수. */
export interface RestaurantQuery {
  companyId: Id
  /** 검색어 (식당 이름 · 지역 · 음식 종류 · 대표 메뉴) */
  q?: string
  /** 음식 종류. 여러 개면 하나라도 맞으면 통과(OR). */
  categories?: Category[]
  /** 대표 메뉴 가격 상한(원) */
  maxPrice?: number
  /** 인원 (1~20) */
  partySize?: number
  /** true면 혼밥 가능한 곳만 */
  solo?: boolean
  /** true면 룸 있는 곳만 */
  hasRoom?: boolean
  /** true면 단체예약 가능한 곳만 */
  reservation?: boolean
  sort?: SortOption
  page?: number
  limit?: number
}

export interface PageQuery {
  page?: number
  limit?: number
}

export interface ReviewCreateInput {
  restaurantId: Id
  rating: number
  content: string
  isAnonymous: boolean
}

export interface ReviewUpdateInput {
  rating?: number
  content?: string
  isAnonymous?: boolean
}

export interface NotificationSettingInput {
  enabled: boolean
  localTime: string
  timezone: string
}

// ---------------------------------------------------------------------------
// 응답 · 오류
// ---------------------------------------------------------------------------

export interface PageMeta {
  page: number
  limit: number
  total: number
}

/** 성공 응답. 목록이면 meta가 함께 온다. */
export interface ApiResponse<T> {
  data: T
  meta?: PageMeta
}

export interface PagedResponse<T> {
  data: T[]
  meta: PageMeta
}

export type ApiErrorCode =
  | 'INVALID_QUERY'
  | 'INVALID_INPUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'SERVER_ERROR'

// ---------------------------------------------------------------------------
// 커뮤니티 (10번 파트)
// ---------------------------------------------------------------------------

export const COMMUNITY_CATEGORIES = [
  'recommend',
  'mate',
  'solo',
  'free',
] as const
export type CommunityCategory = (typeof COMMUNITY_CATEGORIES)[number]

export const COMMUNITY_SORTS = ['latest', 'popular'] as const
export type CommunitySort = (typeof COMMUNITY_SORTS)[number]

export interface CommunityPostRecord {
  id: Id
  category: CommunityCategory
  title: string
  content: string
  region: string | null
  userId: Id
  isAnonymous: boolean
  isDemo: boolean
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export interface CommunityPost extends CommunityPostRecord {
  authorDisplayName: string
  likeCount: number
  isLiked: boolean
  commentCount: number
}

export interface CommunityCommentRecord {
  id: Id
  postId: Id
  userId: Id
  content: string
  isAnonymous: boolean
  createdAt: IsoDateTime
}

export interface CommunityComment extends CommunityCommentRecord {
  authorDisplayName: string
}

export interface CommunityQuery {
  category?: CommunityCategory
  q?: string
  sort?: CommunitySort
}

export interface CommunityPostCreateInput {
  category: CommunityCategory
  title: string
  content: string
  region?: string | null
  isAnonymous: boolean
}

export interface CommunityPostUpdateInput {
  category?: CommunityCategory
  title?: string
  content?: string
  region?: string | null
  isAnonymous?: boolean
}

export interface CommunityCommentCreateInput {
  postId: Id
  content: string
  isAnonymous: boolean
}
