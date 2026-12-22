/**
 * 걸러 보기 · 정렬 — 목록 · 지도 · 비교가 모두 이 함수를 쓴다.
 * 기준: 계약서 v2 8번
 *   - 서로 다른 조건은 AND(모두 만족), 음식 종류 여러 개는 OR(하나라도 만족)
 *   - 값이 null이면 그 조건을 만족하지 않는 것으로 친다
 *   - 점수순: 점수 없는 식당은 맨 뒤 → 동점이면 가까운 순 → 이름순
 *   - 가격순: 가격 없는 식당은 맨 뒤
 */
import {
  CATEGORY_LABELS,
  LABELS,
  MAX_COMPARE_COUNT,
} from '../constants/labels'
import { ROUTES } from '../constants/routes'
import {
  CATEGORIES,
  SORT_OPTIONS,
  type Id,
  type RestaurantCard,
  type RestaurantQuery,
  type SortOption,
} from '../types'

export type RestaurantFilters = Pick<
  RestaurantQuery,
  | 'q'
  | 'categories'
  | 'maxPrice'
  | 'partySize'
  | 'solo'
  | 'hasRoom'
  | 'reservation'
>

/** 식당 한 곳이 조건을 모두 만족하는지 */
export function matchesFilters(
  restaurant: RestaurantCard,
  filters: RestaurantFilters,
): boolean {
  const keyword = filters.q?.trim().toLowerCase()
  if (keyword) {
    const searchable = [
      restaurant.name,
      restaurant.region,
      restaurant.category ? CATEGORY_LABELS[restaurant.category] : '',
      restaurant.representativeMenuName ?? '',
    ]
    if (!searchable.some((text) => text.toLowerCase().includes(keyword))) {
      return false
    }
  }

  if (filters.categories && filters.categories.length > 0) {
    if (restaurant.category === null) return false
    if (!filters.categories.includes(restaurant.category)) return false
  }

  if (filters.maxPrice !== undefined) {
    if (restaurant.priceKRW === null) return false
    if (restaurant.priceKRW > filters.maxPrice) return false
  }

  if (filters.partySize !== undefined) {
    if (restaurant.maxTableCapacity === null) return false
    if (restaurant.maxTableCapacity < filters.partySize) return false
  }

  if (filters.solo && restaurant.soloFriendly !== true) return false
  if (filters.hasRoom && restaurant.hasRoom !== true) return false
  if (filters.reservation && restaurant.groupReservation !== true) return false

  return true
}

export function filterRestaurants(
  restaurants: RestaurantCard[],
  filters: RestaurantFilters,
): RestaurantCard[] {
  return restaurants.filter((restaurant) => matchesFilters(restaurant, filters))
}

/** null을 맨 뒤로 보내는 오름차순 비교 */
function compareNullsLast(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return a - b
}

function compareByName(a: RestaurantCard, b: RestaurantCard): number {
  return a.name.localeCompare(b.name, 'ko')
}

function compareByDistance(a: RestaurantCard, b: RestaurantCard): number {
  return compareNullsLast(a.distanceM, b.distanceM) || compareByName(a, b)
}

/** 정렬한 새 배열을 돌려준다 (원본은 바꾸지 않는다). */
export function sortRestaurants(
  restaurants: RestaurantCard[],
  sort: SortOption = 'distanceAsc',
): RestaurantCard[] {
  const sorted = [...restaurants]
  switch (sort) {
    case 'priceAsc':
      return sorted.sort(
        (a, b) =>
          compareNullsLast(a.priceKRW, b.priceKRW) || compareByDistance(a, b),
      )
    case 'scoreDesc':
      return sorted.sort((a, b) => {
        if (a.score === null && b.score === null) return compareByDistance(a, b)
        if (a.score === null) return 1
        if (b.score === null) return -1
        return b.score - a.score || compareByDistance(a, b)
      })
    case 'distanceAsc':
    default:
      return sorted.sort(compareByDistance)
  }
}

