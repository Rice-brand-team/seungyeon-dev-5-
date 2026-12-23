import { useEffect, useRef, useState } from 'react'
import { CATEGORY_LABELS } from '../../constants/labels'
import type { Category, Id } from '../../types'
import {
  OPTION_COUNT,
  QUESTION_COUNT,
  filterByCategory,
  getPlayableCategories,
  getResults,
  pickRounds,
  type BalanceRound,
} from './balance'
import type { BalanceCandidate, BalanceOption } from './balanceMatch'
import { FIRST_QUESTION } from './balanceQuestions'
import { BalanceResults } from './BalanceResults'
import { pickRandom } from './roulette'
import styles from './BalanceGame.module.css'

interface BalanceGameProps {
  companyId: Id
  /** 조건에 맞는 식당 전부, 가까운 순. 음식 종류가 2가지 이상이어야 한다. */
  candidates: readonly BalanceCandidate[]
  /** 고른 음식 종류로 거른 맛집 목록 주소 */
  getListPath: (category: Category) => string
}

function pickCategories(candidates: readonly BalanceCandidate[]): Category[] {
  return pickRandom(getPlayableCategories(candidates), OPTION_COUNT)
}

/** 밸런스게임 — 둘 중 하나를 5번 고르면 식당을 정해 준다. 결과는 저장하지 않는다. */
export function BalanceGame({
  companyId,
  candidates,
  getListPath,
}: BalanceGameProps) {
  const [categories, setCategories] = useState(() => pickCategories(candidates))
  const [category, setCategory] = useState<Category | null>(null)
  const [rounds, setRounds] = useState<BalanceRound[]>([])
  const [previousIds, setPreviousIds] = useState<string[]>([])
  /** 2~5번 답. 1번 답은 category에 있다. */
  const [answers, setAnswers] = useState<BalanceOption[]>([])
  /** 지금 질문 번호. QUESTION_COUNT를 넘으면 결과를 보여 준다. */
  const [step, setStep] = useState(1)
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const hasMovedRef = useRef(false)

  // 누른 버튼이 사라지므로 다음 질문이나 결과로 초점을 옮긴다 (처음 열 때는 제외)
  useEffect(() => {
    if (hasMovedRef.current) headingRef.current?.focus()
  }, [step])

  function moveTo(nextStep: number) {
    hasMovedRef.current = true
    setStep(nextStep)
  }

  function handleCategory(selected: Category) {
    if (selected !== category) {
      setCategory(selected)
      setRounds(pickRounds(filterByCategory(candidates, selected), previousIds))
      setAnswers([])
    }
    moveTo(2)
  }

  function handleAnswer(option: BalanceOption) {
    setAnswers((current) => [...current.slice(0, step - 2), option])
    moveTo(step + 1)
  }

  function handleRestart() {
    setPreviousIds(rounds.map(({ id }) => id))
    setCategories(pickCategories(candidates))
    setCategory(null)
    setRounds([])
    setAnswers([])
    moveTo(1)
  }

  if (step > QUESTION_COUNT && category) {
    return (
      <BalanceResults
        headingRef={headingRef}
        companyId={companyId}
        categoryLabel={CATEGORY_LABELS[category]}
        results={getResults(filterByCategory(candidates, category), answers)}
        answers={answers}
        listPath={getListPath(category)}
        onRestart={handleRestart}
      />
    )
  }

  const round = step === 1 ? null : rounds[step - 2]
  const choices = round
    ? round.options.map((option) => ({
        label: option.label,
        isSelected: answers[step - 2]?.label === option.label,
        select: () => handleAnswer(option),
      }))
    : categories.map((item) => ({
        label: CATEGORY_LABELS[item],
        isSelected: item === category,
        select: () => handleCategory(item),
      }))

  return (
    <section className={styles.game} aria-labelledby="balance-question">
      <div
        className={styles.progress}
        role="progressbar"
        aria-label="질문 진행"
        aria-valuemin={1}
        aria-valuemax={QUESTION_COUNT}
        aria-valuenow={step}
      >
        <span style={{ width: `${(step / QUESTION_COUNT) * 100}%` }} />
      </div>
      <h2
        ref={headingRef}
        id="balance-question"
        className={styles.prompt}
        tabIndex={-1}
      >
        <span className={`${styles.count} bj-tabular-nums`}>
          질문 {step}/{QUESTION_COUNT}
        </span>{' '}
        {round?.prompt ?? FIRST_QUESTION.prompt}
      </h2>
      <div className={styles.options}>
        {choices.map(({ label, isSelected, select }) => (
          <button
            // 같은 글이라도 질문이 바뀌면 새 버튼이다
            key={`${step}-${label}`}
            type="button"
            className={`${styles.option}${isSelected ? ` ${styles.selected}` : ''}`}
            onClick={(event) => {
              // 두 번 빠르게 눌렀을 때 다음 질문까지 답하지 않게 한다
              if (event.detail <= 1) select()
            }}
          >
            {label}
          </button>
        ))}
        <span className={styles.versus} aria-hidden="true">
          VS
        </span>
      </div>
      {step > 1 && (
        <button
          type="button"
          className={styles.back}
          onClick={() => moveTo(step - 1)}
        >
          이전 질문
        </button>
      )}
    </section>
  )
}
