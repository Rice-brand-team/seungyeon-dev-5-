import { useEffect, useRef, useState } from 'react'
import type { Id, RestaurantCard } from '../../types'
import { GameResult } from './GameResult'
import {
  MAX_CANDIDATES,
  MIN_CANDIDATES,
  SPIN_DURATION_MS,
  getStopRotation,
  pickRandom,
} from './roulette'
import { RouletteWheel } from './RouletteWheel'
import styles from './RouletteGame.module.css'

interface RouletteGameProps {
  companyId: Id
  /** 조건에 맞는 식당 전부 (2곳 이상) */
  restaurants: readonly RestaurantCard[]
}

type Phase = 'ready' | 'spinning' | 'done'

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** 룰렛 — 가기 싫은 식당을 빼고 돌려서 한 곳을 정한다. 결과는 저장하지 않는다. */
export function RouletteGame({ companyId, restaurants }: RouletteGameProps) {
  const [candidates] = useState(() => pickRandom(restaurants, MAX_CANDIDATES))
  const [excludedIds, setExcludedIds] = useState<Id[]>([])
  const [phase, setPhase] = useState<Phase>('ready')
  const [winner, setWinner] = useState<RestaurantCard | null>(null)
  const [rotation, setRotation] = useState(0)
  const resultRef = useRef<HTMLElement | null>(null)

  const remaining = candidates.filter(({ id }) => !excludedIds.includes(id))
  const canSpin = remaining.length >= MIN_CANDIDATES
  const isSpinning = phase === 'spinning'
  const result = phase === 'done' ? winner : null

  useEffect(() => {
    if (!isSpinning) return
    const timer = window.setTimeout(() => setPhase('done'), SPIN_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [isSpinning])

  // 결과가 화면 밖에 있을 수 있어 그쪽으로 옮겨 주고, 화면 낭독기도 읽게 한다
  useEffect(() => {
    if (phase !== 'done') return
    resultRef.current?.focus({ preventScroll: true })
    resultRef.current?.scrollIntoView({ block: 'nearest' })
  }, [phase])

  function handleSpin() {
    if (!canSpin || isSpinning) return
    // 먼저 같은 확률로 뽑고, 그 칸에 멈추도록 돌린다
    const index = Math.floor(Math.random() * remaining.length)
    setWinner(remaining[index])
    setRotation(getStopRotation(rotation, index, remaining.length))
    setPhase('spinning')
    if (prefersReducedMotion()) setPhase('done')
  }

  function handleToggle(restaurantId: Id) {
    setExcludedIds((current) =>
      current.includes(restaurantId)
        ? current.filter((id) => id !== restaurantId)
        : [...current, restaurantId],
    )
    setWinner(null)
    setPhase('ready')
  }

  return (
    <div className={styles.game}>
      <div className={styles.play}>
        <RouletteWheel
          slices={candidates.flatMap(({ id, name }, index) =>
            excludedIds.includes(id) ? [] : { id, name, number: index + 1 },
          )}
          rotation={rotation}
          isSpinning={isSpinning}
          winnerId={result?.id ?? null}
        />
        {result ? (
          <GameResult
            ref={resultRef}
            companyId={companyId}
            restaurant={result}
            onRetry={handleSpin}
          />
        ) : (
          <>
            <button
              type="button"
              className={styles.spinButton}
              disabled={!canSpin || isSpinning}
              onClick={handleSpin}
            >
              {isSpinning ? '돌리는 중이에요' : '룰렛 돌리기'}
            </button>
            {!canSpin && (
              <p className={styles.hint} role="status">
                {MIN_CANDIDATES}곳 이상 남아야 돌릴 수 있어요.
              </p>
            )}
          </>
        )}
      </div>

      <section className={styles.candidates} aria-labelledby="roulette-list">
        <h2 id="roulette-list" className={styles.listTitle}>
          룰렛 후보{' '}
          <span className="bj-tabular-nums">
            {remaining.length}/{candidates.length}
          </span>
        </h2>
        <p className={styles.hint}>
          {restaurants.length > candidates.length
            ? `조건에 맞는 ${restaurants.length}곳 중 ${candidates.length}곳을 무작위로 골랐어요. `
            : ''}
          가기 싫은 곳은 빼 주세요. 뽑힐 확률은 모두 같아요.
        </p>
        <ol className={styles.list}>
          {candidates.map(({ id, name }, index) => {
            const isExcluded = excludedIds.includes(id)
            return (
              <li
                key={id}
                className={`${styles.item}${isExcluded ? ` ${styles.excluded}` : ''}`}
              >
                <span className={`${styles.number} bj-tabular-nums`}>
                  {index + 1}
                </span>
                <span className={styles.name}>{name}</span>
                <button
                  type="button"
                  className={styles.toggle}
                  disabled={isSpinning}
                  aria-label={`${name} ${isExcluded ? '다시 넣기' : '빼기'}`}
                  onClick={() => handleToggle(id)}
                >
                  {isExcluded ? '다시 넣기' : '빼기'}
                </button>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
