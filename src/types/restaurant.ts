export type FoodCategory =
  | 'korean'
  | 'chinese'
  | 'japanese'
  | 'western'
  | 'snack'
  | 'other'

export type PolicyStatus = 'allowed' | 'restricted' | 'unknown'

export type SortOption = 'distanceAsc' | 'priceAsc' | 'scoreDesc'

export interface Company {
  id: string
  name: string
  region: string
  lat: number
  lng: number
}

export interface RatingSummary {
  restaurantId: string
  valueScore: number
  tasteScore: number
  convenienceScore: number
  groupScore: number
  reviewCount: number
}

export interface RestaurantCard {
  id: string
  name: string
  category: FoodCategory
  region: string
  distanceM: number | null
  priceKRW: number | null
  maxTableCapacity: number | null
  soloFriendly: boolean | null
  hasRoom: boolean | null
  groupReservation: boolean | null
  score: number | null
  reviewCount: number
  isDemo: boolean
  representativeMenuName?: string | null
}

export interface Menu {
  id: string
  restaurantId: string
  name: string
  priceKRW: number | null
  isRepresentative: boolean
}

export interface RestaurantAmenities {
  kidsPolicy: PolicyStatus | null
  petPolicy: PolicyStatus | null
  smokingArea: boolean | null
}

export interface RestaurantDetail extends RestaurantCard {
  menus: Menu[]
  amenities: RestaurantAmenities
  updatedAt: string
}

export interface RestaurantFilterParams {
  companyId?: string
  q: string
  categories: FoodCategory[]
  maxPrice: number | null
  partySize: number | null
  solo: boolean
  hasRoom: boolean
  reservation: boolean
  sort: SortOption
  page: number
  limit: number
}

export interface ApiListMeta {
  page: number
  limit: number
  total: number
}

export interface ApiListResponse<T> {
  data: T[]
  meta: ApiListMeta
}
