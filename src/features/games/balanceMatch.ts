/**
 * 밸런스게임 질문 목록(balanceQuestions.ts)의 모양과, 답에 맞는 식당을 찾는 방법.
 * 질문만 고칠 때는 이 파일을 볼 필요가 없다.
 */
import type { Category, RestaurantCard } from '../../types'

/** 게임에 쓰는 식당 한 곳. 메뉴 이름으로 맛과 형태를 짐작한다. */
export interface BalanceCandidate {
  restaurant: RestaurantCard
  menuNames: readonly string[]
}

const VALUE_PRICE_KRW = 9000
const HIGH_SCORE = 85
const GROUP_CAPACITY = 6

/** 식당 정보로 고르는 기준. 모르는 값(null)은 맞지 않는 것으로 친다. */
const TRAITS = {
  solo: ({ soloFriendly }) => soloFriendly === true,
  group: ({ maxTableCapacity }) => (maxTableCapacity ?? 0) >= GROUP_CAPACITY,
  cheap: ({ priceKRW }) => priceKRW !== null && priceKRW <= VALUE_PRICE_KRW,
  highScore: ({ score }) => (score ?? 0) >= HIGH_SCORE,
} satisfies Record<string, (restaurant: RestaurantCard) => boolean>

export interface BalanceOption {
  label: string
  menus?: readonly string[]
  exceptMenus?: readonly string[]
  withoutMenus?: readonly string[]
  trait?: keyof typeof TRAITS
}

export interface BalanceQuestion {
  prompt: string
  topic?: string
  /** 2개 이상이어야 한다 */
  options: readonly [BalanceOption, BalanceOption, ...BalanceOption[]]
}

export type QuestionGroup = 'taste' | 'form' | 'ingredient' | 'style'

/** 칸마다 질문이 1개 이상 있어야 한다 */
export type BalanceQuestionList = Record<
  QuestionGroup,
  readonly [BalanceQuestion, ...BalanceQuestion[]]
>

export interface FirstQuestion {
  prompt: string
  categories: readonly Category[]
}

function includesAny(name: string, words: readonly string[]): boolean {
  return words.some((word) => name.includes(word))
}

/** 결과에 반영할 수 있는 답인지. 아니면 재미로만 묻는 답이다. */
export function isMatchable(option: BalanceOption): boolean {
  return Boolean(option.menus || option.withoutMenus || option.trait)
}

/** 답이 식당과 맞는지. 조건을 여러 개 적었으면 모두 맞아야 한다. */
export function matchesOption(
  option: BalanceOption,
  { restaurant, menuNames }: BalanceCandidate,
): boolean {
  if (!isMatchable(option)) return false
  const { menus, exceptMenus = [], withoutMenus, trait } = option

  if (
    menus &&
    !menuNames.some(
      (name) => includesAny(name, menus) && !includesAny(name, exceptMenus),
    )
  ) {
    return false
  }
  if (
    withoutMenus &&
    // 메뉴를 모르면 없다고 하지 않는다
    (menuNames.length === 0 ||
      menuNames.some((name) => includesAny(name, withoutMenus)))
  ) {
    return false
  }
  return trait === undefined || TRAITS[trait](restaurant)
}
