/**
 * 사용자 데이터 통로 — 데모 로그인, 찜, 점심 알림 설정.
 *
 * 계약서 v2 6번의 아래 API와 같은 입력 · 출력을 낸다.
 *   GET    /users/me                     → getMe()
 *   GET    /me/favorites                 → getFavorites(companyId?)
 *   PUT    /me/favorites/:restaurantId   → addFavorite(restaurantId)     (여러 번 불러도 한 번만 담긴다)
 *   DELETE /me/favorites/:restaurantId   → removeFavorite(restaurantId)  (여러 번 불러도 안전하다)
 *   GET    /me/notification-settings     → getNotificationSetting()
 *   PUT    /me/notification-settings     → updateNotificationSetting(input)
 *   GET    /me/rice-bowl                 → getRiceBowl()
 *
 * 로그인은 실제 인증이 아닌 시연용 데모 로그인이다.
 * 점심 알림은 브라우저 권한과 열린 앱을 이용해 로컬에서 발송한다.
 */
import type {
  ApiResponse,
  Id,
  NotificationSetting,
  NotificationSettingInput,
  RestaurantCard,
  RiceBowl,
  User,
} from '../types'
import { badRequest, notFound } from './apiError'
import { users } from './mockDb'
import {
  assertRestaurantExists,
  getRestaurantCardsByIds,
} from './restaurantService'
import { getRiceBowlOf } from './reviewStore'
import {
  clearSessionUser,
  getSessionUser,
  requireSessionUser,
  setSessionUser,
} from './session'
import { STORAGE_KEYS, readStorage, writeStorage } from './storage'

/** 사용자 ID → 찜한 식당 ID 목록 (최근에 담은 것이 앞) */
type FavoritesByUser = Record<Id, Id[]>
type SettingsByUser = Record<Id, NotificationSetting>

const DEFAULT_LOCAL_TIME = '11:30'
const DEFAULT_TIMEZONE = 'Asia/Seoul'
const LOCAL_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const LOCAL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function readFavoriteIds(userId: Id): Id[] {
  const all = readStorage<FavoritesByUser>(STORAGE_KEYS.FAVORITES, {})
  return Array.isArray(all[userId]) ? all[userId] : []
}

function writeFavoriteIds(userId: Id, restaurantIds: Id[]): void {
  const all = readStorage<FavoritesByUser>(STORAGE_KEYS.FAVORITES, {})
  writeStorage<FavoritesByUser>(STORAGE_KEYS.FAVORITES, {
    ...all,
    [userId]: restaurantIds,
  })
}

