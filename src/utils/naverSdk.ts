/**
 * NAVER 지도 SDK 로더.
 * 지도 화면은 이 파일에 선언한 최소한의 타입만 사용한다.
 */
export type NaverLatLng = object
export type NaverLatLngBounds = object

export interface NaverMapInstance {
  fitBounds(bounds: NaverLatLngBounds): void
  autoResize(): void
  destroy(): void
}

export interface NaverOverlay {
  setMap(map: NaverMapInstance | null): void
}

export interface NaverCircle extends NaverOverlay {
  getBounds(): NaverLatLngBounds
}

export interface NaverMarker extends NaverOverlay {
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
      scrollWheel: boolean
      zoomControl: boolean
      zoomControlOptions: { position: number }
    },
  ) => NaverMapInstance
  Circle: new (options: {
    center: NaverLatLng
    radius: number
    strokeWeight: number
    strokeColor: string
    strokeOpacity: number
    fillColor: string
    fillOpacity: number
    clickable: boolean
  }) => NaverCircle
  Marker: new (options: {
    position: NaverLatLng
    map: NaverMapInstance
    title: string
    icon: { content: HTMLElement; anchor: object }
    clickable: boolean
    zIndex: number
  }) => NaverMarker
  Position: { TOP_RIGHT: number }
}

declare global {
  interface Window {
    naver?: { maps?: NaverMaps }
    navermap_authFailure?: () => void
  }
}

const SDK_URL = 'https://oapi.map.naver.com/openapi/v3/maps.js'
const LOAD_TIMEOUT_MS = 8000
export const NAVER_MAP_AUTH_FAILURE_EVENT = 'naver-map-auth-failure'

let authenticationFailed = false
let authFailureHandlerInstalled = false

function installAuthFailureHandler(): void {
  if (authFailureHandlerInstalled) return
  authFailureHandlerInstalled = true
  const previousHandler = window.navermap_authFailure
  window.navermap_authFailure = () => {
    authenticationFailed = true
    window.dispatchEvent(new Event(NAVER_MAP_AUTH_FAILURE_EVENT))
    previousHandler?.()
  }
}

export function hasNaverMapsAuthenticationFailed(): boolean {
  return authenticationFailed
}

function loadScript(keyId: string): Promise<NaverMaps | null> {
  return new Promise((resolve) => {
    let settled = false
    const finish = (maps: NaverMaps | null) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      resolve(maps)
    }
    const timer = window.setTimeout(() => finish(null), LOAD_TIMEOUT_MS)
    installAuthFailureHandler()
    const script = document.createElement('script')
    script.src = `${SDK_URL}?ncpKeyId=${encodeURIComponent(keyId)}`
    script.async = true
    script.onload = () =>
      finish(
        authenticationFailed ? null : window.naver?.maps ?? null,
      )
    script.onerror = () => finish(null)
    document.head.appendChild(script)
  })
}

let sdkPromise: Promise<NaverMaps | null> | null = null

/** 키가 없거나 SDK를 불러오지 못하면 null을 돌려준다. */
export function loadNaverMaps(): Promise<NaverMaps | null> {
  if (!sdkPromise) {
    const keyId = import.meta.env.VITE_NAVER_MAP_KEY_ID?.trim()
    sdkPromise = keyId && !authenticationFailed
      ? loadScript(keyId)
      : Promise.resolve(null)
  }
  return sdkPromise
}
