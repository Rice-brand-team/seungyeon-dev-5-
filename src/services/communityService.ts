/**
 * 커뮤니티 데이터 통로 (10번 파트).
 * 게시글 목록 · 검색 · 작성 · 수정 · 삭제 · 댓글 · 좋아요를 처리한다.
 */
import { LABELS } from '../constants/labels'
import seedPostsJson from '../mocks/communityPosts.json'
import type {
  ApiResponse,
  CommunityComment,
  CommunityCommentCreateInput,
  CommunityCommentRecord,
  CommunityPost,
  CommunityPostCreateInput,
  CommunityPostRecord,
  CommunityPostUpdateInput,
  CommunityQuery,
  Id,
} from '../types'
import { badRequest, forbidden, notFound } from './apiError'
import { createId } from './mockDb'
import {
  findUserById,
  getSessionUser,
  isAdminUser,
  requireSessionUser,
} from './session'
import { STORAGE_KEYS, readStorage, writeStorage } from './storage'

interface PostChanges {
  upserts: CommunityPostRecord[]
  deletedIds: Id[]
}

/** postId -> 좋아요 누른 userId 목록 */
type LikesByPost = Record<Id, Id[]>

const EMPTY_POST_CHANGES: PostChanges = { upserts: [], deletedIds: [] }
const seedPosts = seedPostsJson as CommunityPostRecord[]

const TITLE_MIN = 2
const TITLE_MAX = 80
const CONTENT_MIN = 10
const CONTENT_MAX = 2000
const COMMENT_MIN = 2
const COMMENT_MAX = 500

function readPostChanges(): PostChanges {
  const raw = readStorage<PostChanges>(
    STORAGE_KEYS.COMMUNITY_POSTS,
    EMPTY_POST_CHANGES,
  )
  return {
    upserts: Array.isArray(raw.upserts) ? raw.upserts : [],
    deletedIds: Array.isArray(raw.deletedIds) ? raw.deletedIds : [],
  }
}

function readAllPostRecords(): CommunityPostRecord[] {
  const { upserts, deletedIds } = readPostChanges()
  const byId = new Map<Id, CommunityPostRecord>()
  for (const post of seedPosts) byId.set(post.id, post)
  for (const post of upserts) byId.set(post.id, post)
  for (const id of deletedIds) byId.delete(id)
  return [...byId.values()]
}

function readAllComments(): CommunityCommentRecord[] {
  const stored = readStorage<CommunityCommentRecord[]>(
    STORAGE_KEYS.COMMUNITY_COMMENTS,
    [],
  )
  return Array.isArray(stored) ? stored : []
}

function readLikesMap(): LikesByPost {
  return readStorage<LikesByPost>(STORAGE_KEYS.COMMUNITY_LIKES, {})
}

function resolveAuthorName(userId: Id, isAnonymous: boolean): string {
  if (isAnonymous) return LABELS.ANONYMOUS
  const found = findUserById(userId)
  return found?.displayName ?? LABELS.UNKNOWN
}

function toCommunityPost(
  record: CommunityPostRecord,
  likesMap: LikesByPost,
  comments: readonly CommunityCommentRecord[],
  currentUserId: Id | null,
): CommunityPost {
  const likedUsers = Array.isArray(likesMap[record.id])
    ? likesMap[record.id]
    : []
  const commentCount = comments.filter((c) => c.postId === record.id).length

  return {
    ...record,
    authorDisplayName: resolveAuthorName(record.userId, record.isAnonymous),
    likeCount: likedUsers.length,
    isLiked: currentUserId !== null && likedUsers.includes(currentUserId),
    commentCount,
  }
}

function toCommunityComment(record: CommunityCommentRecord): CommunityComment {
  return {
    ...record,
    authorDisplayName: resolveAuthorName(record.userId, record.isAnonymous),
  }
}

