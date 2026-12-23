/**
 * 밥 한 공기 그림. 점수만큼 그릇 안에서 차오르고, 고봉밥(75점)은 그릇 위로
 * 수북이 쌓인다. 진수성찬(90점)만 테두리 밖으로 넘친다.
 * 그림만으로는 점수를 알 수 없으므로 옆에 항상 숫자를 함께 적는다.
 */
import { useId } from 'react'
import { getRiceBowlShapeIndex } from '../../utils/riceBowl'
import styles from './RiceBowl.module.css'

interface RiceBowlProps {
  score: number
  /** 가로 크기(px) */
  size: number
}

type Circle = readonly [x: number, y: number, radius: number]
type Grain = readonly [x: number, y: number, angle: number]

const BOWL = 'M32 80 C34 110 54 128 64 128 H96 C106 128 126 110 128 80 Z'
/** 그릇 벽을 뺀 안쪽. 밥이 얼마나 찼는지 보이는 곳이다. */
const CAVITY = 'M121 80 L120 80 C118 104 103 119 94 119 H66 C57 119 42 104 40 80 L39 80 Z'
const RIM_Y = 80
const BOTTOM_Y = 119
const FULL_SHAPE = 3
const HEAPED_SHAPE = 4
const FEAST_SHAPE = 5
/** 이 점수에서 밥이 테두리까지 찬다 */
const FULL_SCORE = 60
/** 이보다 작으면 선을 굵게 하고 밥알을 뺀다 */
const SMALL_SIZE = 64

/** 테두리를 넘어 그릇 앞으로 흘러내리는 밥 */
const SPILL: readonly Circle[] = [
  [34, 78, 9], [45, 81, 9], [57, 80, 9], [69, 82, 9], [81, 80, 9],
  [93, 82, 9], [105, 80, 9], [116, 81, 9], [126, 78, 9],
  [28, 87, 8], [31, 97, 7], [52, 91, 8], [54, 101, 6],
  [99, 91, 8], [127, 88, 8], [104, 98, 6],
]
/** 바닥에 쌓인 밥 */
const PILES: readonly Circle[] = [
  [24, 135, 7], [35, 134, 8], [46, 136, 6],
  [116, 136, 6], [127, 134, 8], [138, 135, 7],
]

/** 떨어지는 밥알 */
const FALLING: readonly Grain[] = [
  [17, 104, 60], [27, 117, 20], [141, 106, -55], [131, 119, -15],
]
/** 쌓인 밥 위의 밥알 무늬. 봉우리 높이에 대한 비율로 놓는다. */
const TEXTURE: readonly Grain[] = [
  [80, 0.82, 10], [66, 0.64, -35], [94, 0.62, 40], [79, 0.46, -10],
  [55, 0.36, 25], [106, 0.34, -30], [68, 0.24, 50], [92, 0.22, -5],
]

/** 그릇 안 밥알 무늬. 밥 표면에서 내려간 거리로 놓는다. */
const INSIDE: readonly Grain[] = [
  [58, 13, 20], [78, 11, -30], [99, 14, 35], [68, 24, -15], [89, 25, 10],
  [77, 35, 40],
]

/** 겹친 동그라미를 한 덩어리로 보이게 그린다 (테두리를 먼저, 속을 나중에). */
function Clump({ circles }: { circles: readonly Circle[] }) {
  return (
    <>
      {[styles.clumpEdge, styles.clump].map((className) => (
        <g className={className} key={className}>
          {circles.map(([x, y, radius]) => (
            <circle cx={x} cy={y} r={radius} key={`${x}-${y}`} />
          ))}
        </g>
      ))}
    </>
  )
}

function Grains({ grains }: { grains: readonly Grain[] }) {
  return grains.map(([x, y, angle]) => (
    <ellipse
      className={styles.grain}
      cx={x}
      cy={y}
      rx={5}
      ry={2.8}
      transform={`rotate(${angle} ${x} ${y})`}
      key={`${x}-${y}`}
    />
  ))
}

