/**
 * 밸런스게임 계산 — 질문 고르기와 결과 순서.
 * 1번은 음식 종류, 2~4번은 맛 · 형태 · 재료, 5번은 스타일이나 재미 질문이다.
 */
import type { Category } from '../../types'
import {
  isMatchable,
  matchesOption,
  type BalanceCandidate,
  type BalanceOption,
  type QuestionGroup,
} from './balanceMatch'
import { BALANCE_QUESTIONS, FIRST_QUESTION } from './balanceQuestions'
import { pickRandom } from './roulette'

export const QUESTION_COUNT = 5
export const OPTION_COUNT = 2
export const MAX_RESULTS = 3

/** 2~4번 질문을 뽑는 칸 */
const MATCH_GROUPS: readonly QuestionGroup[] = ['taste', 'form', 'ingredient']

/** 화면에 나갈 질문. 선택지는 항상 2개다. */
export interface BalanceRound {
  id: string
  prompt: string
  options: readonly BalanceOption[]
}

interface PoolQuestion extends BalanceRound {
  topic: string
}

/** 질문에 이름표를 붙인다. 목록에 번호를 적지 않아도 되게 선택지 글로 구분한다. */
function getPool(group: QuestionGroup): PoolQuestion[] {
  return BALANCE_QUESTIONS[group].map(({ prompt, topic, options }) => {
    const id = options.map(({ label }) => label).join('/')
    return { id, prompt, options, topic: topic ?? id }
  })
}

export interface BalanceResult {
  candidate: BalanceCandidate
  /** 이 식당과 맞는 답 */
  matched: readonly BalanceOption[]
}

/** 식당이 1곳 이상 있는 음식 종류 */
export function getPlayableCategories(
  candidates: readonly BalanceCandidate[],
): Category[] {
  return FIRST_QUESTION.categories.filter((category) =>
    candidates.some(({ restaurant }) => restaurant.category === category),
  )
}

export function filterByCategory(
  candidates: readonly BalanceCandidate[],
  category: Category,
): BalanceCandidate[] {
  return candidates.filter(
    ({ restaurant }) => restaurant.category === category,
  )
}

/** 두 답에 따라 식당 순서가 달라질 수 있는지 */
function splits(
  options: readonly BalanceOption[],
  candidates: readonly BalanceCandidate[],
): boolean {
  return candidates.some((candidate) => {
    const [first, second] = options.map((option) =>
      matchesOption(option, candidate),
    )
    return first !== second
  })
}

/**
 * 고른 음식 종류에 맞춰 2~5번 질문을 뽑는다.
 * 2~4번은 식당 순서를 가르는 질문을 먼저 쓰고, 바로 앞 게임의 질문은 되도록 피한다.
 */
export function pickRounds(
  candidates: readonly BalanceCandidate[],
  previousIds: readonly string[],
): BalanceRound[] {
  const usedTopics = new Set<string>()

  function pick(
    pool: readonly PoolQuestion[],
    prefersSplit: boolean,
  ): BalanceRound {
    const unusedTopics = pool.filter(({ topic }) => !usedTopics.has(topic))
    // 질문이 적어 비슷한 것만 남았으면 그중에서라도 뽑는다
    const available = unusedTopics.length > 0 ? unusedTopics : pool
    const rounds = pickRandom(available, available.length).map((question) => ({
      ...question,
      options: pickRandom(question.options, OPTION_COUNT),
    }))
    const fresh = rounds.filter(({ id }) => !previousIds.includes(id))
    const splitting = (list: typeof rounds) =>
      prefersSplit
        ? list.find(({ options }) => splits(options, candidates))
        : undefined
    const round =
      splitting(fresh) ?? splitting(rounds) ?? fresh[0] ?? rounds[0]
    usedTopics.add(round.topic)
    return round
  }

  return [
    ...MATCH_GROUPS.map((group) => pick(getPool(group), true)),
    // 식당 자료로 알 수 없는 질문은 마지막에 재미로만 묻는다
    pick(
      [
        ...getPool('style'),
        ...MATCH_GROUPS.flatMap(getPool).filter(
          ({ options }) => !options.some(isMatchable),
        ),
      ],
      false,
    ),
  ]
}

/** 답과 많이 맞는 순서로 최대 3곳. 같으면 받은 순서(가까운 순)를 지킨다. */
export function getResults(
  candidates: readonly BalanceCandidate[],
  answers: readonly BalanceOption[],
): BalanceResult[] {
  return candidates
    .map((candidate) => ({
      candidate,
      matched: answers.filter((answer) => matchesOption(answer, candidate)),
    }))
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, MAX_RESULTS)
}
