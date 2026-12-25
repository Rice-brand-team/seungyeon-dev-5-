/**
 * 사용자 데이터 통로 — Supabase 실제 이메일 인증 로그인·회원가입, 빠른 데모 로그인, 찜, 점심 알림 설정.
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
 * 점심 알림은 브라우저 권한과 열린 앱을 이용해 로컬에서 발송한다.
 */
import type { User as SupabaseAuthUser } from '@supabase/supabase-js'
import type {
  ApiResponse,
  Id,
  NotificationSetting,
  NotificationSettingInput,
  RestaurantCard,
  RiceBowl,
  User,
} from '../types'
import { ApiError, badRequest, conflict, notFound } from './apiError'
import { createId } from './mockDb'
import {
  assertRestaurantExists,
  getRestaurantCardsByIds,
} from './restaurantService'
import { getRiceBowlOf } from './reviewStore'
import {
  ADMIN_USER,
  addStoredAccount,
  clearSessionUser,
  getAllUsers,
  getSeedDemoUsers,
  getSessionUser,
  hashPassword,
  readStoredAccounts,
  requireSessionUser,
  setCachedAuthUser,
  setSessionUser,
} from './session'
import { STORAGE_KEYS, readStorage, writeStorage } from './storage'
import { isSupabaseConfigured, supabase } from './supabaseClient'

/** 사용자 ID → 찜한 식당 ID 목록 (최근에 담은 것이 앞) */
type FavoritesByUser = Record<Id, Id[]>
type SettingsByUser = Record<Id, NotificationSetting>

const DEFAULT_LOCAL_TIME = '11:30'
const DEFAULT_TIMEZONE = 'Asia/Seoul'
const LOCAL_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const LOCAL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{4,20}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_DISPLAY_NAME_LENGTH = 2
const MAX_DISPLAY_NAME_LENGTH = 20
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 64

export interface RegisterAccountInput {
  username: string
  email: string
  password: string
  displayName: string
}

export interface RegisterAccountResult {
  user: User | null
  requiresEmailConfirmation: boolean
  email: string
}

export interface LoginCredentialsInput {
  identifier: string
  password: string
}

export interface VerifyEmailOtpInput {
  email: string
  token: string
}

function getEmailRedirectUrl(): string {
  if (typeof window === 'undefined') return 'http://localhost:5173/login'
  return `${window.location.origin}/login`
}

function mapSupabaseUser(authUser: SupabaseAuthUser): User {
  const metadata = authUser.user_metadata as
    | { display_name?: unknown; username?: unknown }
    | undefined
  const appMetadata = authUser.app_metadata as { role?: unknown } | undefined
  const displayNameCandidate =
    typeof metadata?.display_name === 'string' && metadata.display_name.trim()
      ? metadata.display_name.trim()
      : typeof metadata?.username === 'string' && metadata.username.trim()
        ? metadata.username.trim()
        : (authUser.email?.split('@')[0] ?? '밥잘알 회원')

  return {
    id: authUser.id,
    displayName: displayNameCandidate,
    authProvider: 'supabase-email',
    role: appMetadata?.role === 'admin' ? 'admin' : 'user',
    createdAt: authUser.created_at ?? new Date().toISOString(),
  }
}