/** 화면에 보여 주는 가격. 모르면 "가격 미확인". */
export function formatPriceKRW(priceKRW: number | null): string {
  return priceKRW === null
    ? LABELS.PRICE_UNKNOWN
    : `${priceKRW.toLocaleString('ko-KR')}원`
}

// ---------------------------------------------------------------------------
// 주소 쿼리 ↔ 조건 (TC-05: 뒤로 가도 검색어 · 필터 · 정렬 · 페이지가 유지된다)
// ---------------------------------------------------------------------------

/** 주소에서 읽은 목록 조건. 회사를 고르지 않았으면 companyId가 없다. */
export type RestaurantListParams = Omit<RestaurantQuery, 'companyId'> & {
  companyId?: Id
}

const MAX_PARTY_SIZE = 20

function parsePositiveInt(value: string | null): number | undefined {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
}

/** 주소 쿼리를 조건으로 바꾼다. 잘못된 값은 없는 것으로 친다. */
export function parseRestaurantQuery(search: string): RestaurantListParams {
  const params = new URLSearchParams(search)
  const requested = (params.get('categories') ?? '').split(',')
  const partySize = parsePositiveInt(params.get('partySize'))
  return {
    companyId: params.get('companyId')?.trim() || undefined,
    q: params.get('q') ?? '',
    categories: CATEGORIES.filter((category) => requested.includes(category)),
    maxPrice: parsePositiveInt(params.get('maxPrice')),
    partySize:
      partySize !== undefined && partySize <= MAX_PARTY_SIZE
        ? partySize
        : undefined,
    solo: params.get('solo') === 'true',
    hasRoom: params.get('hasRoom') === 'true',
    reservation: params.get('reservation') === 'true',
    sort:
      SORT_OPTIONS.find((option) => option === params.get('sort')) ??
      'distanceAsc',
    page: parsePositiveInt(params.get('page')) ?? 1,
  }
}

/** 조건을 주소 쿼리로 바꾼다. 기본값은 적지 않는다. */
export function serializeRestaurantQuery(query: RestaurantListParams): string {
  const params = new URLSearchParams()
  const keyword = query.q?.trim()
  if (query.companyId) params.set('companyId', query.companyId)
  if (keyword) params.set('q', keyword)
  if (query.categories?.length) {
    params.set('categories', query.categories.join(','))
  }
  if (query.maxPrice !== undefined) {
    params.set('maxPrice', String(query.maxPrice))
  }
  if (query.partySize !== undefined) {
    params.set('partySize', String(query.partySize))
  }
  if (query.solo) params.set('solo', 'true')
  if (query.hasRoom) params.set('hasRoom', 'true')
  if (query.reservation) params.set('reservation', 'true')
  if (query.sort && query.sort !== 'distanceAsc') params.set('sort', query.sort)
  if (query.page && query.page > 1) params.set('page', String(query.page))
  return params.toString()
}

/** 켜져 있는 조건 수 */
export function countActiveFilters(filters: RestaurantFilters): number {
  return (
    (filters.categories?.length ?? 0) +
    [
      Boolean(filters.q?.trim()),
      filters.maxPrice !== undefined,
      filters.partySize !== undefined,
      filters.solo,
      filters.hasRoom,
      filters.reservation,
    ].filter(Boolean).length
  )
}

/** 비교 주소(?ids=a,b)에서 식당 ID를 읽는다. 중복은 빼고 최대 3곳. */
export function parseCompareIds(search: string): Id[] {
  const ids = (new URLSearchParams(search).get('ids') ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
  return [...new Set(ids)].slice(0, MAX_COMPARE_COUNT)
}

/** 비교 주소를 만든다. */
export function serializeCompareUrl(ids: readonly Id[], companyId?: Id): string {
  const params = new URLSearchParams()
  if (ids.length > 0) {
    params.set('ids', ids.slice(0, MAX_COMPARE_COUNT).join(','))
  }
  if (companyId) params.set('companyId', companyId)
  const query = params.toString()
  return query ? `${ROUTES.COMPARE}?${query}` : ROUTES.COMPARE
}
