import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { LABELS } from '../../constants/labels'
import { toLogin } from '../../constants/routes'
import { communityService, isApiError } from '../../services'
import type { CommunityComment, Id, User } from '../../types'
import { CommunityDeleteDialog } from './CommunityDeleteDialog'
import {
  COMMENT_MAX,
  COMMENT_MIN,
  formatCommunityDate,
  validateCommentContent,
} from './communityUtils'
import styles from './CommunityComments.module.css'

export interface CommunityCommentsProps {
  postId: Id
  currentUser: User | null
  onCountChange?: (nextCount: number) => void
}

export function CommunityComments({
  postId,
  currentUser,
  onCountChange,
}: CommunityCommentsProps) {
  const location = useLocation()
  const [comments, setComments] = useState<CommunityComment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [content, setContent] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<Id | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadComments() {
      setLoading(true)
      setLoadError('')
      try {
        const { data } = await communityService.listComments(postId)
        if (!active) return
        setComments(data)
        onCountChange?.(data.length)
      } catch {
        if (active) setLoadError('댓글을 불러오지 못했어요.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadComments()
    return () => {
      active = false
    }
  }, [postId, onCountChange])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!currentUser || submitting) return

    const validationError = validateCommentContent(content)
    if (validationError) {
      setFormError(validationError)
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      const { data: created } = await communityService.addComment({
        postId,
        content,
        isAnonymous,
      })
      const next = [...comments, created]
      setComments(next)
      setContent('')
      setIsAnonymous(false)
      onCountChange?.(next.length)
    } catch (error) {
      setFormError(
        isApiError(error)
          ? error.message
          : '댓글을 등록하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deletingId || isDeleting) return
    setIsDeleting(true)
    setFormError('')
    try {
      await communityService.removeComment(deletingId)
      const next = comments.filter((item) => item.id !== deletingId)
      setComments(next)
      setDeletingId(null)
      onCountChange?.(next.length)
    } catch (error) {
      setDeletingId(null)
      setFormError(
        isApiError(error)
          ? error.message
          : '댓글을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <section className={styles.section} aria-labelledby="community-comments-title">
      <h2 className={styles.heading} id="community-comments-title">
        댓글 <span className="bj-tabular-nums">{comments.length}</span>
      </h2>

      {loading && (
        <p className={styles.meta} role="status">
          댓글을 불러오고 있어요.
        </p>
      )}

      {!loading && loadError && (
        <p className={styles.error} role="alert">
          {loadError}
        </p>
      )}

      {!loading && !loadError && comments.length === 0 && (
        <p className={styles.meta}>아직 등록된 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>
      )}

      {!loading && comments.length > 0 && (
        <ul className={styles.list}>
          {comments.map((comment) => {
            const isOwner =
              currentUser !== null && comment.userId === currentUser.id
            const canDelete = isOwner || currentUser?.role === 'admin'
            return (
              <li key={comment.id} className={styles.item}>
                <div className={styles.itemTop}>
                  <span className={styles.author}>
                    {comment.authorDisplayName} ·{' '}
                    <span className="bj-tabular-nums">
                      {formatCommunityDate(comment.createdAt)}
                    </span>
                  </span>
                  {canDelete && (
                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => setDeletingId(comment.id)}
                    >
                      {isOwner ? '삭제' : '관리자 삭제'}
                    </button>
                  )}
                </div>
                <p className={styles.content}>{comment.content}</p>
              </li>
            )
          })}
        </ul>
      )}

      {currentUser ? (
        <form
          className={styles.form}
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
        >
          <div className={styles.labelRow}>
            <label className={styles.label} htmlFor="community-comment-input">
              댓글 쓰기
            </label>
            <span className={`${styles.charCount} bj-tabular-nums`}>
              {content.trim().length}/{COMMENT_MAX}
            </span>
          </div>
          <textarea
            id="community-comment-input"
            className={`${styles.textarea}${formError ? ` ${styles.textareaError}` : ''}`}
            maxLength={COMMENT_MAX}
            value={content}
            placeholder={`댓글을 ${COMMENT_MIN}자 이상 입력해 주세요`}
            disabled={submitting}
            onChange={(event) => {
              setContent(event.currentTarget.value)
              if (formError) setFormError('')
            }}
          />
          {formError && (
            <p className={styles.error} role="alert">
              {formError}
            </p>
          )}
          <div className={styles.formFooter}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={isAnonymous}
                disabled={submitting}
                onChange={(event) => setIsAnonymous(event.currentTarget.checked)}
              />
              <span>익명</span>
            </label>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting}
            >
              {submitting ? '등록 중…' : '댓글 등록하기'}
            </button>
          </div>
        </form>
      ) : (
        <div className={styles.loginPrompt}>
          <p className={styles.meta}>댓글을 작성하려면 먼저 로그인해야 해요.</p>
          <Link
            to={toLogin(location.pathname + location.search)}
            className={styles.loginLink}
          >
            {LABELS.LOGIN}
          </Link>
        </div>
      )}

      <CommunityDeleteDialog
        open={deletingId !== null}
        title="댓글을 삭제할까요?"
        description="삭제한 댓글은 다시 되돌릴 수 없어요."
        isDeleting={isDeleting}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </section>
  )
}