function validatePostFields(title: string, content: string): {
  title: string
  content: string
} {
  const trimmedTitle = title.trim()
  const trimmedContent = content.trim()
  if (trimmedTitle.length < TITLE_MIN || trimmedTitle.length > TITLE_MAX) {
    throw badRequest(`제목은 ${TITLE_MIN}~${TITLE_MAX}자로 입력해 주세요.`)
  }
  if (
    trimmedContent.length < CONTENT_MIN ||
    trimmedContent.length > CONTENT_MAX
  ) {
    throw badRequest(`내용은 ${CONTENT_MIN}~${CONTENT_MAX}자로 입력해 주세요.`)
  }
  return { title: trimmedTitle, content: trimmedContent }
}

function findOwnPost(postId: Id): CommunityPostRecord {
  const user = requireSessionUser()
  const found = readAllPostRecords().find((item) => item.id === postId)
  if (!found) throw notFound('게시글')
  if (found.userId !== user.id) throw forbidden()
  return found
}

export const communityService = {
  async list(query: CommunityQuery = {}): Promise<ApiResponse<CommunityPost[]>> {
    const likesMap = readLikesMap()
    const comments = readAllComments()
    const currentUserId = getSessionUser()?.id ?? null
    const keyword = query.q?.trim().toLowerCase() ?? ''

    let posts = readAllPostRecords().map((record) =>
      toCommunityPost(record, likesMap, comments, currentUserId),
    )

    if (query.category) {
      posts = posts.filter((post) => post.category === query.category)
    }

    if (keyword) {
      posts = posts.filter((post) => {
        const haystacks = [
          post.title.toLowerCase(),
          post.content.toLowerCase(),
          (post.region ?? '').toLowerCase(),
          post.authorDisplayName.toLowerCase(),
        ]
        return haystacks.some((text) => text.includes(keyword))
      })
    }

    const sort = query.sort ?? 'latest'
    posts.sort((a, b) => {
      if (sort === 'popular') {
        if (b.likeCount !== a.likeCount) return b.likeCount - a.likeCount
        if (b.commentCount !== a.commentCount) {
          return b.commentCount - a.commentCount
        }
      }
      return b.createdAt.localeCompare(a.createdAt)
    })

    return { data: posts }
  },

  async getById(postId: Id): Promise<ApiResponse<CommunityPost>> {
    const record = readAllPostRecords().find((item) => item.id === postId)
    if (!record) throw notFound('게시글')
    const likesMap = readLikesMap()
    const comments = readAllComments()
    const currentUserId = getSessionUser()?.id ?? null
    return {
      data: toCommunityPost(record, likesMap, comments, currentUserId),
    }
  },

  async getMineById(postId: Id): Promise<ApiResponse<CommunityPost>> {
    const record = findOwnPost(postId)
    const likesMap = readLikesMap()
    const comments = readAllComments()
    const currentUserId = getSessionUser()?.id ?? null
    return {
      data: toCommunityPost(record, likesMap, comments, currentUserId),
    }
  },

  async create(
    input: CommunityPostCreateInput,
  ): Promise<ApiResponse<CommunityPost>> {
    const user = requireSessionUser()
    const { title, content } = validatePostFields(input.title, input.content)
    const now = new Date().toISOString()
    const record: CommunityPostRecord = {
      id: createId(),
      category: input.category,
      title,
      content,
      region: input.region?.trim() || null,
      userId: user.id,
      isAnonymous: input.isAnonymous,
      isDemo: user.authProvider === 'demo',
      createdAt: now,
      updatedAt: now,
    }

    const changes = readPostChanges()
    writeStorage<PostChanges>(STORAGE_KEYS.COMMUNITY_POSTS, {
      upserts: [...changes.upserts, record],
      deletedIds: changes.deletedIds.filter((id) => id !== record.id),
    })

    return this.getById(record.id)
  },

  async update(
    postId: Id,
    input: CommunityPostUpdateInput,
  ): Promise<ApiResponse<CommunityPost>> {
    const existing = findOwnPost(postId)
    const { title, content } = validatePostFields(
      input.title ?? existing.title,
      input.content ?? existing.content,
    )
    const updated: CommunityPostRecord = {
      ...existing,
      category: input.category ?? existing.category,
      title,
      content,
      region:
        input.region !== undefined
          ? input.region?.trim() || null
          : existing.region,
      isAnonymous: input.isAnonymous ?? existing.isAnonymous,
      updatedAt: new Date().toISOString(),
    }

    const changes = readPostChanges()
    writeStorage<PostChanges>(STORAGE_KEYS.COMMUNITY_POSTS, {
      upserts: [
        ...changes.upserts.filter((item) => item.id !== postId),
        updated,
      ],
      deletedIds: changes.deletedIds.filter((id) => id !== postId),
    })

    return this.getById(postId)
  },

  async remove(postId: Id): Promise<void> {
    const user = requireSessionUser()
    const found = readAllPostRecords().find((item) => item.id === postId)
    if (!found) throw notFound('게시글')
    if (found.userId !== user.id && !isAdminUser(user)) {
      throw forbidden()
    }
    const changes = readPostChanges()
    writeStorage<PostChanges>(STORAGE_KEYS.COMMUNITY_POSTS, {
      upserts: changes.upserts.filter((item) => item.id !== postId),
      deletedIds: [...new Set([...changes.deletedIds, postId])],
    })
  },

  async toggleLike(
    postId: Id,
  ): Promise<ApiResponse<{ isLiked: boolean; likeCount: number }>> {
    const user = requireSessionUser()
    const exists = readAllPostRecords().some((item) => item.id === postId)
    if (!exists) throw notFound('게시글')

    const likesMap = readLikesMap()
    const current = Array.isArray(likesMap[postId]) ? likesMap[postId] : []
    const alreadyLiked = current.includes(user.id)
    const next = alreadyLiked
      ? current.filter((id) => id !== user.id)
      : [...current, user.id]

    writeStorage<LikesByPost>(STORAGE_KEYS.COMMUNITY_LIKES, {
      ...likesMap,
      [postId]: next,
    })

    return {
      data: {
        isLiked: !alreadyLiked,
        likeCount: next.length,
      },
    }
  },

  async listComments(postId: Id): Promise<ApiResponse<CommunityComment[]>> {
    const exists = readAllPostRecords().some((item) => item.id === postId)
    if (!exists) throw notFound('게시글')

    const comments = readAllComments()
      .filter((comment) => comment.postId === postId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map(toCommunityComment)

    return { data: comments }
  },

  async addComment(
    input: CommunityCommentCreateInput,
  ): Promise<ApiResponse<CommunityComment>> {
    const user = requireSessionUser()
    const exists = readAllPostRecords().some((item) => item.id === input.postId)
    if (!exists) throw notFound('게시글')

    const content = input.content.trim()
    if (content.length < COMMENT_MIN || content.length > COMMENT_MAX) {
      throw badRequest(`댓글은 ${COMMENT_MIN}~${COMMENT_MAX}자로 입력해 주세요.`)
    }

    const record: CommunityCommentRecord = {
      id: createId(),
      postId: input.postId,
      userId: user.id,
      content,
      isAnonymous: input.isAnonymous,
      createdAt: new Date().toISOString(),
    }

    const all = readAllComments()
    writeStorage<CommunityCommentRecord[]>(STORAGE_KEYS.COMMUNITY_COMMENTS, [
      ...all,
      record,
    ])

    return { data: toCommunityComment(record) }
  },

  async removeComment(commentId: Id): Promise<void> {
    const user = requireSessionUser()
    const all = readAllComments()
    const target = all.find((item) => item.id === commentId)
    if (!target) throw notFound('댓글')
    if (target.userId !== user.id && !isAdminUser(user)) {
      throw forbidden()
    }

    writeStorage<CommunityCommentRecord[]>(
      STORAGE_KEYS.COMMUNITY_COMMENTS,
      all.filter((item) => item.id !== commentId),
    )
  },
}
