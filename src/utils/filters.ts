import {
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  MAX_COMPARE_COUNT,
  SORT_OPTIONS,
  UNKNOWN_PRICE_LABEL,
} from '../constants/labels'
import type {
  FoodCategory,
  RestaurantCard,
  RestaurantFilterParams,
  SortOption,
} from '../types'
import { isWithinLunchRadius } from './distance'

export const DEFAULT_LIMIT = 20

export const DEFAULT_FILTER_PARAMS: RestaurantFilterParams = {
  q: '',
  categories: [],
  maxPrice: null,
  partySize: null,
  solo: false,
  hasRoom: false,
  reservation: false,
  sort: 'distanceAsc',
  page: 1,
  limit: DEFAULT_LIMIT,
}

function isFoodCategory(value: string): value is FoodCategory {
  return (CATEGORY_OPTIONS as readonly string[]).includes(value)
}

function isSortOption(value: string): value is SortOption {
  return (SORT_OPTIONS as readonly string[]).includes(value)
}

function parsePositiveInt(value: string | null): number | null {
  if (!value) return null
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

export function formatPriceKRW(priceKRW: number | null): string {
  if (priceKRW === null) {
    return UNKNOWN_PRICE_LABEL
  }
  return `${priceKRW.toLocaleString('ko-KR')}원`
}

export function filterRestaurants(
  restaurants: readonly RestaurantCard[],
  filters: RestaurantFilterParams,
): RestaurantCard[] {
  const normalizedQuery = filters.q.trim().toLowerCase()

  return restaurants.filter((restaurant) => {
    if (!isWithinLunchRadius(restaurant.distanceM)) {
      return false
    }

    if (normalizedQuery) {
      const categoryLabel = CATEGORY_LABELS[restaurant.category].toLowerCase()
      const menuName = (restaurant.representativeMenuName ?? '').toLowerCase()
      const searchable = [
        restaurant.name.toLowerCase(),
        restaurant.region.toLowerCase(),
        categoryLabel,
        menuName,
      ]
      if (!searchable.some((text) => text.includes(normalizedQuery))) {
        return false
      }
    }

    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(restaurant.category)
    ) {
      return false
    }

    if (filters.maxPrice !== null) {
      if (restaurant.priceKRW === null || restaurant.priceKRW > filters.maxPrice) {
        return false
      }
    }

    if (filters.partySize !== null) {
      if (
        restaurant.maxTableCapacity === null ||
        restaurant.maxTableCapacity < filters.partySize
      ) {
        return false
      }
    }

    if (filters.solo && restaurant.soloFriendly !== true) {
      return false
    }

    if (filters.hasRoom && restaurant.hasRoom !== true) {
      return false
    }

    if (filters.reservation && restaurant.groupReservation !== true) {
      return false
    }

    return true
  })
}

function compareNullableAsc(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return a - b
}

function compareNullableDesc(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return b - a
}

function compareNameAsc(a: RestaurantCard, b: RestaurantCard): number {
  return a.name.localeCompare(b.name, 'ko')
}

export function sortRestaurants(
  restaurants: readonly RestaurantCard[],
  sort: SortOption,
): RestaurantCard[] {
  const copy = [...restaurants]

  copy.sort((a, b) => {
    if (sort === 'distanceAsc') {
      const distDiff = compareNullableAsc(a.distanceM, b.distanceM)
      if (distDiff !== 0) return distDiff
      return compareNameAsc(a, b)
    }

    if (sort === 'priceAsc') {
      const priceDiff = compareNullableAsc(a.priceKRW, b.priceKRW)
      if (priceDiff !== 0) return priceDiff
      const distDiff = compareNullableAsc(a.distanceM, b.distanceM)
      if (distDiff !== 0) return distDiff
      return compareNameAsc(a, b)
    }

    const scoreDiff = compareNullableDesc(a.score, b.score)
    if (scoreDiff !== 0) return scoreDiff
    const distDiff = compareNullableAsc(a.distanceM, b.distanceM)
    if (distDiff !== 0) return distDiff
    return compareNameAsc(a, b)
  })

  return copy
}

export function parseRestaurantQuery(search: string): RestaurantFilterParams {
  const params = new URLSearchParams(search)
  const rawCategories = params.get('categories') ?? ''
  const categories = rawCategories
    .split(',')
    .map((item) => item.trim())
    .filter(isFoodCategory)

  const uniqueCategories = Array.from(new Set(categories))
  const rawSort = params.get('sort') ?? ''
  const sort: SortOption = isSortOption(rawSort) ? rawSort : 'distanceAsc'
  const page = parsePositiveInt(params.get('page')) ?? 1
  const limit = Math.min(parsePositiveInt(params.get('limit')) ?? DEFAULT_LIMIT, 100)
  const companyId = params.get('companyId')?.trim() || undefined

  return {
    companyId,
    q: params.get('q') ?? '',
    categories: uniqueCategories,
    maxPrice: parsePositiveInt(params.get('maxPrice')),
    partySize: parsePositiveInt(params.get('partySize')),
    solo: params.get('solo') === 'true',
    hasRoom: params.get('hasRoom') === 'true',
    reservation: params.get('reservation') === 'true',
    sort,
    page,
    limit,
  }
}

export function serializeRestaurantQuery(filters: RestaurantFilterParams): string {
  const params = new URLSearchParams()

  if (filters.companyId) {
    params.set('companyId', filters.companyId)
  }

  const trimmedQ = filters.q.trim()
  if (trimmedQ) {
    params.set('q', trimmedQ)
  }

  if (filters.categories.length > 0) {
    params.set('categories', filters.categories.join(','))
  }

  if (filters.maxPrice !== null) {
    params.set('maxPrice', String(filters.maxPrice))
  }

  if (filters.partySize !== null) {
    params.set('partySize', String(filters.partySize))
  }

  if (filters.solo) {
    params.set('solo', 'true')
  }

  if (filters.hasRoom) {
    params.set('hasRoom', 'true')
  }

  if (filters.reservation) {
    params.set('reservation', 'true')
  }

  if (filters.sort !== 'distanceAsc') {
    params.set('sort', filters.sort)
  }

  if (filters.page > 1) {
    params.set('page', String(filters.page))
  }

  return params.toString()
}

export function countActiveFilters(filters: RestaurantFilterParams): number {
  let count = 0
  if (filters.q.trim()) count += 1
  count += filters.categories.length
  if (filters.maxPrice !== null) count += 1
  if (filters.partySize !== null) count += 1
  if (filters.solo) count += 1
  if (filters.hasRoom) count += 1
  if (filters.reservation) count += 1
  return count
}

export function parseCompareIds(search: string): string[] {
  const params = new URLSearchParams(search)
  const raw = params.get('ids') ?? ''
  const ids = raw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)

  return Array.from(new Set(ids)).slice(0, MAX_COMPARE_COUNT)
}

export function serializeCompareUrl(ids: readonly string[], companyId?: string): string {
  const params = new URLSearchParams()
  if (ids.length > 0) {
    params.set('ids', ids.slice(0, MAX_COMPARE_COUNT).join(','))
  }
  if (companyId) {
    params.set('companyId', companyId)
  }
  const query = params.toString()
  return `/compare${query ? `?${query}` : ''}`
}
