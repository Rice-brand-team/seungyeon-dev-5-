/**
 * 룰렛 계산 — 후보 뽑기, 당첨 뽑기, 멈출 각도.
 * 기준: PRD v1.1 "점심 미니게임". 모든 식당이 뽑힐 확률은 같다.
 */

/** 룰렛에 올리는 최대 식당 수 */
export const MAX_CANDIDATES = 8
/** 이만큼 남아야 돌릴 수 있다 */
export const MIN_CANDIDATES = 2
/** 도는 시간. 디자인 규칙상 2초를 넘기지 않는다. */
export const SPIN_DURATION_MS = 1800

const FULL_TURN = 360
const SPIN_TURNS = 4
/** 칸 가운데에서 벗어나 멈추는 정도 (칸 너비 대비). 경계에는 멈추지 않는다. */
const STOP_SPREAD = 0.6

/** 무작위로 최대 count개를 뽑는다 (원본은 바꾸지 않는다). */
export function pickRandom<T>(items: readonly T[], count: number): T[] {
  const pool = [...items]
  const size = Math.min(count, pool.length)
  for (let i = 0; i < size; i += 1) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, size)
}

/** 위쪽 바늘에 index번째 칸이 오도록, 지금 각도에서 시계 방향으로 더 돈 각도 */
export function getStopRotation(
  currentRotation: number,
  index: number,
  sliceCount: number,
): number {
  const sliceAngle = FULL_TURN / sliceCount
  const offset = (Math.random() - 0.5) * STOP_SPREAD * sliceAngle
  const target = -((index + 0.5) * sliceAngle + offset)
  const remainder =
    (((target - currentRotation) % FULL_TURN) + FULL_TURN) % FULL_TURN
  return currentRotation + SPIN_TURNS * FULL_TURN + remainder
}
