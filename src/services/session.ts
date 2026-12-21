/**
 * 데모 로그인 상태 — 통로 안에서만 쓴다.
 * 실제 인증이 아니다. 브라우저에 "지금 어느 데모 사용자인지"만 기억한다.
 */
import type { User } from '../types'
import { unauthorized } from './apiError'
import { users } from './mockDb'
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from './storage'

export function getSessionUser(): User | null {
  const userId = readStorage<string | null>(STORAGE_KEYS.SESSION_USER_ID, null)
  return users.find((user) => user.id === userId) ?? null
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
}
