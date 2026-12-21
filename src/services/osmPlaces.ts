/**
 * 실제 장소 · 식당 불러오기 (오픈스트리트맵) — 통로(src/services) 안에서만 쓴다.
 *
 * 키가 필요 없는 공개 서비스를 쓴다.
 *   Photon    → 장소 이름 검색, 주변 식당 찾기
 *   Nominatim → ID로 장소 한 곳 다시 찾기 (링크로 바로 들어왔을 때)
 *
 * 이름과 위치만 알 수 있다. 가격 · 음식 종류 · 인원 · 혼밥 · 점수는 없으므로 지어내지 않고 null로 둔다.
 * 공개 서버라 짧은 시간에 많이 부르면 막힐 수 있다. 같은 위치는 한 번만 조회한다.
 */
import type { Company, Id, RestaurantRecord } from '../types'
import { SEARCH_RADIUS_M, type LatLng } from '../utils/distance'

const PHOTON_URL = 'https://photon.komoot.io'
const NOMINATIM_LOOKUP_URL = 'https://nominatim.openstreetmap.org/lookup'
const TIMEOUT_MS = 10_000
const KOREA_BBOX = '124.5,33,131.9,38.7'
const PLACE_LIMIT = 10
/** Photon이 한 번에 주는 최대 개수 */
const NEARBY_LIMIT = 50
/** Nominatim이 한 번에 받는 최대 ID 개수 */
const LOOKUP_LIMIT = 50
/** 식당이 많은 곳에서 더 찾아볼 지점: 회사에서 600m 떨어진 여섯 방향 */
const EXTRA_POINT_DISTANCE_M = 600
const EXTRA_POINT_COUNT = 6
const METERS_PER_DEGREE = 111_195

// ---------------------------------------------------------------------------
// ID — 오픈스트리트맵 번호를 UUID 모양에 담는다. 같은 식당은 언제나 같은 ID가 된다.
// ---------------------------------------------------------------------------

const ID_PREFIX = '05300000-0000-4000-800'
const OSM_TYPES = ['N', 'W', 'R'] as const
type OsmType = (typeof OSM_TYPES)[number]

function toId(type: OsmType, osmId: number): Id {
  return `${ID_PREFIX}${OSM_TYPES.indexOf(type)}-${osmId.toString(16).padStart(12, '0')}`
}

/** 우리 ID → 오픈스트리트맵 번호(N123). 실제 장소의 ID가 아니면 null. */
function toOsmRef(id: Id): string | null {
  const match = /^05300000-0000-4000-800([012])-([0-9a-f]{12})$/.exec(id)
  return match
    ? `${OSM_TYPES[Number(match[1])]}${Number.parseInt(match[2], 16)}`
    : null
}

/** 실제 장소(오픈스트리트맵)의 ID인지 */
export function isOsmId(id: Id): boolean {
  return toOsmRef(id) !== null
}

// ---------------------------------------------------------------------------
// 응답 모양
// ---------------------------------------------------------------------------

interface PhotonFeature {
  properties: {
    osm_type: OsmType
    osm_id: number
    osm_key?: string
    osm_value?: string
    name?: string
    city?: string
    district?: string
    street?: string
    countrycode?: string
  }
  geometry: { coordinates: [lng: number, lat: number] }
}

interface NominatimPlace {
  osm_type: 'node' | 'way' | 'relation'
  osm_id: number
  lat: string
  lon: string
  name?: string
  type?: string
  address?: Partial<
    Record<'city' | 'province' | 'borough' | 'suburb', string>
  >
}

interface Place extends LatLng {
  id: Id
  name: string
  region: string
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`place service ${response.status}`)
  return (await response.json()) as T
}

function joinRegion(...parts: (string | undefined)[]): string {
  return [...new Set(parts.filter(Boolean))].join(' ')
}

/** 역 이름은 "판교"처럼 와서, "판교역"으로 고친다 */
function toPlaceName(name: string, type: string | undefined): string {
  return type === 'station' && !name.endsWith('역') ? `${name}역` : name
}

function fromPhoton({ properties, geometry }: PhotonFeature): Place | null {
  if (!properties.name || properties.countrycode !== 'KR') return null
  const [lng, lat] = geometry.coordinates
  return {
    id: toId(properties.osm_type, properties.osm_id),
    name: toPlaceName(properties.name, properties.osm_value),
    region: joinRegion(properties.city, properties.district, properties.street),
    lat,
    lng,
  }
}

function fromNominatim(place: NominatimPlace): Place | null {
  if (!place.name) return null
  const type = { node: 'N', way: 'W', relation: 'R' } as const
  const { city, province, borough, suburb } = place.address ?? {}
  return {
    id: toId(type[place.osm_type], place.osm_id),
    name: toPlaceName(place.name, place.type),
    region: joinRegion(province, city, borough, suburb),
    lat: Number(place.lat),
    lng: Number(place.lon),
  }
}

function toCompany(place: Place): Company {
  return { ...place, isDemo: false }
}

