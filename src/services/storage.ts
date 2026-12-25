/**
 * 브라우저 저장소(localStorage) — 통로(src/services) 안에서만 쓴다.
 * 화면 코드에서 localStorage를 직접 읽고 쓰지 않는다.
 *
 * 서버가 없어서 로그인 상태 · 찜 · 후기 · 알림 설정을 브라우저에 저장한다.
 */
const PREFIX = 'bapjallal:v1:'

export const STORAGE_KEYS = {
  SESSION_USER_ID: 'sessionUserId',
  AUTH_USER_CACHE: 'authUserCache',
  DEMO_USERS: 'demoUsers',
  FAVORITES: 'favorites',
  REVIEW_CHANGES: 'reviewChanges',
  HELPFULS: 'helpfuls',
  NOTIFICATION_SETTINGS: 'notificationSettings',
  PLACES: 'places',
  RESTAURANTS: 'restaurants',
  COMMUNITY_POSTS: 'communityPosts',
  COMMUNITY_COMMENTS: 'communityComments',
  COMMUNITY_LIKES: 'communityLikes',
} as const

type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]

function getStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    // 사생활 보호 모드 등에서 접근이 막힐 수 있다.
    return null
  }
}

export function readStorage<T>(key: StorageKey, fallback: T): T {
  const raw = getStorage()?.getItem(PREFIX + key)
  if (raw == null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: StorageKey, value: T): void {
  try {
    getStorage()?.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // 저장 공간이 없거나 막혀 있으면 조용히 넘어간다 (이번 방문 동안만 유지되지 않음).
  }
}

export function removeStorage(key: StorageKey): void {
  try {
    getStorage()?.removeItem(PREFIX + key)
  } catch {
    // 무시
  }
}

/** 밥잘알이 브라우저에 저장한 것을 모두 지운다 (로그인 · 찜 · 후기 · 도움돼요 · 알림 설정 · 고른 장소). 시연 전 초기화용. */
export function resetDemoData(): void {
  for (const key of Object.values(STORAGE_KEYS)) removeStorage(key)
}
