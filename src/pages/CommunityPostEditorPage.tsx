import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES, toCommunityDetail, toLogin } from '../constants/routes'
import { CommunityDeleteDialog } from '../features/community/CommunityDeleteDialog'
import {
  COMMUNITY_CATEGORY_LABELS,
  POST_CONTENT_MAX,
  POST_CONTENT_MIN,
  POST_TITLE_MAX,
  POST_TITLE_MIN,
  validatePostDraft,
  type PostFieldErrors,
} from '../features/community/communityUtils'
import { communityService, isApiError, userService } from '../services'
import {
  COMMUNITY_CATEGORIES,
  type CommunityCategory,
  type User,
} from '../types'
import styles from './CommunityPostEditorPage.module.css'

export interface CommunityPostEditorPageProps {
  mode: 'new' | 'edit'
}

type EditorStatus = 'loading' | 'unauthenticated' | 'ready' | 'forbidden' | 'notFound' | 'error'

export function CommunityPostEditorPage({
  mode,
}: CommunityPostEditorPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { id: postId } = useParams()

  const [status, setStatus] = useState<EditorStatus>('loading')
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [category, setCategory] = useState<CommunityCategory>('recommend')
  const [title, setTitle] = useState('')
  const [region, setRegion] = useState('')
  const [content, setContent] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<PostFieldErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      setStatus('loading')
      setSubmitError('')
      try {
        const { data: user } = await userService.getMeOrNull()
        if (!active) return
        setCurrentUser(user)
        if (!user) {
          setStatus('unauthenticated')
          return
        }

        if (mode === 'edit') {
          if (!postId) {
            setStatus('notFound')
            return
          }
          const { data: post } = await communityService.getMineById(postId)
          if (!active) return
          setCategory(post.category)
          setTitle(post.title)
          setRegion(post.region ?? '')
          setContent(post.content)
          setIsAnonymous(post.isAnonymous)
        }

        if (active) setStatus('ready')
      } catch (error) {
        if (!active) return
        if (isApiError(error) && error.status === 403) {
          setStatus('forbidden')
        } else if (isApiError(error) && error.status === 404) {
          setStatus('notFound')
        } else {
          setStatus('error')
        }
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [mode, postId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!currentUser || isSubmitting) return

    const errors = validatePostDraft({
      category,
      title,
      content,
      region,
      isAnonymous,
    })
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setIsSubmitting(true)
    setFieldErrors({})
    setSubmitError('')
    try {
      if (mode === 'new') {
        const { data: created } = await communityService.create({
          category,
          title,
          content,
          region: region.trim() || null,
          isAnonymous,
        })
        navigate(toCommunityDetail(created.id), { replace: true })
      } else if (postId) {
        const { data: updated } = await communityService.update(postId, {
          category,
          title,
          content,
          region: region.trim() || null,
          isAnonymous,
        })
        navigate(toCommunityDetail(updated.id), { replace: true })
      }
    } catch (error) {
      setSubmitError(
        isApiError(error)
          ? error.message
          : '게시글을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleConfirmDelete() {
    if (!postId || isSubmitting) return
    setIsSubmitting(true)
    setSubmitError('')
    try {
      await communityService.remove(postId)
      setDeleteDialogOpen(false)
      navigate(ROUTES.COMMUNITY, { replace: true })
    } catch (error) {
      setDeleteDialogOpen(false)
      setSubmitError(
        isApiError(error)
          ? error.message
          : '게시글을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        {status === 'loading' && (
          <div className={styles.stateBox} role="status" aria-live="polite">
            <div className={styles.loaderDots} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className={styles.stateDesc}>글쓰기 화면을 준비하고 있어요.</p>
          </div>
        )}

        {status === 'unauthenticated' && (
          <div className={styles.stateBox}>
            <h1 className={styles.stateTitle}>글을 쓰려면 먼저 로그인해야 해요</h1>
            <p className={styles.stateDesc}>
              로그인하면 커뮤니티에 글을 쓰고 수정·삭제할 수 있어요.
            </p>
            <Link
              className={styles.primaryLink}
              to={toLogin(location.pathname + location.search)}
            >
              {LABELS.LOGIN}
            </Link>
          </div>
        )}

        {status === 'forbidden' && (
          <div className={styles.stateBox} role="alert">
            <h1 className={styles.stateTitle}>수정 권한이 없어요</h1>
            <p className={styles.stateDesc}>
              본인이 작성한 게시글만 수정하거나 삭제할 수 있어요.
            </p>
            <Link className={styles.primaryLink} to={ROUTES.COMMUNITY}>
              커뮤니티 목록으로 가기
            </Link>
          </div>
        )}

        {(status === 'notFound' || status === 'error') && (
          <div className={styles.stateBox} role="alert">
            <h1 className={styles.stateTitle}>
              {status === 'notFound'
                ? '게시글을 찾을 수 없어요'
                : '화면을 불러오지 못했어요'}
            </h1>
            <p className={styles.stateDesc}>
              삭제된 게시글이거나 일시적인 오류일 수 있어요.
            </p>
            <Link className={styles.primaryLink} to={ROUTES.COMMUNITY}>
              커뮤니티 목록으로 가기
            </Link>
          </div>
        )}

        {status === 'ready' && (
          <>
            <form
              className={styles.form}
              onSubmit={(event) => void handleSubmit(event)}
              noValidate
            >
              <header className={styles.header}>
                <h1 className={styles.title}>
                  {mode === 'new' ? '커뮤니티 글쓰기' : '게시글 수정'}
                </h1>
                <p className={styles.subtitle}>
                  직장인 점심 이야기와 맛집 정보를 자유롭게 나눠 주세요.
                </p>
              </header>

              <fieldset className={styles.fieldGroup} disabled={isSubmitting}>
                <legend className={styles.label}>카테고리</legend>
                <div className={styles.chipGroup}>
                  {COMMUNITY_CATEGORIES.map((item) => {
                    const active = category === item
                    return (
                      <button
                        key={item}
                        type="button"
                        className={`${styles.chip}${active ? ` ${styles.chipActive}` : ''}`}
                        aria-pressed={active}
                        onClick={() => setCategory(item)}
                      >
                        {COMMUNITY_CATEGORY_LABELS[item]}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <div className={styles.fieldGroup}>
                <div className={styles.labelRow}>
                  <label className={styles.label} htmlFor="post-title">
                    제목
                  </label>
                  <span className={`${styles.charCount} bj-tabular-nums`}>
                    {title.trim().length}/{POST_TITLE_MAX}
                  </span>
                </div>
                <input
                  id="post-title"
                  type="text"
                  maxLength={POST_TITLE_MAX}
                  className={`${styles.input}${fieldErrors.title ? ` ${styles.inputError}` : ''}`}
                  value={title}
                  placeholder={`제목을 ${POST_TITLE_MIN}자 이상 입력해 주세요`}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setTitle(event.currentTarget.value)
                    if (fieldErrors.title) {
                      setFieldErrors((prev) => ({ ...prev, title: undefined }))
                    }
                  }}
                />
                {fieldErrors.title && (
                  <p className={styles.error} role="alert">
                    {fieldErrors.title}
                  </p>
                )}
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="post-region">
                  지역 · 역 이름 (선택)
                </label>
                <input
                  id="post-region"
                  type="text"
                  maxLength={30}
                  className={styles.input}
                  value={region}
                  placeholder="예: 강남역, 판교, 여의도"
                  disabled={isSubmitting}
                  onChange={(event) => setRegion(event.currentTarget.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <div className={styles.labelRow}>
                  <label className={styles.label} htmlFor="post-content">
                    내용
                  </label>
                  <span className={`${styles.charCount} bj-tabular-nums`}>
                    {content.trim().length}/{POST_CONTENT_MAX}
                  </span>
                </div>
                <textarea
                  id="post-content"
                  maxLength={POST_CONTENT_MAX}
                  className={`${styles.textarea}${fieldErrors.content ? ` ${styles.inputError}` : ''}`}
                  value={content}
                  placeholder={`내용을 ${POST_CONTENT_MIN}자 이상 입력해 주세요`}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setContent(event.currentTarget.value)
                    if (fieldErrors.content) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        content: undefined,
                      }))
                    }
                  }}
                />
                {fieldErrors.content && (
                  <p className={styles.error} role="alert">
                    {fieldErrors.content}
                  </p>
                )}
              </div>

              <label className={styles.anonymousRow}>
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setIsAnonymous(event.currentTarget.checked)
                  }
                />
                <span className={styles.anonymousCopy}>
                  <strong>익명으로 작성하기</strong>
                  <span>작성자 이름 대신 &ldquo;{LABELS.ANONYMOUS}&rdquo;으로 표시돼요.</span>
                </span>
              </label>

              {submitError && (
                <p className={styles.error} role="alert">
                  {submitError}
                </p>
              )}

              <div className={styles.actions}>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? '저장 중…'
                    : mode === 'new'
                      ? '게시글 등록하기'
                      : '게시글 수정하기'}
                </button>

                <div className={styles.secondaryActions}>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    disabled={isSubmitting}
                    onClick={() =>
                      navigate(
                        mode === 'edit' && postId
                          ? toCommunityDetail(postId)
                          : ROUTES.COMMUNITY,
                      )
                    }
                  >
                    {LABELS.CANCEL}
                  </button>

                  {mode === 'edit' && (
                    <button
                      type="button"
                      className={styles.dangerButton}
                      disabled={isSubmitting}
                      onClick={() => setDeleteDialogOpen(true)}
                    >
                      게시글 삭제하기
                    </button>
                  )}
                </div>
              </div>
            </form>

            <CommunityDeleteDialog
              open={deleteDialogOpen}
              isDeleting={isSubmitting}
              onCancel={() => setDeleteDialogOpen(false)}
              onConfirm={() => void handleConfirmDelete()}
            />
          </>
        )}
      </section>
    </div>
  )
}
