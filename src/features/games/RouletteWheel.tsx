import type { Id } from '../../types'
import { SPIN_DURATION_MS } from './roulette'
import styles from './RouletteWheel.module.css'

export interface WheelSlice {
  id: Id
  /** 아래 후보 목록과 같은 번호 */
  number: number
  name: string
}

interface RouletteWheelProps {
  slices: readonly WheelSlice[]
  rotation: number
  isSpinning: boolean
  winnerId: Id | null
}

const CENTER = 160
const RADIUS = 150
const NUMBER_Y = 38
const NAME_Y = 58
const MAX_NAME_LENGTH = 7

function toPoint(angle: number): string {
  const radians = ((angle - 90) * Math.PI) / 180
  const x = CENTER + RADIUS * Math.cos(radians)
  const y = CENTER + RADIUS * Math.sin(radians)
  return `${x.toFixed(2)} ${y.toFixed(2)}`
}

function getSlicePath(index: number, count: number): string {
  const sliceAngle = 360 / count
  return [
    `M ${CENTER} ${CENTER}`,
    `L ${toPoint(index * sliceAngle)}`,
    `A ${RADIUS} ${RADIUS} 0 0 1 ${toPoint((index + 1) * sliceAngle)}`,
    'Z',
  ].join(' ')
}

/** 이웃한 칸끼리 색이 겹치지 않게 한다. 칸이 홀수면 마지막 칸만 다른 색을 쓴다. */
function getToneClass(index: number, count: number): string {
  if (count % 2 === 1 && index === count - 1) return styles.toneLast
  return index % 2 === 0 ? styles.toneEven : styles.toneOdd
}

function shorten(name: string): string {
  return name.length > MAX_NAME_LENGTH
    ? `${name.slice(0, MAX_NAME_LENGTH - 1)}…`
    : name
}

/** 룰렛 그림. 같은 내용을 후보 목록과 결과가 글자로 알려 주므로 읽어 주지 않는다. */
export function RouletteWheel({
  slices,
  rotation,
  isSpinning,
  winnerId,
}: RouletteWheelProps) {
  const count = slices.length

  return (
    <div className={styles.frame} aria-hidden="true">
      <svg className={styles.pointer} viewBox="0 0 28 24" focusable="false">
        <path d="M2 2h24L14 22Z" />
      </svg>
      <svg className={styles.wheel} viewBox="0 0 320 320" focusable="false">
        <g
          className={styles.disc}
          style={{
            transform: `rotate(${rotation}deg)`,
            transitionDuration: isSpinning ? `${SPIN_DURATION_MS}ms` : '0ms',
          }}
        >
          <circle className={styles.base} cx={CENTER} cy={CENTER} r={RADIUS} />
          {slices.map((slice, index) => (
            <g key={slice.id}>
              {count > 1 && (
                <path
                  className={`${styles.slice} ${
                    slice.id === winnerId
                      ? styles.winner
                      : getToneClass(index, count)
                  }`}
                  d={getSlicePath(index, count)}
                />
              )}
              <g
                transform={`rotate(${((index + 0.5) * 360) / count} ${CENTER} ${CENTER})`}
              >
                <text className={styles.number} x={CENTER} y={NUMBER_Y}>
                  {slice.number}
                </text>
                <text className={styles.name} x={CENTER} y={NAME_Y}>
                  {shorten(slice.name)}
                </text>
              </g>
            </g>
          ))}
        </g>
        <circle className={styles.hub} cx={CENTER} cy={CENTER} r="20" />
      </svg>
    </div>
  )
}
