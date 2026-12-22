/**
 * 카카오맵 SDK 불러오기 — 지도(src/features/map)와 장소 검색(src/services)이 같이 쓴다.
 *
 * npm 라이브러리가 아니라 <script>로 불러오므로, 이 프로젝트가 쓰는 부분만 타입으로 적는다.
 * 키는 .env 의 VITE_KAKAO_MAP_KEY 에서 읽는다 (코드에 직접 적지 않는다).
 */

/** 좌표 · 영역은 SDK에 그대로 넘기기만 하므로 속을 들여다보지 않는다 */
export type KakaoLatLng = object
export type KakaoLatLngBounds = object

export interface KakaoMapInstance {
  setBounds(bounds: KakaoLatLngBounds): void
  addControl(control: object, position: number): void
  /** 지도를 담은 상자의 크기가 바뀐 뒤 다시 그린다 */
  relayout(): void
}

export interface KakaoOverlay {
  setMap(map: KakaoMapInstance | null): void
}

export interface KakaoCircle extends KakaoOverlay {
  getBounds(): KakaoLatLngBounds
}

export interface KakaoCustomOverlay extends KakaoOverlay {
  setZIndex(zIndex: number): void
}

/** 장소 검색 결과 한 곳. 가격 · 평점은 주지 않는다. */
export interface KakaoPlace {
  id: string
  place_name: string
  /** 예: "음식점 > 한식 > 육류,고기" */
  category_name: string
  address_name: string
  road_address_name: string
  /** 카카오맵 상세 페이지 */
  place_url: string
  /** 경도 */
  x: string
  /** 위도 */
  y: string
}

export type KakaoSearchStatus = 'OK' | 'ZERO_RESULT' | 'ERROR'

export type KakaoSearchCallback = (
  places: KakaoPlace[],
  status: KakaoSearchStatus,
  pagination: { hasNextPage: boolean },
) => void

export interface KakaoSearchOptions {
  x?: number
  y?: number
  radius?: number
  /** "왼쪽 경도,아래 위도,오른쪽 경도,위 위도" */
  rect?: string
  page?: number
  size?: number
  sort?: 'distance' | 'accuracy'
}

export interface KakaoPlaces {
  keywordSearch(
    keyword: string,
    callback: KakaoSearchCallback,
    options?: KakaoSearchOptions,
  ): void
  categorySearch(
    code: string,
    callback: KakaoSearchCallback,
    options?: KakaoSearchOptions,
  ): void
}

export interface KakaoMaps {
  /** SDK 준비가 끝나면 callback을 부른다 (autoload=false로 불러왔을 때) */
  load(callback: () => void): void
  LatLng: new (lat: number, lng: number) => KakaoLatLng
  Map: new (
    container: HTMLElement,
    options: { center: KakaoLatLng; level: number; scrollwheel?: boolean },
  ) => KakaoMapInstance
  Circle: new (options: {
    center: KakaoLatLng
    /** 미터 */
    radius: number
    strokeWeight: number
    strokeColor: string
    strokeOpacity: number
    fillColor: string
    fillOpacity: number
  }) => KakaoCircle
  CustomOverlay: new (options: {
    position: KakaoLatLng
    content: HTMLElement
    zIndex?: number
    clickable?: boolean
  }) => KakaoCustomOverlay
  ZoomControl: new () => object
  ControlPosition: { RIGHT: number }
  services: { Places: new () => KakaoPlaces }
}

declare global {
  interface Window {
    kakao?: { maps: KakaoMaps }
  }
}

const SDK_URL = 'https://dapi.kakao.com/v2/maps/sdk.js'
const LOAD_TIMEOUT_MS = 8000

function loadScript(appKey: string): Promise<KakaoMaps | null> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), LOAD_TIMEOUT_MS)
    function finish(maps: KakaoMaps | null) {
      window.clearTimeout(timer)
      resolve(maps)
    }
    const script = document.createElement('script')
    script.src = `${SDK_URL}?appkey=${encodeURIComponent(appKey)}&libraries=services&autoload=false`
    script.async = true
    script.onload = () => {
      const maps = window.kakao?.maps
      if (maps) maps.load(() => finish(maps))
      else finish(null)
    }
    // 키가 틀렸거나, 사이트 주소가 등록되지 않았거나, 인터넷이 끊긴 경우
    script.onerror = () => finish(null)
    document.head.appendChild(script)
  })
}

let sdkPromise: Promise<KakaoMaps | null> | null = null

/** 카카오맵 SDK. 키가 없거나 불러오지 못하면 null. 한 번만 불러온다. */
export function loadKakaoMaps(): Promise<KakaoMaps | null> {
  if (!sdkPromise) {
    const appKey = import.meta.env.VITE_KAKAO_MAP_KEY?.trim()
    sdkPromise = appKey ? loadScript(appKey) : Promise.resolve(null)
  }
  return sdkPromise
}
