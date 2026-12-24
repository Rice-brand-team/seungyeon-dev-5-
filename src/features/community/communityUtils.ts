import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_SORTS,
  type CommunityCategory,
  type CommunityQuery,
  type CommunitySort,
} from '../../types'

export const COMMUNITY_CATEGORY_LABELS: Record<CommunityCategory, string> = {
  recommend: '맛집 추천',
  mate: '점심 메이트',
  solo: '혼밥 꿀팁',
  free: '자유 수다',
}

export const COMMUNITY_SORT_LABELS: Record<CommunitySort, string> = {
  latest: '최신순',
  popular: '인기순',
}

export const POST_TITLE_MIN = 2
export const POST_TITLE_MAX = 80
export const POST_CONTENT_MIN = 10
export const POST_CONTENT_MAX = 2000
export const COMMENT_MIN = 2
export const COMMENT_MAX = 500

function isCommunityCategory(value: string): value is CommunityCategory {
  return (COMMUNITY_CATEGORIES as readonly string[]).includes(value)
}

function isCommunitySort(value: string): value is CommunitySort {
  return (COMMUNITY_SORTS as readonly string[]).includes(value)
}

export function parseCommunityQuery(search: string): CommunityQuery {
  const params = new URLSearchParams(search)
  const rawCategory = params.get('category') ?? ''
  const rawSort = params.get('sort') ?? ''
  const q = params.get('q') ?? ''

  return {
    category: isCommunityCategory(rawCategory) ? rawCategory : undefined,
    q: q.trim() ? q : undefined,
    sort: isCommunitySort(rawSort) ? rawSort : 'latest',
  }
}

export function serializeCommunityQuery(query: CommunityQuery): string {
  const params = new URLSearchParams()
  if (query.category) params.set('category', query.category)
  if (query.q?.trim()) params.set('q', query.q.trim())
  if (query.sort && query.sort !== 'latest') params.set('sort', query.sort)
  return params.toString()
}

export function formatCommunityDate(isoDate: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Seoul',
  }).format(new Date(isoDate))
}

export interface PostDraft {
  category: CommunityCategory
  title: string
  content: string
  region: string
  isAnonymous: boolean
}

export interface PostFieldErrors {
  title?: string
  content?: string
}

export function validatePostDraft(draft: PostDraft): PostFieldErrors {
  const errors: PostFieldErrors = {}
  const trimmedTitle = draft.title.trim()
  const trimmedContent = draft.content.trim()

  if (trimmedTitle.length < POST_TITLE_MIN) {
    errors.title = `제목은 ${POST_TITLE_MIN}자 이상 입력해 주세요.`
  } else if (trimmedTitle.length > POST_TITLE_MAX) {
    errors.title = `제목은 ${POST_TITLE_MAX}자 이하로 입력해 주세요.`
  }

  if (trimmedContent.length < POST_CONTENT_MIN) {
    errors.content = `내용은 ${POST_CONTENT_MIN}자 이상 입력해 주세요.`
  } else if (trimmedContent.length > POST_CONTENT_MAX) {
    errors.content = `내용은 ${POST_CONTENT_MAX}자 이하로 입력해 주세요.`
  }

  return errors
}

export function validateCommentContent(content: string): string | undefined {
  const trimmed = content.trim()
  if (trimmed.length < COMMENT_MIN) {
    return `댓글은 ${COMMENT_MIN}자 이상 입력해 주세요.`
  }
  if (trimmed.length > COMMENT_MAX) {
    return `댓글은 ${COMMENT_MAX}자 이하로 입력해 주세요.`
  }
  return undefined
}