/** 그릇 위로 솟은 밥. 높을수록 뾰족한 고봉이 된다. */
function getMound(height: number): Circle[] {
  const edge = Array.from({ length: 13 }, (_, index): Circle => {
    const angle = (Math.PI * index) / 12
    return [
      80 - Math.cos(angle) * 37,
      RIM_Y - Math.sin(angle) ** 1.15 * (height - 9),
      index % 2 === 0 ? 10 : 9,
    ]
  })
  // 가장자리 안쪽이 비지 않게 큰 동그라미로 채운다
  return [
    ...edge,
    [80, RIM_Y - height * 0.45, height * 0.42],
    [60, RIM_Y - height * 0.25, 20],
    [100, RIM_Y - height * 0.25, 20],
    [80, RIM_Y - 6, 22],
  ]
}

/** 그릇 안 밥의 표면 */
function getSurface(y: number): Circle[] {
  return Array.from({ length: 11 }, (_, index): Circle => [
    30 + index * 10,
    y + (index % 2 === 0 ? 7 : 5),
    7.5,
  ])
}

/** 꽉 찬 그릇 위로 살짝 솟은 밥. 아직 넘치지는 않는다. */
const FULL_TOP: readonly Circle[] = Array.from({ length: 9 }, (_, index) => [
  47 + index * 8.25,
  RIM_Y + 2 - Math.sin((Math.PI * index) / 8) * 9,
  8,
])

export function RiceBowl({ score, size }: RiceBowlProps) {
  const clipId = useId()
  const shape = getRiceBowlShapeIndex(score)
  const isHeaped = shape >= HEAPED_SHAPE
  const isFeast = shape >= FEAST_SHAPE
  const isFull = shape === FULL_SHAPE
  const moundHeight = isFeast ? 72 : 56
  // 꽉 차면 표면 선이 그릇 안에 남지 않게 테두리 위로 올린다
  const surfaceY = isFull
    ? RIM_Y - 10
    : BOTTOM_Y - (score / FULL_SCORE) * (BOTTOM_Y - RIM_Y)

  return (
    <svg
      className={`${styles.bowl}${size < SMALL_SIZE ? ` ${styles.small}` : ''}`}
      viewBox="0 0 160 146"
      width={size}
      height={Math.round((size * 146) / 160)}
      aria-hidden="true"
      focusable="false"
    >
      {isHeaped && (
        <g className={styles.rise}>
          <Clump circles={getMound(moundHeight)} />
          <Grains
            grains={TEXTURE.map(([x, ratio, angle]) => [
              x,
              RIM_Y - ratio * moundHeight,
              angle,
            ])}
          />
        </g>
      )}

      {isFull && (
        <g className={styles.rise}>
          <Clump circles={FULL_TOP} />
        </g>
      )}

      <path className={styles.foot} d="M62 126 H98 L95 137 H65 Z" />
      <path className={styles.body} d={BOWL} />
      {!isHeaped && (
        <>
          <path className={styles.cavity} d={CAVITY} />
          {score > 0 && (
            <g clipPath={`url(#${clipId})`}>
              <clipPath id={clipId}>
                <path d={CAVITY} />
              </clipPath>
              <g className={styles.rise}>
                <Clump circles={getSurface(surfaceY)} />
                <rect
                  className={styles.clump}
                  x="30"
                  y={surfaceY + 7}
                  width="100"
                  height={BOTTOM_Y}
                />
                <Grains
                  grains={INSIDE.map(([x, depth, angle]) => [
                    x,
                    surfaceY + depth,
                    angle,
                  ])}
                />
              </g>
            </g>
          )}
        </>
      )}
      <path className={styles.outline} d={BOWL} />

      {isFeast && (
        <>
          <Clump circles={SPILL} />
          <Clump circles={PILES} />
          <Grains grains={FALLING} />
        </>
      )}
    </svg>
  )
}