/** 이름 · 위치 말고는 알 수 없으므로 모두 null(미확인) */
function toRestaurant(place: Place): RestaurantRecord {
  return {
    ...place,
    category: null,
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

// ---------------------------------------------------------------------------
// 불러오기
// ---------------------------------------------------------------------------

/** 전국에서 장소 이름으로 찾기 (회사 · 역 · 건물 · 동네) */
export async function searchPlaces(keyword: string): Promise<Company[]> {
  const params = new URLSearchParams({
    q: keyword,
    limit: String(PLACE_LIMIT),
    bbox: KOREA_BBOX,
  })
  const { features } = await fetchJson<{ features: PhotonFeature[] }>(
    `${PHOTON_URL}/api?${params}`,
  )
  // 같은 역이 승강장마다 따로 나와서, 이름과 도시가 같으면 하나만 남긴다
  const unique = new Map<string, Company>()
  for (const feature of features) {
    const place = fromPhoton(feature)
    if (!place) continue
    const key = `${place.name}|${feature.properties.city ?? ''}`
    if (!unique.has(key)) unique.set(key, toCompany(place))
  }
  return [...unique.values()]
}

async function fetchNearby(point: LatLng): Promise<PhotonFeature[]> {
  const params = new URLSearchParams({
    lat: point.lat.toFixed(6),
    lon: point.lng.toFixed(6),
    radius: String(SEARCH_RADIUS_M / 1000),
    limit: String(NEARBY_LIMIT),
  })
  params.append('osm_tag', 'amenity:restaurant')
  params.append('osm_tag', 'amenity:fast_food')
  const { features } = await fetchJson<{ features: PhotonFeature[] }>(
    `${PHOTON_URL}/reverse?${params}`,
  )
  return features
}

function getExtraPoints(center: LatLng): LatLng[] {
  return Array.from({ length: EXTRA_POINT_COUNT }, (_, index) => {
    const angle = (index / EXTRA_POINT_COUNT) * 2 * Math.PI
    const lngScale = Math.cos((center.lat * Math.PI) / 180)
    return {
      lat:
        center.lat +
        (Math.cos(angle) * EXTRA_POINT_DISTANCE_M) / METERS_PER_DEGREE,
      lng:
        center.lng +
        (Math.sin(angle) * EXTRA_POINT_DISTANCE_M) /
          (METERS_PER_DEGREE * lngScale),
    }
  })
}

async function loadNearbyRestaurants(
  center: LatLng,
): Promise<RestaurantRecord[]> {
  const features = await fetchNearby(center)
  if (features.length >= NEARBY_LIMIT) {
    // 가까운 50곳에서 잘렸다. 주변 지점에서 더 찾는다.
    // 한꺼번에 보내면 공개 서버가 막으므로 차례로 보내고, 일부가 실패해도 찾은 것은 보여 준다.
    for (const point of getExtraPoints(center)) {
      try {
        features.push(...(await fetchNearby(point)))
      } catch {
        // 이 지점은 건너뛴다
      }
    }
  }
  const unique = new Map<Id, RestaurantRecord>()
  for (const feature of features) {
    const place = fromPhoton(feature)
    if (place) unique.set(place.id, toRestaurant(place))
  }
  return [...unique.values()]
}

const nearbyCache = new Map<string, Promise<RestaurantRecord[]>>()
/** 이미 불러온 식당. 상세 · 찜에서 다시 조회하지 않게 한다. */
const knownRestaurants = new Map<Id, RestaurantRecord>()

/**
 * center 주변의 실제 식당. 1km 밖이 조금 섞일 수 있어 부르는 쪽에서 거리로 한 번 더 거른다.
 * 식당이 아주 많은 곳에서는 일부가 빠질 수 있다.
 */
export function getNearbyRestaurants(
  center: LatLng,
): Promise<RestaurantRecord[]> {
  const key = `${center.lat},${center.lng}`
  const cached = nearbyCache.get(key)
  if (cached) return cached

  const request = loadNearbyRestaurants(center).then((records) => {
    for (const record of records) knownRestaurants.set(record.id, record)
    return records
  })
  nearbyCache.set(key, request)
  // 실패한 결과는 남기지 않아서 "다시 시도하기"가 동작한다
  request.catch(() => nearbyCache.delete(key))
  return request
}

async function lookupPlaces(ids: Id[]): Promise<Place[]> {
  const refs = ids.map(toOsmRef).filter((ref) => ref !== null)
  const places: Place[] = []
  for (let start = 0; start < refs.length; start += LOOKUP_LIMIT) {
    const params = new URLSearchParams({
      osm_ids: refs.slice(start, start + LOOKUP_LIMIT).join(','),
      format: 'jsonv2',
      addressdetails: '1',
      'accept-language': 'ko',
    })
    const found = await fetchJson<NominatimPlace[]>(
      `${NOMINATIM_LOOKUP_URL}?${params}`,
    )
    places.push(...found.map(fromNominatim).filter((place) => place !== null))
  }
  return places
}

/** ID로 실제 장소 찾기. 없으면 null. */
export async function findOsmPlace(id: Id): Promise<Company | null> {
  const [place] = await lookupPlaces([id])
  return place ? toCompany(place) : null
}

/** ID로 실제 식당 여러 곳 찾기. 없는 것은 빠진다. */
export async function findOsmRestaurants(
  ids: Id[],
): Promise<RestaurantRecord[]> {
  const missing = ids.filter((id) => isOsmId(id) && !knownRestaurants.has(id))
  if (missing.length > 0) {
    for (const place of await lookupPlaces(missing)) {
      knownRestaurants.set(place.id, toRestaurant(place))
    }
  }
  return ids.flatMap((id) => knownRestaurants.get(id) ?? [])
}
