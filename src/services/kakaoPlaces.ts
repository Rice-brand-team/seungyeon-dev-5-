/**
 * 실제 장소 · 식당 불러오기 (카카오) — 통로(src/services) 안에서만 쓴다.
 *
 * 이름 · 위치 · 음식 종류 · 카카오맵 링크를 준다. 가격 · 인원 · 혼밥 · 점수는 주지 않으므로 null로 둔다.
 * 한 번 검색에 최대 45곳만 주기 때문에, 식당이 많은 곳은 구역을 나눠 찾는다.
 */
import type { Category, Company, Id, RestaurantRecord } from '../types'
import { SEARCH_RADIUS_M, type LatLng } from '../utils/distance'
import type {
  KakaoMaps,
  KakaoPlace,
  KakaoPlaces,
  KakaoSearchCallback,
  KakaoSearchOptions,
} from '../utils/kakaoSdk'

const RESTAURANT_CODE = 'FD6'
const PAGE_SIZE = 15
const MAX_PAGES = 3
const MAX_RESULTS = PAGE_SIZE * MAX_PAGES
/** 45곳에서 잘리면 1km 원을 덮는 사각형을 가로 · 세로 3칸으로 나눈다 */
const GRID_SIZE = 3
const METERS_PER_DEGREE = 111_195

const ID_PREFIX = '0ca00000-0000-4000-8000-'

/** 카카오 장소 번호를 UUID 모양에 담는다. 같은 식당은 언제나 같은 ID가 된다. */
function toId(kakaoId: string): Id {
  return ID_PREFIX + Number(kakaoId).toString(16).padStart(12, '0')
}

export function isKakaoId(id: Id): boolean {
  return id.startsWith(ID_PREFIX)
}

const CATEGORY_BY_NAME: Record<string, Category> = {
  한식: 'korean',
  중식: 'chinese',
  일식: 'japanese',
  양식: 'western',
  분식: 'snack',
}

/** "음식점 > 한식 > 육류,고기" → korean. 다섯 종류가 아니면(치킨 · 아시아음식 등) other. */
function toCategory(categoryName: string): Category | null {
  const group = categoryName.split('>')[1]?.trim()
  return group ? (CATEGORY_BY_NAME[group] ?? 'other') : null
}

function toPlace(place: KakaoPlace) {
  return {
    id: toId(place.id),
    name: place.place_name,
    region: place.road_address_name || place.address_name,
    lat: Number(place.y),
    lng: Number(place.x),
  }
}

function toRestaurant(place: KakaoPlace): RestaurantRecord {
  return {
    ...toPlace(place),
    category: toCategory(place.category_name),
    placeUrl: place.place_url.replace(/^http:/, 'https:'),
    maxTableCapacity: null,
    soloFriendly: null,
    hasRoom: null,
    groupReservation: null,
    kidsPolicy: null,
    petPolicy: null,
    smokingArea: null,
    isDemo: false,
    updatedAt: new Date().toISOString(),
  }
}

/** 콜백으로 주는 검색을 Promise로 바꾼다 */
function runSearch(
  search: (callback: KakaoSearchCallback) => void,
): Promise<{ places: KakaoPlace[]; hasNextPage: boolean }> {
  return new Promise((resolve, reject) => {
    search((places, status, pagination) => {
      if (status === 'ERROR') reject(new Error('kakao place search failed'))
      else if (status === 'ZERO_RESULT') {
        resolve({ places: [], hasNextPage: false })
      } else resolve({ places, hasNextPage: pagination.hasNextPage })
    })
  })
}

/** 전국에서 장소 이름이나 주소로 찾기 */
export async function searchKakaoPlaces(
  maps: KakaoMaps,
  keyword: string,
): Promise<Company[]> {
  const service = new maps.services.Places()
  const { places } = await runSearch((callback) =>
    service.keywordSearch(keyword, callback, { size: PAGE_SIZE }),
  )
  return places.map((place) => ({ ...toPlace(place), isDemo: false }))
}

async function searchRestaurants(
  service: KakaoPlaces,
  area: KakaoSearchOptions,
): Promise<KakaoPlace[]> {
  const found: KakaoPlace[] = []
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const { places, hasNextPage } = await runSearch((callback) =>
      service.categorySearch(RESTAURANT_CODE, callback, {
        ...area,
        page,
        size: PAGE_SIZE,
      }),
    )
    found.push(...places)
    if (!hasNextPage) break
  }
  return found
}

/** 1km 원을 덮는 사각형을 바둑판으로 나눈다 */
function getGridRects(center: LatLng): string[] {
  const cellM = (SEARCH_RADIUS_M * 2) / GRID_SIZE
  const latStep = cellM / METERS_PER_DEGREE
  const lngStep = latStep / Math.cos((center.lat * Math.PI) / 180)
  const bottom = center.lat - (latStep * GRID_SIZE) / 2
  const left = center.lng - (lngStep * GRID_SIZE) / 2
  return Array.from({ length: GRID_SIZE ** 2 }, (_, index) => {
    const column = index % GRID_SIZE
    const row = Math.floor(index / GRID_SIZE)
    return [
      left + lngStep * column,
      bottom + latStep * row,
      left + lngStep * (column + 1),
      bottom + latStep * (row + 1),
    ]
      .map((value) => value.toFixed(6))
      .join(',')
  })
}

/**
 * center 주변의 실제 식당. 1km 밖이 조금 섞일 수 있어 부르는 쪽에서 거리로 한 번 더 거른다.
 * 식당이 아주 많은 곳에서는 일부가 빠질 수 있다.
 */
export async function getKakaoNearbyRestaurants(
  maps: KakaoMaps,
  center: LatLng,
): Promise<RestaurantRecord[]> {
  const service = new maps.services.Places()
  const places = await searchRestaurants(service, {
    x: center.lng,
    y: center.lat,
    radius: SEARCH_RADIUS_M,
    sort: 'distance',
  })
  if (places.length >= MAX_RESULTS) {
    const cells = await Promise.allSettled(
      getGridRects(center).map((rect) => searchRestaurants(service, { rect })),
    )
    for (const cell of cells) {
      if (cell.status === 'fulfilled') places.push(...cell.value)
    }
  }
  const unique = new Map(places.map((place) => [place.id, place]))
  return [...unique.values()].map(toRestaurant)
}
