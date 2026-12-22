/**
 * 식당 데이터 통로 — 화면은 식당 정보를 여기로만 가져온다.
 *
 * 계약서 v2 6번의 아래 API와 같은 입력 · 출력을 낸다.
 *   GET /restaurants            → getAll(query)
 *   GET /restaurants/:id        → getById(id, companyId?)
 *   GET /restaurants/:id/menus  → getMenus(id)
 *   (비교 화면용)               → getByIds(ids, companyId?)
 *   GET /ratings/methodology    → getRatingMethodology()
 *
 * 시연용 회사를 고르면 예시 식당, 실제 장소를 고르면 그 주변의 실제 식당이 나온다.
 * 나중에 서버가 생기면 이 파일 안쪽만 바꾸면 된다.
 */
import {
  CATEGORIES,
  SORT_OPTIONS,
  type ApiResponse,
  type Company,
  type Id,
  type Menu,
  type PagedResponse,
  type RatingMethodology,
  type RestaurantCard,
  type RestaurantDetail,
  type RestaurantQuery,
  type RestaurantRecord,
} from '../types'
import { getDistanceM, isWithinRadius } from '../utils/distance'
import { filterRestaurants, sortRestaurants } from '../utils/filters'
import { RATING_METHODOLOGY, getLunchScore } from '../utils/score'
import { invalidQuery, notFound } from './apiError'
import { findCompany } from './companyService'
import { menus, paginate, ratings, restaurants } from './mockDb'
import { findRealRestaurants, getNearbyRestaurants } from './realPlaces'
import { getAllReviewRecords, toReview } from './reviewStore'

const REVIEWS_PREVIEW_COUNT = 3

async function findRestaurants(ids: Id[]): Promise<RestaurantRecord[]> {
  const found = new Map(
    [...restaurants, ...(await findRealRestaurants(ids))].map((record) => [
      record.id,
      record,
    ]),
  )
  return ids.flatMap((id) => found.get(id) ?? [])
}

async function findRestaurant(restaurantId: Id): Promise<RestaurantRecord> {
  const [restaurant] = await findRestaurants([restaurantId])
  if (!restaurant) throw notFound('식당')
  return restaurant
}

function getMenusOf(restaurantId: Id): Menu[] {
  return menus.filter((menu) => menu.restaurantId === restaurantId)
}

/** 원본 식당을 카드 모양으로 바꾼다. 거리 · 대표 가격 · 점수를 여기서 계산한다. */
function toCard(record: RestaurantRecord, company: Company | null): RestaurantCard {
  const representativeMenu = getMenusOf(record.id).find(
    (menu) => menu.isRepresentative,
  )
  const rating = ratings.find((item) => item.restaurantId === record.id)
  return {
    id: record.id,
    name: record.name,
    category: record.category,
    region: record.region,
    lat: record.lat,
    lng: record.lng,
    distanceM: company ? getDistanceM(company, record) : null,
    priceKRW: representativeMenu?.priceKRW ?? null,
    representativeMenuName: representativeMenu?.name ?? null,
    maxTableCapacity: record.maxTableCapacity,
    soloFriendly: record.soloFriendly,
    hasRoom: record.hasRoom,
    groupReservation: record.groupReservation,
    score: getLunchScore(rating),
    reviewCount: rating?.reviewCount ?? 0,
    placeUrl: record.placeUrl ?? null,
    isDemo: record.isDemo,
  }
}

function validateQuery(query: RestaurantQuery): void {
  const { partySize, maxPrice, categories, sort } = query
  if (
    partySize !== undefined &&
    (!Number.isInteger(partySize) || partySize < 1 || partySize > 20)
  ) {
    throw invalidQuery('partySize must be 1..20')
  }
  if (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw invalidQuery('maxPrice must be 0 or more')
  }
  if (categories?.some((category) => !CATEGORIES.includes(category))) {
    throw invalidQuery('unknown category')
  }
  if (sort !== undefined && !SORT_OPTIONS.includes(sort)) {
    throw invalidQuery('unknown sort')
  }
}

/** 선택한 회사에서 1km 안에 있는 식당 전부 (걸러 보기 전) */
async function getCardsNearCompany(companyId: Id): Promise<RestaurantCard[]> {
  const company = await findCompany(companyId)
  const records = company.isDemo
    ? restaurants
    : await getNearbyRestaurants(company)
  return records
    .map((record) => toCard(record, company))
    .filter((card) => isWithinRadius(card.distanceM))
}

export const restaurantService = {
  /**
   * 식당 목록. 선택한 회사에서 1km 안의 식당만, 조건으로 거르고 정렬해서 돌려준다.
   * 목록(/restaurants)과 지도(/map)가 같은 함수를 쓴다. 지도는 limit을 100으로 주면 된다.
   */
  async getAll(query: RestaurantQuery): Promise<PagedResponse<RestaurantCard>> {
    validateQuery(query)
    const nearby = await getCardsNearCompany(query.companyId)
    const filtered = filterRestaurants(nearby, query)
    const sorted = sortRestaurants(filtered, query.sort)
    return paginate(sorted, query.page, query.limit)
  },

  /**
   * 식당 상세. 없는 ID면 404 오류.
   * companyId를 주면 그 회사에서의 거리를 계산하고, 안 주면 distanceM이 null이다.
   */
  async getById(
    restaurantId: Id,
    companyId?: Id,
  ): Promise<ApiResponse<RestaurantDetail>> {
    const record = await findRestaurant(restaurantId)
    const company = companyId ? await findCompany(companyId) : null
    const reviewsPreview = getAllReviewRecords()
      .filter((review) => review.restaurantId === restaurantId)
      .slice(0, REVIEWS_PREVIEW_COUNT)
      .map(toReview)
    return {
      data: {
        ...toCard(record, company),
        menus: getMenusOf(restaurantId),
        amenities: {
          kidsPolicy: record.kidsPolicy,
          petPolicy: record.petPolicy,
          smokingArea: record.smokingArea,
        },
        reviewsPreview,
        updatedAt: record.updatedAt,
      },
    }
  },

  /** 식당 여러 곳을 받은 순서대로. 비교 화면에서 쓴다. 없는 ID는 건너뛴다. */
  async getByIds(
    restaurantIds: Id[],
    companyId?: Id,
  ): Promise<ApiResponse<RestaurantCard[]>> {
    return { data: await getRestaurantCardsByIds(restaurantIds, companyId) }
  },

  /** 식당의 메뉴 전체 */
  async getMenus(restaurantId: Id): Promise<ApiResponse<Menu[]>> {
    await findRestaurant(restaurantId)
    return { data: getMenusOf(restaurantId) }
  },

  /** 점수 계산 기준 (가중치, 최소 평가 수) */
  async getRatingMethodology(): Promise<ApiResponse<RatingMethodology>> {
    return { data: RATING_METHODOLOGY }
  },
}

/**
 * (통로 내부용) 식당 여러 곳을 카드 모양으로. 찜 목록에서 쓴다.
 * 1km 밖이어도 돌려준다. 없는 ID는 건너뛴다.
 */
export async function getRestaurantCardsByIds(
  restaurantIds: Id[],
  companyId?: Id,
): Promise<RestaurantCard[]> {
  const company = companyId ? await findCompany(companyId) : null
  const records = await findRestaurants(restaurantIds)
  return records.map((record) => toCard(record, company))
}

/** (통로 내부용) 식당이 있는지 확인. 없으면 404 오류. */
export async function assertRestaurantExists(restaurantId: Id): Promise<void> {
  await findRestaurant(restaurantId)
}
