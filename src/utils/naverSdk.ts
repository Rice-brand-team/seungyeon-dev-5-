/**
 * 네이버 지도 SDK 불러오기 — 지도 화면(src/features/map)이 쓴다.
 *
 * npm 라이브러리가 아니라 <script>로 불러오므로, 이 프로젝트가 쓰는 부분만 타입으로 적는다.
 * 키는 .env 의 VITE_NAVER_MAP_KEY_ID 에서 읽는다 (코드에 직접 적지 않는다).
 */

/** 좌표 · 영역은 SDK에 그대로 넘기기만 하므로 속을 들여다보지 않는다 */
export type NaverLatLng = object
export type NaverBounds = object

export interface NaverMapInstance {
  fitBounds(bounds: NaverBounds): void
  /** 지도를 담은 상자의 크기가 바뀐 뒤 다시 맞춘다 */
  autoResize(): void
  destroy(): void
}

export interface NaverCircle {
  getBounds(): NaverBounds
}

export interface NaverMarker {
  setZIndex(zIndex: number): void
}

export interface NaverMaps {
  LatLng: new (lat: number, lng: number) => NaverLatLng
  Point: new (x: number, y: number) => object
  Map: new (
    container: HTMLElement,
    options: {
      center: NaverLatLng
      zoom: number
      scrollWheel?: boolean
      zoomControl?: boolean
      zoomControlOptions?: { position: number }
    },
  ) => NaverMapInstance
  Circle: new (options: {
    map: NaverMapInstance
    center: NaverLatLng
    /** 미터 */
    radius: number
    strokeWeight: number
    strokeColor: string
    strokeOpacity: number
    fillColor: string
    fillOpacity: number
    clickable: boolean
  }) => NaverCircle
  Marker: new (options: {
    map: NaverMapInstance
    position: NaverLatLng
    icon: { content: HTMLElement; anchor: object }
    zIndex: number
  }) => NaverMarker
  Position: { TOP_RIGHT: number }
}

declare global {
  interface Window {
    naver?: { maps?: NaverMaps }
    /** 키가 틀렸거나 사이트 주소가 등록되지 않았을 때 SDK가 부르는 함수 */
    navermap_authFailure?: () => void
  }
}

const SDK_URL = 'https://oapi.map.naver.com/openapi/v3/maps.js'
const LOAD_TIMEOUT_MS = 8000

let hasAuthFailed = false
const authFailureListeners = new Set<() => void>()

function handleAuthFailure() {
  hasAuthFailed = true
  for (const listener of authFailureListeners) listener()
}

function loadScript(keyId: string): Promise<NaverMaps | null> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), LOAD_TIMEOUT_MS)
    function finish(maps: NaverMaps | null) {
      window.clearTimeout(timer)
      resolve(maps)
    }
    window.navermap_authFailure = handleAuthFailure
    const script = document.createElement('script')
    script.src = `${SDK_URL}?ncpKeyId=${encodeURIComponent(keyId)}`
    script.async = true
    script.onload = () => {
      finish(hasAuthFailed ? null : (window.naver?.maps ?? null))
    }
    // 인터넷이 끊긴 경우
    script.onerror = () => finish(null)
    document.head.appendChild(script)
  })
}

let sdkPromise: Promise<NaverMaps | null> | null = null

/** 네이버 지도 SDK. 키가 없거나 불러오지 못하면 null. 한 번만 불러온다. */
export function loadNaverMaps(): Promise<NaverMaps | null> {
  if (hasAuthFailed) return Promise.resolve(null)
  if (!sdkPromise) {
    const keyId = import.meta.env.VITE_NAVER_MAP_KEY_ID?.trim()
    sdkPromise = keyId ? loadScript(keyId) : Promise.resolve(null)
  }
  return sdkPromise
}

/**
 * 키 인증에 실패하면 알려 준다. 돌려주는 함수를 부르면 그만 듣는다.
 * 네이버는 키가 틀려도 SDK는 정상으로 주고, 지도를 만든 뒤에야 실패를 알려 준다.
 */
export function onNaverAuthFailure(listener: () => void): () => void {
  authFailureListeners.add(listener)
  return () => {
    authFailureListeners.delete(listener)
  }
}
