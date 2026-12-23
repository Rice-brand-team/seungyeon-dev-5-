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

/** 네이버 지도를 쓸 수 없는 이유 */
export interface NaverMapsFailure {
  /**
   * noKey: 키가 없음 / auth: 키가 틀렸거나 사이트 주소가 등록되지 않음 (네이버가 둘을 구분해 주지 않는다)
   * quota: 사용 한도를 넘음 / network: 연결하지 못함 / timeout: 응답이 늦음 / unknown: 그 밖
   */
  reason: 'noKey' | 'auth' | 'quota' | 'network' | 'timeout' | 'unknown'
  /** 네이버가 준 오류 번호와 메시지. 예) "200 Authentication Failed" */
  detail?: string
}

export type NaverMapsResult =
  | { maps: NaverMaps; failure?: undefined }
  | { maps?: undefined; failure: NaverMapsFailure }

const SDK_URL = 'https://oapi.map.naver.com/openapi/v3/maps.js'
/** SDK가 키를 확인할 때 쓰는 주소. 실패했을 때 이유를 알아내려고 한 번만 더 물어본다. */
const AUTH_URL = 'https://oapi.map.naver.com/v3/auth'
export const LOAD_TIMEOUT_MS = 8000
const MAX_DETAIL_LENGTH = 80

let authFailure: NaverMapsFailure | null = null
const authFailureListeners = new Set<(failure: NaverMapsFailure) => void>()

function getKeyId(): string {
  return import.meta.env.VITE_NAVER_MAP_KEY_ID?.trim() ?? ''
}

function reportAuthFailure(failure: NaverMapsFailure) {
  authFailure = failure
  for (const listener of authFailureListeners) listener(failure)
}

/** SDK는 실패했다는 것만 알려 주므로, 이유는 네이버에 직접 물어본다. */
async function findAuthFailure(): Promise<NaverMapsFailure> {
  const params = new URLSearchParams({
    ncpKeyId: getKeyId(),
    url: window.location.origin + window.location.pathname,
    time: String(Date.now()),
  })
  let response: Response
  try {
    response = await fetch(`${AUTH_URL}?${params}`, {
      signal: AbortSignal.timeout(LOAD_TIMEOUT_MS),
    })
  } catch {
    return { reason: 'network' }
  }
  const body = (await response.json().catch(() => null)) as {
    error?: { errorCode?: string; message?: string }
  } | null
  const detail =
    [body?.error?.errorCode, body?.error?.message]
      .filter(Boolean)
      .join(' ')
      .slice(0, MAX_DETAIL_LENGTH) || `HTTP ${response.status}`
  if (response.status === 429 || /quota|limit/i.test(detail)) {
    return { reason: 'quota', detail }
  }
  if (response.status === 401 || response.status === 403) {
    return { reason: 'auth', detail }
  }
  // 다시 물었을 때는 통과했다면 잠깐 생긴 문제다
  return response.ok ? { reason: 'unknown' } : { reason: 'unknown', detail }
}

function handleAuthFailure() {
  // 지도를 먼저 바꾸고, 이유는 알아낸 뒤에 채운다
  reportAuthFailure({ reason: 'unknown' })
  void findAuthFailure().then(reportAuthFailure)
}

function loadScript(keyId: string): Promise<NaverMapsResult> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(
      () => resolve({ failure: { reason: 'timeout' } }),
      LOAD_TIMEOUT_MS,
    )
    function finish(result: NaverMapsResult) {
      window.clearTimeout(timer)
      resolve(result)
    }
    window.navermap_authFailure = handleAuthFailure
    const script = document.createElement('script')
    script.src = `${SDK_URL}?ncpKeyId=${encodeURIComponent(keyId)}`
    script.async = true
    script.onload = () => {
      const maps = window.naver?.maps
      if (authFailure) finish({ failure: authFailure })
      else finish(maps ? { maps } : { failure: { reason: 'unknown' } })
    }
    // 인터넷이 끊겼거나 차단된 경우
    script.onerror = () => finish({ failure: { reason: 'network' } })
    document.head.appendChild(script)
  })
}

let sdkPromise: Promise<NaverMapsResult> | null = null

/** 네이버 지도 SDK. 쓸 수 없으면 그 이유를 준다. 한 번만 불러온다. */
export function loadNaverMaps(): Promise<NaverMapsResult> {
  if (authFailure) return Promise.resolve({ failure: authFailure })
  if (!sdkPromise) {
    const keyId = getKeyId()
    sdkPromise = keyId
      ? loadScript(keyId)
      : Promise.resolve({ failure: { reason: 'noKey' } })
  }
  return sdkPromise
}

/**
 * 키 인증에 실패하면 알려 준다. 돌려주는 함수를 부르면 그만 듣는다.
 * 네이버는 키가 틀려도 SDK는 정상으로 주고, 지도를 만든 뒤에야 실패를 알려 준다.
 * 이유를 알아내면 한 번 더 부른다.
 */
export function onNaverAuthFailure(
  listener: (failure: NaverMapsFailure) => void,
): () => void {
  authFailureListeners.add(listener)
  return () => {
    authFailureListeners.delete(listener)
  }
}
