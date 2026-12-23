/**
 * "도움돼요" 저장소 — 통로 안에서만 쓴다.
 * 예시 후기의 가상 개수(demoHelpfulCount, demoWeeklyHelpfulCount)에,
 * 이 브라우저에서 누른 것을 더한다.
 */
import type { Id, IsoDateTime, ReviewRecord } from '../types'
import { getWeekStart } from '../utils/week'
import { STORAGE_KEYS, readStorage, writeStorage } from './storage'

/** 사용자 ID → 후기 ID → "도움돼요"를 누른 시각 */
type HelpfulsByUser = Record<Id, Record<Id, IsoDateTime>>

function readHelpfuls(): HelpfulsByUser {
  const saved = readStorage<HelpfulsByUser | null>(STORAGE_KEYS.HELPFULS, null)
  if (saved === null || typeof saved !== 'object') return {}
  return Object.fromEntries(
    Object.entries(saved).filter(
      ([, items]) =>
        items !== null && typeof items === 'object' && !Array.isArray(items),
    ),
  )
}

function omit(
  items: Record<Id, IsoDateTime>,
  reviewId: Id,
): Record<Id, IsoDateTime> {
  return Object.fromEntries(
    Object.entries(items).filter(([id]) => id !== reviewId),
  )
}

/** 같은 값으로 여러 번 불러도 결과가 같다. 처음 누른 시각을 지킨다. */
export function setHelpful(userId: Id, reviewId: Id, isHelpful: boolean): void {
  const all = readHelpfuls()
  const mine = all[userId] ?? {}
  writeStorage<HelpfulsByUser>(STORAGE_KEYS.HELPFULS, {
    ...all,
    [userId]: isHelpful
      ? { ...mine, [reviewId]: mine[reviewId] ?? new Date().toISOString() }
      : omit(mine, reviewId),
  })
}

/** 후기를 지우면 그 후기의 "도움돼요"도 지운다. */
export function deleteHelpfulsOfReview(reviewId: Id): void {
  writeStorage<HelpfulsByUser>(
    STORAGE_KEYS.HELPFULS,
    Object.fromEntries(
      Object.entries(readHelpfuls()).map(([userId, items]) => [
        userId,
        omit(items, reviewId),
      ]),
    ),
  )
}

export function isHelpfulBy(userId: Id | null, reviewId: Id): boolean {
  return userId !== null && readHelpfuls()[userId]?.[reviewId] !== undefined
}

/** 후기들이 받은 "도움돼요" 수의 합 */
export function countHelpfuls(reviews: readonly ReviewRecord[]): number {
  const pressed = Object.values(readHelpfuls())
  return reviews.reduce(
    (sum, { id, demoHelpfulCount = 0 }) =>
      sum +
      demoHelpfulCount +
      pressed.filter((items) => items[id] !== undefined).length,
    0,
  )
}

/** 후기들이 이번 주(월~일)에 받은 "도움돼요" 수의 합 */
export function countWeeklyHelpfuls(reviews: readonly ReviewRecord[]): number {
  const weekStart = getWeekStart().getTime()
  const pressed = Object.values(readHelpfuls())
  return reviews.reduce(
    (sum, { id, demoWeeklyHelpfulCount = 0 }) =>
      sum +
      demoWeeklyHelpfulCount +
      pressed.filter((items) => Date.parse(items[id] ?? '') >= weekStart)
        .length,
    0,
  )
}
