/**
 * 걸러 보기 · 정렬 — 목록 · 지도 · 비교가 모두 이 함수를 쓴다.
 * 기준: 계약서 v2 8번
 *   - 서로 다른 조건은 AND(모두 만족), 음식 종류 여러 개는 OR(하나라도 만족)
 *   - 값이 null이면 그 조건을 만족하지 않는 것으로 친다
 *   - 점수순: 점수 없는 식당은 맨 뒤 → 동점이면 가까운 순 → 이름순
 *   - 가격순: 가격 없는 식당은 맨 뒤
 */
import type { RestaurantCard, RestaurantQuery, SortOption } from '../types'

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
    const haystack = `${restaurant.name} ${restaurant.region}`.toLowerCase()
    if (!haystack.includes(keyword)) return false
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
