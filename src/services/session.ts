/**
 * 로그인 세션 및 로컬 계정 저장소 — 통로 안에서만 쓴다.
 * Supabase Auth 세션이 있으면 해당 사용자를 우선 캐시해 동기 서비스(찜·후기·알림)와 연동한다.
 */
import type { Id, User } from '../types'
import { unauthorized } from './apiError'
import { users as seedUsers } from './mockDb'
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from './storage'

export const ADMIN_USER_ID: Id = '44444444-4444-4444-8444-000000000099'

export const ADMIN_USER: User = {
  id: ADMIN_USER_ID,
  displayName: '밥잘알 관리자',
  authProvider: 'admin',
  role: 'admin',
  createdAt: '2026-12-24T00:00:00Z',
}

export function isAdminUser(user: User | null): boolean {
  return user?.role === 'admin'
}

export interface StoredLocalAccount {
  user: User
  username: string
  email: string
  passwordHash: string
}

export async function hashPassword(plain: string): Promise<string> {
  const salted = `bapjallal-demo-v1:${plain}`
  if (
    typeof crypto !== 'undefined' &&
    'subtle' in crypto &&
    typeof TextEncoder !== 'undefined'
  ) {
    const bytes = new TextEncoder().encode(salted)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  }

  let hash = 2166136261
  for (let i = 0; i < salted.length; i += 1) {
    hash ^= salted.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `fnv1a:${(hash >>> 0).toString(16)}`
}

export function readStoredAccounts(): StoredLocalAccount[] {
  const stored = readStorage<unknown[]>(STORAGE_KEYS.DEMO_USERS, [])
  if (!Array.isArray(stored)) return []
  return stored.filter((item): item is StoredLocalAccount => {
    if (item === null || typeof item !== 'object') return false
    const candidate = item as Partial<StoredLocalAccount>
    return (
      typeof candidate.username === 'string' &&
      typeof candidate.email === 'string' &&
      typeof candidate.passwordHash === 'string' &&
      Boolean(candidate.user?.id)
    )
  })
}

export function addStoredAccount(account: StoredLocalAccount): void {
  const current = readStoredAccounts()
  writeStorage<StoredLocalAccount[]>(STORAGE_KEYS.DEMO_USERS, [
    ...current,
    account,
  ])
}

export function getCachedAuthUser(): User | null {
  const cached = readStorage<User | null>(STORAGE_KEYS.AUTH_USER_CACHE, null)
  if (!cached || typeof cached.id !== 'string' || typeof cached.displayName !== 'string') {
    return null
  }
  return cached
}

export function setCachedAuthUser(user: User | null): void {
  if (!user) {
    removeStorage(STORAGE_KEYS.AUTH_USER_CACHE)
    return
  }
  writeStorage<User>(STORAGE_KEYS.AUTH_USER_CACHE, user)
}

/** 기본 시연 계정 + 로컬 가입 계정 + 관리자 + 현재 인증 사용자 */
export function getAllUsers(): User[] {
  const byId = new Map<Id, User>()
  for (const user of seedUsers) byId.set(user.id, user)
  byId.set(ADMIN_USER.id, ADMIN_USER)
  for (const account of readStoredAccounts()) {
    byId.set(account.user.id, account.user)
  }
  const cachedAuth = getCachedAuthUser()
  if (cachedAuth) {
    byId.set(cachedAuth.id, cachedAuth)
  }
  return [...byId.values()]
}

export function getSeedDemoUsers(): User[] {
  return [...seedUsers]
}

export function findUserById(userId: Id): User | null {
  return getAllUsers().find((user) => user.id === userId) ?? null
}

export function getSessionUser(): User | null {
  const cachedAuth = getCachedAuthUser()
  if (cachedAuth) return cachedAuth

  const userId = readStorage<string | null>(STORAGE_KEYS.SESSION_USER_ID, null)
  if (!userId) return null
  return findUserById(userId)
}

/** 로그인한 사용자를 돌려준다. 로그인하지 않았으면 401 오류. */
export function requireSessionUser(): User {
  const user = getSessionUser()
  if (!user) throw unauthorized()
  return user
}

export function setSessionUser(userId: string): void {
  writeStorage(STORAGE_KEYS.SESSION_USER_ID, userId)
}

export function clearSessionUser(): void {
  removeStorage(STORAGE_KEYS.SESSION_USER_ID)
  removeStorage(STORAGE_KEYS.AUTH_USER_CACHE)
}
