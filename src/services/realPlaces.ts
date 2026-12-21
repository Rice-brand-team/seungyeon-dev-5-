/**
 * 실제 장소 · 식당 — 통로(src/services) 안에서만 쓴다.
 * 카카오를 먼저 쓰고, 키가 없거나 실패하면 오픈스트리트맵으로 찾는다.
 */
import type { Company, Id, RestaurantRecord } from '../types'
import type { LatLng } from '../utils/distance'
import { loadKakaoMaps } from '../utils/kakaoSdk'
import {
  getKakaoNearbyRestaurants,
  isKakaoId,
  searchKakaoPlaces,
} from './kakaoPlaces'
import {
  findOsmPlace,
  findOsmRestaurants,
  getOsmNearbyRestaurants,
  isOsmId,
  searchOsmPlaces,
} from './osmPlaces'
import { STORAGE_KEYS, readStorage, writeStorage } from './storage'

const SAVED_PLACE_LIMIT = 20
const SAVED_RESTAURANT_LIMIT = 1500

/** 실제 장소나 실제 식당의 ID인지 */
export function isRealPlaceId(id: Id): boolean {
  return isKakaoId(id) || isOsmId(id)
}

// ---------------------------------------------------------------------------
// 기억해 두기 — 카카오는 ID로 다시 찾는 기능이 없어서, 새로고침에 대비해 브라우저에 남긴다
// ---------------------------------------------------------------------------

function remember<T extends { id: Id }>(
  key: typeof STORAGE_KEYS.PLACES | typeof STORAGE_KEYS.RESTAURANTS,
  items: T[],
  limit: number,
): void {
  const ids = new Set(items.map((item) => item.id))
  const saved = readStorage<T[]>(key, []).filter((item) => !ids.has(item.id))
  writeStorage(key, [...items, ...saved].slice(0, limit))
}

// ---------------------------------------------------------------------------
// 장소
// ---------------------------------------------------------------------------

/** 최근 검색 결과 — 여기서 고른 장소는 다시 조회하지 않는다 */
const searchedPlaces = new Map<Id, Company>()

/** 전국에서 장소 이름으로 찾기 */
export async function searchRealPlaces(keyword: string): Promise<Company[]> {
  const maps = await loadKakaoMaps()
  const places = maps
    ? await searchKakaoPlaces(maps, keyword).catch(() =>
        searchOsmPlaces(keyword),
      )
    : await searchOsmPlaces(keyword)
  for (const place of places) searchedPlaces.set(place.id, place)
  return places
}

/** ID로 장소 찾기. 없으면 null. */
export async function findRealPlace(id: Id): Promise<Company | null> {
  const place =
    readStorage<Company[]>(STORAGE_KEYS.PLACES, []).find(
      (item) => item.id === id,
    ) ??
    searchedPlaces.get(id) ??
    (isOsmId(id) ? await findOsmPlace(id) : null)
  if (place) remember(STORAGE_KEYS.PLACES, [place], SAVED_PLACE_LIMIT)
  return place
}

// ---------------------------------------------------------------------------
// 식당
// ---------------------------------------------------------------------------

const nearbyCache = new Map<string, Promise<RestaurantRecord[]>>()

async function loadNearby(center: LatLng): Promise<RestaurantRecord[]> {
  const maps = await loadKakaoMaps()
  const records = maps
    ? await getKakaoNearbyRestaurants(maps, center).catch(() =>
        getOsmNearbyRestaurants(center),
      )
    : await getOsmNearbyRestaurants(center)
  remember(STORAGE_KEYS.RESTAURANTS, records, SAVED_RESTAURANT_LIMIT)
  return records
}

/** center 주변의 실제 식당. 같은 위치는 한 번만 조회한다. */
export function getNearbyRestaurants(
  center: LatLng,
): Promise<RestaurantRecord[]> {
  const key = `${center.lat},${center.lng}`
  const cached = nearbyCache.get(key)
  if (cached) return cached
  const request = loadNearby(center)
  nearbyCache.set(key, request)
  // 실패한 결과는 남기지 않아서 "다시 시도하기"가 동작한다
  request.catch(() => nearbyCache.delete(key))
  return request
}

/** ID로 실제 식당 여러 곳 찾기. 없는 것은 빠진다. */
export async function findRealRestaurants(
  ids: Id[],
): Promise<RestaurantRecord[]> {
  const realIds = ids.filter(isRealPlaceId)
  if (realIds.length === 0) return []
  const known = new Map(
    readStorage<RestaurantRecord[]>(STORAGE_KEYS.RESTAURANTS, []).map(
      (record) => [record.id, record],
    ),
  )
  const missing = realIds.filter((id) => isOsmId(id) && !known.has(id))
  if (missing.length > 0) {
    const found = await findOsmRestaurants(missing)
    for (const record of found) known.set(record.id, record)
    remember(STORAGE_KEYS.RESTAURANTS, found, SAVED_RESTAURANT_LIMIT)
  }
  return realIds.flatMap((id) => known.get(id) ?? [])
}
