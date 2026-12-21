/**
 * 예시 데이터(src/mocks/*.json)를 읽어 오는 곳 — 통로 안에서만 쓴다.
 * 화면 코드는 이 파일도, src/mocks도 직접 불러오지 않는다.
 */
import companiesJson from '../mocks/companies.json'
import menusJson from '../mocks/menus.json'
import ratingsJson from '../mocks/ratings.json'
import restaurantsJson from '../mocks/restaurants.json'
import reviewsJson from '../mocks/reviews.json'
import usersJson from '../mocks/users.json'
import type {
  Company,
  Menu,
  RatingSummary,
  RestaurantRecord,
  ReviewRecord,
  User,
} from '../types'

export const companies = companiesJson as Company[]
export const restaurants = restaurantsJson as RestaurantRecord[]
export const menus = menusJson as Menu[]
export const ratings = ratingsJson as RatingSummary[]
export const seedReviews = reviewsJson as ReviewRecord[]
export const users = usersJson as User[]

/** UUID 만들기 */
export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () =>
    Math.floor(Math.random() * 16).toString(16),
  )
}

/** 목록을 페이지로 자른다. 기본 1쪽 · 20개, 최대 100개. */
export function paginate<T>(
  items: T[],
  page: number = 1,
  limit: number = 20,
): { data: T[]; meta: { page: number; limit: number; total: number } } {
  const safePage = Number.isInteger(page) && page >= 1 ? page : 1
  const safeLimit =
    Number.isInteger(limit) && limit >= 1 ? Math.min(limit, 100) : 20
  const start = (safePage - 1) * safeLimit
  return {
    data: items.slice(start, start + safeLimit),
    meta: { page: safePage, limit: safeLimit, total: items.length },
  }
}
