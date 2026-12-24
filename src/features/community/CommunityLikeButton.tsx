import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { toLogin } from '../../constants/routes'
import { communityService, isApiError } from '../../services'
import type { Id } from '../../types'
import styles from './CommunityLikeButton.module.css'

export interface CommunityLikeButtonProps {
  postId: Id
  initialLiked: boolean
  initialCount: number
  onChanged?: (next: { isLiked: boolean; likeCount: number }) => void
}

export function CommunityLikeButton({
  postId,
  initialLiked,
  initialCount,
  onChanged,
}: CommunityLikeButtonProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [isLiked, setIsLiked] = useState(initialLiked)
  const [likeCount, setLikeCount] = useState(initialCount)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function handleToggle() {
    if (pending) return
    setPending(true)
    setError('')
    try {
      const { data } = await communityService.toggleLike(postId)
      setIsLiked(data.isLiked)
      setLikeCount(data.likeCount)
      onChanged?.(data)
    } catch (err) {
      if (isApiError(err) && err.status === 401) {
        navigate(toLogin(location.pathname + location.search))
        return
      }
      setError('좋아요를 반영하지 못했어요.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={`${styles.button} bj-tabular-nums${isLiked ? ` ${styles.liked}` : ''}`}
        aria-pressed={isLiked}
        disabled={pending}
        onClick={() => void handleToggle()}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill={isLiked ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
        <span>좋아요 {likeCount}</span>
      </button>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
