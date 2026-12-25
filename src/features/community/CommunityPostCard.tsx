import { Link } from 'react-router'
import { toCommunityDetail } from '../../constants/routes'
import type { CommunityPost } from '../../types'
import {
  COMMUNITY_CATEGORY_LABELS,
  formatCommunityDate,
} from './communityUtils'
import styles from './CommunityPostCard.module.css'

export interface CommunityPostCardProps {
  post: CommunityPost
}

export function CommunityPostCard({ post }: CommunityPostCardProps) {
  return (
    <article className={styles.card}>
      <Link to={toCommunityDetail(post.id)} className={styles.link}>
        <div className={styles.topRow}>
          <span className={styles.categoryBadge}>
            {COMMUNITY_CATEGORY_LABELS[post.category]}
          </span>
          {post.region && <span className={styles.region}>{post.region}</span>}
        </div>

        <h2 className={styles.title}>{post.title}</h2>
        <p className={styles.excerpt}>{post.content}</p>

        <div className={styles.footer}>
          <span className={styles.meta}>
            {post.authorDisplayName} ·{' '}
            <span className="bj-tabular-nums">
              {formatCommunityDate(post.createdAt)}
            </span>
          </span>

          <span className={`${styles.stats} bj-tabular-nums`}>
            <span className={styles.statItem} aria-label={`좋아요 ${post.likeCount}개`}>
              <span
                className="material-symbols-rounded material-symbols-rounded--sm"
                aria-hidden="true"
              >
                favorite
              </span>
              {post.likeCount}
            </span>
            <span className={styles.statItem} aria-label={`댓글 ${post.commentCount}개`}>
              <span
                className="material-symbols-rounded material-symbols-rounded--sm"
                aria-hidden="true"
              >
                chat_bubble_outline
              </span>
              {post.commentCount}
            </span>
          </span>
        </div>
      </Link>
    </article>
  )
}
