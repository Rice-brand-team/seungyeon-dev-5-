import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ROUTES, toCommunityEdit } from '../constants/routes'
import { CommunityComments } from '../features/community/CommunityComments'
import { CommunityDeleteDialog } from '../features/community/CommunityDeleteDialog'
import { CommunityLikeButton } from '../features/community/CommunityLikeButton'
import {
  COMMUNITY_CATEGORY_LABELS,
  formatCommunityDate,
} from '../features/community/communityUtils'
import { communityService, isApiError, userService } from '../services'
import type { CommunityPost, User } from '../types'
import styles from './CommunityPostDetailPage.module.css'

type DetailStatus = 'loading' | 'ready' | 'notFound' | 'error'

export function CommunityPostDetailPage() {
  const { id: postId } = useParams()
  const navigate = useNavigate()

  const [status, setStatus] = useState<DetailStatus>('loading')
  const [post, setPost] = useState<CommunityPost | null>(null)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      if (!postId) {
        setStatus('notFound')
        return
      }
      setStatus('loading')
      try {
        const [{ data: loadedPost }, { data: me }] = await Promise.all([
          communityService.getById(postId),
          userService.getMeOrNull(),
        ])
        if (!active) return
        setPost(loadedPost)
        setCurrentUser(me)
        setStatus('ready')
      } catch (error) {
        if (!active) return
        setStatus(
          isApiError(error) && error.status === 404 ? 'notFound' : 'error',
        )
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [postId])

  async function handleConfirmDelete() {
    if (!postId || isDeleting) return
    setIsDeleting(true)
    setActionError('')
    try {
      await communityService.remove(postId)
      setDeleteOpen(false)
      navigate(ROUTES.COMMUNITY, { replace: true })
    } catch (error) {
      setDeleteOpen(false)
      setActionError(
        isApiError(error)
          ? error.message
          : '게시글을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const isOwner = Boolean(post && currentUser && post.userId === currentUser.id)
  const isAdmin = currentUser?.role === 'admin'
  const canDelete = isOwner || isAdmin

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <Link to={ROUTES.COMMUNITY} className={styles.backLink}>
            <span
              className="material-symbols-rounded material-symbols-rounded--sm"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>커뮤니티 목록</span>
          </Link>
        </div>

        {status === 'loading' && (
          <div className={styles.stateBox} role="status" aria-live="polite">
            <p className={styles.stateDesc}>게시글을 불러오고 있어요.</p>
          </div>
        )}

        {(status === 'notFound' || status === 'error') && (
          <div className={styles.stateBox} role="alert">
            <h1 className={styles.stateTitle}>
              {status === 'notFound'
                ? '게시글을 찾을 수 없어요'
                : '게시글을 불러오지 못했어요'}
            </h1>
            <p className={styles.stateDesc}>
              삭제된 게시글이거나 주소가 잘못되었을 수 있어요.
            </p>
            <Link to={ROUTES.COMMUNITY} className={styles.primaryLink}>
              커뮤니티 목록으로 가기
            </Link>
          </div>
        )}

        {status === 'ready' && post && (
          <>
            <article className={styles.article}>
              <header className={styles.header}>
                <div className={styles.badgeRow}>
                  <span className={styles.categoryBadge}>
                    {COMMUNITY_CATEGORY_LABELS[post.category]}
                  </span>
                  {post.region && (
                    <span className={styles.region}>{post.region}</span>
                  )}
                </div>

                <h1 className={styles.title}>{post.title}</h1>

                <div className={styles.metaRow}>
                  <span className={styles.meta}>
                    {post.authorDisplayName} ·{' '}
                    <span className="bj-tabular-nums">
                      {formatCommunityDate(post.createdAt)}
                    </span>
                  </span>

                  {canDelete && (
                    <div className={styles.ownerActions}>
                      {isOwner && (
                        <Link
                          to={toCommunityEdit(post.id)}
                          className={styles.secondaryButton}
                        >
                          수정
                        </Link>
                      )}
                      <button
                        type="button"
                        className={styles.dangerButton}
                        onClick={() => setDeleteOpen(true)}
                      >
                        {isOwner ? '삭제' : '관리자 삭제'}
                      </button>
                    </div>
                  )}
                </div>
              </header>

              <div className={styles.body}>{post.content}</div>

              <div className={styles.reactionRow}>
                <CommunityLikeButton
                  postId={post.id}
                  initialLiked={post.isLiked}
                  initialCount={post.likeCount}
                />
              </div>

              {actionError && (
                <p className={styles.error} role="alert">
                  {actionError}
                </p>
              )}
            </article>

            <CommunityComments postId={post.id} currentUser={currentUser} />
          </>
        )}

        <CommunityDeleteDialog
          open={deleteOpen}
          isDeleting={isDeleting}
          onCancel={() => setDeleteOpen(false)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
    </div>
  )
}