export const userService = {
  /** 데모 로그인에서 고를 수 있는 사용자 목록 */
  async getDemoUsers(): Promise<ApiResponse<User[]>> {
    return { data: users }
  },

  /** 데모 로그인. userId를 안 주면 첫 번째 데모 사용자로 로그인한다. */
  async loginDemo(userId?: Id): Promise<ApiResponse<User>> {
    const user = userId ? users.find((item) => item.id === userId) : users[0]
    if (!user) throw notFound('사용자')
    setSessionUser(user.id)
    return { data: user }
  },

  async logout(): Promise<void> {
    clearSessionUser()
  },

  /** 지금 로그인한 사용자. 로그인하지 않았으면 401 오류. */
  async getMe(): Promise<ApiResponse<User>> {
    return { data: requireSessionUser() }
  },

  /** 지금 로그인한 사용자. 로그인하지 않았으면 null (오류 없이 확인만 할 때). */
  async getMeOrNull(): Promise<ApiResponse<User | null>> {
    return { data: getSessionUser() }
  },

  /** 찜한 식당 목록. companyId를 주면 그 회사에서의 거리를 함께 계산한다. */
  async getFavorites(companyId?: Id): Promise<ApiResponse<RestaurantCard[]>> {
    const user = requireSessionUser()
    return {
      data: await getRestaurantCardsByIds(
        readFavoriteIds(user.id),
        companyId,
      ),
    }
  },

  /** 찜한 식당 ID 목록. 카드의 하트를 채울지 정할 때 쓴다. 로그인하지 않았으면 빈 목록. */
  async getFavoriteIds(): Promise<ApiResponse<Id[]>> {
    const user = getSessionUser()
    return { data: user ? readFavoriteIds(user.id) : [] }
  },

  /** 찜하기. 이미 찜한 식당이면 그대로 둔다 (중복으로 담기지 않는다). */
  async addFavorite(restaurantId: Id): Promise<ApiResponse<{ isFavorite: true }>> {
    const user = requireSessionUser()
    await assertRestaurantExists(restaurantId)
    const current = readFavoriteIds(user.id)
    if (!current.includes(restaurantId)) {
      writeFavoriteIds(user.id, [restaurantId, ...current])
    }
    return { data: { isFavorite: true } }
  },

  /** 찜 풀기. 찜하지 않은 식당이어도 오류 없이 끝난다. */
  async removeFavorite(restaurantId: Id): Promise<void> {
    const user = requireSessionUser()
    writeFavoriteIds(
      user.id,
      readFavoriteIds(user.id).filter((id) => id !== restaurantId),
    )
  },

  /** 내 밥 한 공기 점수 */
  async getRiceBowl(): Promise<ApiResponse<RiceBowl>> {
    return { data: getRiceBowlOf(requireSessionUser().id) }
  },

  /** 점심 알림 설정. 저장한 적이 없으면 기본값(꺼짐, 11:30)을 돌려준다. */
  async getNotificationSetting(): Promise<ApiResponse<NotificationSetting>> {
    const user = requireSessionUser()
    const all = readStorage<SettingsByUser>(
      STORAGE_KEYS.NOTIFICATION_SETTINGS,
      {},
    )
    return {
      data: all[user.id] ?? {
        userId: user.id,
        enabled: false,
        localTime: DEFAULT_LOCAL_TIME,
        timezone: DEFAULT_TIMEZONE,
        lastSentDate: null,
      },
    }
  },

  /** 점심 알림 설정 저장. */
  async updateNotificationSetting(
    input: NotificationSettingInput,
  ): Promise<ApiResponse<NotificationSetting>> {
    const user = requireSessionUser()
    if (!LOCAL_TIME_PATTERN.test(input.localTime)) {
      throw badRequest('localTime must be HH:mm')
    }
    if (input.timezone.trim().length === 0) {
      throw badRequest('timezone is required')
    }
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: input.timezone })
    } catch (error) {
      if (error instanceof RangeError) {
        throw badRequest('timezone must be a valid IANA time zone')
      }
      throw error
    }
    const all = readStorage<SettingsByUser>(
      STORAGE_KEYS.NOTIFICATION_SETTINGS,
      {},
    )
    const setting: NotificationSetting = {
      userId: user.id,
      enabled: input.enabled,
      localTime: input.localTime,
      timezone: input.timezone,
      lastSentDate: all[user.id]?.lastSentDate ?? null,
    }
    writeStorage<SettingsByUser>(STORAGE_KEYS.NOTIFICATION_SETTINGS, {
      ...all,
      [user.id]: setting,
    })
    return { data: setting }
  },

  /** 해당 날짜 알림을 이미 보냈는지 확인하고, 첫 요청이면 발송 기록을 남긴다. */
  async claimNotificationForDate(date: string): Promise<ApiResponse<boolean>> {
    const user = requireSessionUser()
    if (!LOCAL_DATE_PATTERN.test(date)) {
      throw badRequest('date must be YYYY-MM-DD')
    }
    const all = readStorage<SettingsByUser>(
      STORAGE_KEYS.NOTIFICATION_SETTINGS,
      {},
    )
    const setting = all[user.id]
    if (!setting?.enabled || setting.lastSentDate === date) {
      return { data: false }
    }
    writeStorage<SettingsByUser>(STORAGE_KEYS.NOTIFICATION_SETTINGS, {
      ...all,
      [user.id]: { ...setting, lastSentDate: date },
    })
    return { data: true }
  },
}
