import companiesMock from '../mocks/companies.json'
import menusMock from '../mocks/menus.json'
import restaurantsMock from '../mocks/restaurants.json'
import type {
  ApiListResponse,
  Company,
  FoodCategory,
  Menu,
  PolicyStatus,
  RestaurantCard,
  RestaurantDetail,
  RestaurantFilterParams,
} from '../types'
import { calculateDistanceM } from '../utils/distance'
import { filterRestaurants, sortRestaurants } from '../utils/filters'
import { calculateLunchScore } from '../utils/score'

interface RestaurantMockRecord {
  id: string
  name: string
  category: FoodCategory
  region: string
  lat: number | null
  lng: number | null
  maxTableCapacity: number | null
  soloFriendly: boolean | null
  hasRoom: boolean | null
  groupReservation: boolean | null
  kidsPolicy: PolicyStatus | null
  petPolicy: PolicyStatus | null
  smokingArea: boolean | null
  rating: {
    valueScore: number
    tasteScore: number
    convenienceScore: number
    groupScore: number
    reviewCount: number
  }
  isDemo: boolean
  updatedAt: string
}

const FAVORITES_STORAGE_KEY = 'bapjallal:demo-favorites'

const companies = companiesMock as Company[]
const menus = menusMock as Menu[]
const rawRestaurants = restaurantsMock as RestaurantMockRecord[]

const menusByRestaurantId = new Map<string, Menu[]>()
for (const menu of menus) {
  const existing = menusByRestaurantId.get(menu.restaurantId) ?? []
  existing.push(menu)
  menusByRestaurantId.set(menu.restaurantId, existing)
}

function resolveCompany(companyId?: string): Company {
  if (companyId) {
    const found = companies.find((company) => company.id === companyId)
    if (found) return found
  }
  return companies[0]
}

function toRestaurantCard(
  record: RestaurantMockRecord,
  company: Company,
): RestaurantCard {
  const restaurantMenus = menusByRestaurantId.get(record.id) ?? []
  const representativeMenu =
    restaurantMenus.find((menu) => menu.isRepresentative) ?? restaurantMenus[0]

  const distanceM =
    record.lat !== null && record.lng !== null
      ? calculateDistanceM(company.lat, company.lng, record.lat, record.lng)
      : null

  return {
    id: record.id,
    name: record.name,
    category: record.category,
    region: record.region,
    distanceM,
    priceKRW: representativeMenu ? representativeMenu.priceKRW : null,
    maxTableCapacity: record.maxTableCapacity,
    soloFriendly: record.soloFriendly,
    hasRoom: record.hasRoom,
    groupReservation: record.groupReservation,
    score: calculateLunchScore(record.rating),
    reviewCount: record.rating.reviewCount,
    isDemo: record.isDemo,
    representativeMenuName: representativeMenu?.name ?? null,
  }
}

function readFavoriteIds(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return Array.from(
      new Set(parsed.filter((item): item is string => typeof item === 'string')),
    )
  } catch {
    return []
  }
}

function writeFavoriteIds(ids: readonly string[]): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Ignore storage quota or private mode restrictions in demo environment.
  }
}

export const restaurantService = {
  async getCompanies(): Promise<Company[]> {
    return Promise.resolve([...companies])
  },

  async getCompanyById(companyId?: string): Promise<Company> {
    return Promise.resolve(resolveCompany(companyId))
  },

  async getAll(
    filters: RestaurantFilterParams,
  ): Promise<ApiListResponse<RestaurantCard>> {
    const company = resolveCompany(filters.companyId)
    const cards = rawRestaurants.map((record) => toRestaurantCard(record, company))
    const filtered = filterRestaurants(cards, filters)
    const sorted = sortRestaurants(filtered, filters.sort)

    const start = (filters.page - 1) * filters.limit
    const paged = sorted.slice(start, start + filters.limit)

    return Promise.resolve({
      data: paged,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total: sorted.length,
      },
    })
  },

  async getByIds(ids: readonly string[], companyId?: string): Promise<RestaurantCard[]> {
    const company = resolveCompany(companyId)
    const recordMap = new Map(rawRestaurants.map((item) => [item.id, item]))
    const result: RestaurantCard[] = []

    for (const id of ids) {
      const record = recordMap.get(id)
      if (record) {
        result.push(toRestaurantCard(record, company))
      }
    }

    return Promise.resolve(result)
  },

  async getById(id: string, companyId?: string): Promise<RestaurantDetail | null> {
    const record = rawRestaurants.find((item) => item.id === id)
    if (!record) return Promise.resolve(null)

    const company = resolveCompany(companyId)
    const card = toRestaurantCard(record, company)
    const restaurantMenus = menusByRestaurantId.get(record.id) ?? []

    return Promise.resolve({
      ...card,
      menus: restaurantMenus,
      amenities: {
        kidsPolicy: record.kidsPolicy,
        petPolicy: record.petPolicy,
        smokingArea: record.smokingArea,
      },
      updatedAt: record.updatedAt,
    })
  },

  getFavoriteIds(): string[] {
    return readFavoriteIds()
  },

  async toggleFavorite(
    restaurantId: string,
  ): Promise<{ isFavorite: boolean; favoriteIds: string[] }> {
    const current = readFavoriteIds()
    const exists = current.includes(restaurantId)
    const next = exists
      ? current.filter((id) => id !== restaurantId)
      : [...current, restaurantId]

    writeFavoriteIds(next)
    return Promise.resolve({ isFavorite: !exists, favoriteIds: next })
  },
}