function mapSupabaseAuthError(
  authError: { message: string; status?: number; code?: string },
  fallbackEmail?: string,
): ApiError {
  const message = authError.message || '알 수 없는 오류가 발생했어요.'
  const lower = message.toLowerCase()
  const supabaseCode = authError.code ?? 'unknown_auth_error'
  const httpStatus = authError.status ?? 400
  const errorMeta = {
    supabaseCode,
    httpStatus,
    rawMessage: message,
  }

  if (lower.includes('email not confirmed')) {
    return new ApiError(
      403,
      'FORBIDDEN',
      '이메일 인증이 아직 완료되지 않았어요. Supabase Auth <noreply@mail.app.supabase.io>에서 온 인증 메일의 링크를 눌러 주세요.',
      { ...errorMeta, code: 'EMAIL_NOT_CONFIRMED', email: fallbackEmail },
    )
  }
  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid credentials')
  ) {
    return new ApiError(
      401,
      'UNAUTHORIZED',
      '아이디(이메일) 또는 비밀번호가 올바르지 않아요.',
      errorMeta,
    )
  }
  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered')
  ) {
    return new ApiError(
      409,
      'CONFLICT',
      '이미 가입된 이메일이에요. 로그인 탭에서 로그인해 주세요.',
      errorMeta,
    )
  }
  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    supabaseCode === 'over_email_send_rate_limit' ||
    httpStatus === 429
  ) {
    return new ApiError(
      429,
      'INVALID_INPUT',
      '이메일 발송 한도를 초과했어요. 잠시 후 다시 시도해 주세요.',
      errorMeta,
    )
  }
  if (
    lower.includes('error sending') ||
    lower.includes('smtp') ||
    lower.includes('mail') && httpStatus >= 500
  ) {
    return new ApiError(
      httpStatus >= 400 ? httpStatus : 500,
      'SERVER_ERROR',
      '인증 메일 전송에 실패했어요. 아래 오류 코드를 확인해 주세요.',
      errorMeta,
    )
  }
  if (
    lower.includes('token has expired') ||
    (lower.includes('invalid') && lower.includes('otp'))
  ) {
    return badRequest(
      '인증코드가 올바르지 않거나 만료되었어요. 다시 확인해 주세요.',
      errorMeta,
    )
  }
  if (lower.includes('duplicate key') || lower.includes('unique')) {
    if (lower.includes('username')) {
      return new ApiError(
        409,
        'CONFLICT',
        '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.',
        errorMeta,
      )
    }
    if (lower.includes('display_name')) {
      return new ApiError(
        409,
        'CONFLICT',
        '이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해 주세요.',
        errorMeta,
      )
    }
    return new ApiError(
      409,
      'CONFLICT',
      '이미 사용 중인 정보예요. 다른 값으로 다시 시도해 주세요.',
      errorMeta,
    )
  }

  return new ApiError(
    httpStatus,
    httpStatus >= 500 ? 'SERVER_ERROR' : 'INVALID_INPUT',
    message,
    errorMeta,
  )
}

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
  isEmailAuthConfigured(): boolean {
    return isSupabaseConfigured
  },

  /** 빠른 체험용 기본 데모 사용자 목록 */
  async getDemoUsers(): Promise<ApiResponse<User[]>> {
    return { data: getSeedDemoUsers() }
  },

  /** 데모 로그인. userId를 안 주면 첫 번째 데모 사용자로 로그인한다. */
  async loginDemo(userId?: Id): Promise<ApiResponse<User>> {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setCachedAuthUser(null)
    const allUsers = getAllUsers()
    const user = userId
      ? allUsers.find((item) => item.id === userId)
      : allUsers[0]
    if (!user) throw notFound('사용자')
    setSessionUser(user.id)
    return { data: user }
  },

  /** 아이디·이메일·비밀번호·닉네임으로 회원가입한다. Supabase 연동 시 실제 이메일 인증을 발송한다. */
  async registerAccount(
    input: RegisterAccountInput,
  ): Promise<ApiResponse<RegisterAccountResult>> {
    const username = input.username.trim()
    const email = input.email.trim().toLowerCase()
    const displayName = input.displayName.trim().replace(/\s+/g, ' ')
    const password = input.password

    if (!USERNAME_PATTERN.test(username)) {
      throw badRequest(
        '아이디는 영문, 숫자, 밑줄(_) 조합으로 4~20자 입력해 주세요.',
      )
    }
    if (!EMAIL_PATTERN.test(email)) {
      throw badRequest('올바른 이메일 형식으로 입력해 주세요.')
    }
    if (
      displayName.length < MIN_DISPLAY_NAME_LENGTH ||
      displayName.length > MAX_DISPLAY_NAME_LENGTH
    ) {
      throw badRequest(
        `닉네임은 ${MIN_DISPLAY_NAME_LENGTH}~${MAX_DISPLAY_NAME_LENGTH}자로 입력해 주세요.`,
      )
    }
    if (
      password.length < MIN_PASSWORD_LENGTH ||
      password.length > MAX_PASSWORD_LENGTH
    ) {
      throw badRequest(
        `비밀번호는 ${MIN_PASSWORD_LENGTH}~${MAX_PASSWORD_LENGTH}자로 입력해 주세요.`,
      )
    }
    if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      throw badRequest('비밀번호는 영문과 숫자를 모두 포함해 주세요.')
    }

    if (supabase) {
      const { data: existingEmailForUsername } = await supabase.rpc(
        'resolve_bapjallal_login_email',
        { input_username: username },
      )
      if (typeof existingEmailForUsername === 'string' && existingEmailForUsername) {
        throw conflict('이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.')
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: getEmailRedirectUrl(),
          data: {
            username,
            display_name: displayName,
          },
        },
      })

      if (error) {
        throw mapSupabaseAuthError(error, email)
      }

      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        throw conflict('이미 가입된 이메일이에요. 로그인 탭에서 로그인해 주세요.')
      }

      if (data.session && data.user) {
        const mapped = mapSupabaseUser(data.user)
        setCachedAuthUser(mapped)
        setSessionUser(mapped.id)
        return {
          data: {
            user: mapped,
            requiresEmailConfirmation: false,
            email,
          },
        }
      }

      return {
        data: {
          user: null,
          requiresEmailConfirmation: true,
          email,
        },
      }
    }

    // Supabase 미설정 환경 폴백 (로컬 시연 저장)
    const accounts = readStoredAccounts()
    if (
      accounts.some(
        (item) => item.username.toLowerCase() === username.toLowerCase(),
      )
    ) {
      throw conflict('이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.')
    }
    if (accounts.some((item) => item.email.toLowerCase() === email)) {
      throw conflict('이미 가입된 이메일이에요. 로그인 탭에서 로그인해 주세요.')
    }
    if (
      getAllUsers().some(
        (user) =>
          user.displayName.trim().toLowerCase() === displayName.toLowerCase(),
      )
    ) {
      throw conflict('이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해 주세요.')
    }

    const passwordHash = await hashPassword(password)
    const newUser: User = {
      id: createId(),
      displayName,
      authProvider: 'local',
      createdAt: new Date().toISOString(),
    }

    addStoredAccount({
      user: newUser,
      username,
      email,
      passwordHash,
    })
    setSessionUser(newUser.id)
    return {
      data: {
        user: newUser,
        requiresEmailConfirmation: false,
        email,
      },
    }
  },

  /** 이메일로 받은 인증코드(OTP)를 검증해 회원가입 인증과 로그인을 완료한다. */
  async verifyEmailOtp(input: VerifyEmailOtpInput): Promise<ApiResponse<User>> {
    if (!supabase) {
      throw badRequest('이메일 인증 서버가 연결되어 있지 않아요.')
    }

    const email = input.email.trim().toLowerCase()
    const token = input.token.trim()
    if (!EMAIL_PATTERN.test(email)) {
      throw badRequest('올바른 이메일을 입력해 주세요.')
    }
    if (!/^\d{6,8}$/.test(token)) {
      throw badRequest('메일로 받은 숫자 인증코드(6~8자리)를 입력해 주세요.')
    }

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'signup',
    })
    if (error) {
      throw mapSupabaseAuthError(error, email)
    }
    if (!data.user) {
      throw badRequest('인증 결과를 확인하지 못했어요. 다시 시도해 주세요.')
    }

    const mapped = mapSupabaseUser(data.user)
    setCachedAuthUser(mapped)
    setSessionUser(mapped.id)
    return { data: mapped }
  },

  /** 회원가입 이메일 인증 메일을 다시 발송한다. */
  async resendVerificationEmail(email: string): Promise<void> {
    if (!supabase) {
      throw badRequest('이메일 인증 서버가 연결되어 있지 않아요.')
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      throw badRequest('올바른 이메일을 입력해 주세요.')
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: normalizedEmail,
      options: {
        emailRedirectTo: getEmailRedirectUrl(),
      },
    })
    if (error) {
      throw mapSupabaseAuthError(error, normalizedEmail)
    }
  },

  /** 아이디(또는 이메일)와 비밀번호로 로그인한다. 관리자 계정도 여기서 로그인할 수 있다. */
  async loginWithCredentials(
    input: LoginCredentialsInput,
  ): Promise<ApiResponse<User>> {
    const rawIdentifier = input.identifier.trim()
    const password = input.password

    if (!rawIdentifier) {
      throw badRequest('아이디 또는 이메일을 입력해 주세요.')
    }
    if (!password) {
      throw badRequest('비밀번호를 입력해 주세요.')
    }

    const adminUsername = import.meta.env.VITE_ADMIN_USERNAME?.trim()
    const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD
    if (
      adminUsername &&
      adminPassword &&
      rawIdentifier.toLowerCase() === adminUsername.toLowerCase()
    ) {
      if (password !== adminPassword) {
        throw new ApiError(
          401,
          'UNAUTHORIZED',
          '아이디(이메일) 또는 비밀번호가 올바르지 않아요.',
        )
      }
      if (supabase) {
        await supabase.auth.signOut()
      }
      setCachedAuthUser(ADMIN_USER)
      setSessionUser(ADMIN_USER.id)
      return { data: ADMIN_USER }
    }

    if (supabase) {
      let emailToSignIn = rawIdentifier.toLowerCase()
      if (!emailToSignIn.includes('@')) {
        const { data: resolvedEmail, error: resolveError } = await supabase.rpc(
          'resolve_bapjallal_login_email',
          { input_username: rawIdentifier },
        )
        if (resolveError || typeof resolvedEmail !== 'string' || !resolvedEmail) {
          throw new ApiError(
            401,
            'UNAUTHORIZED',
            '아이디(이메일) 또는 비밀번호가 올바르지 않아요.',
          )
        }
        emailToSignIn = resolvedEmail.toLowerCase()
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailToSignIn,
        password,
      })

      if (error) {
        throw mapSupabaseAuthError(error, emailToSignIn)
      }
      if (!data.user) {
        throw new ApiError(
          401,
          'UNAUTHORIZED',
          '로그인 정보를 확인하지 못했어요.',
        )
      }

      const mapped = mapSupabaseUser(data.user)
      setCachedAuthUser(mapped)
      setSessionUser(mapped.id)
      return { data: mapped }
    }

    // Supabase 미설정 환경 폴백
    const identifier = rawIdentifier.toLowerCase()
    const accounts = readStoredAccounts()
    const matched = accounts.find(
      (item) =>
        item.username.toLowerCase() === identifier ||
        item.email.toLowerCase() === identifier,
    )
    if (!matched) {
      throw new ApiError(
        401,
        'UNAUTHORIZED',
        '아이디(이메일) 또는 비밀번호가 올바르지 않아요.',
      )
    }

    const passwordHash = await hashPassword(password)
    if (matched.passwordHash !== passwordHash) {
      throw new ApiError(
        401,
        'UNAUTHORIZED',
        '아이디(이메일) 또는 비밀번호가 올바르지 않아요.',
      )
    }

    setSessionUser(matched.user.id)
    return { data: matched.user }
  },

  async logout(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut()
    }
    clearSessionUser()
  },

  /** 지금 로그인한 사용자. 로그인하지 않았으면 401 오류. */
  async getMe(): Promise<ApiResponse<User>> {
    const { data } = await this.getMeOrNull()
    if (!data) {
      return { data: requireSessionUser() }
    }
    return { data }
  },

  /** 지금 로그인한 사용자. 로그인하지 않았으면 null (오류 없이 확인만 할 때). */
  async getMeOrNull(): Promise<ApiResponse<User | null>> {
    const localSession = getSessionUser()
    if (localSession?.role === 'admin' && localSession.authProvider === 'admin') {
      return { data: localSession }
    }
    if (supabase) {
      const { data } = await supabase.auth.getSession()
      if (data.session?.user) {
        const mapped = mapSupabaseUser(data.session.user)
        setCachedAuthUser(mapped)
        setSessionUser(mapped.id)
        return { data: mapped }
      }
      setCachedAuthUser(null)
    }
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
