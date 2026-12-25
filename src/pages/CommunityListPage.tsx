import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { SearchBar } from '../components/common/SearchBar'
import { ROUTES } from '../constants/routes'
import { CommunityPostCard } from '../features/community/CommunityPostCard'
import {
  COMMUNITY_CATEGORY_LABELS,
  COMMUNITY_SORT_LABELS,
  parseCommunityQuery,
  serializeCommunityQuery,
} from '../features/community/communityUtils'
import { communityService } from '../services'
import {
  COMMUNITY_CATEGORIES,
  COMMUNITY_SORTS,
  type CommunityCategory,
  type CommunityPost,
  type CommunityQuery,
  type CommunitySort,
} from '../types'
import styles from './CommunityListPage.module.css'

export function CommunityListPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const query = parseCommunityQuery(location.search)

  const [searchInput, setSearchInput] = useState(query.q ?? '')
  const [syncedQ, setSyncedQ] = useState(query.q ?? '')
  if (syncedQ !== (query.q ?? '')) {
    setSyncedQ(query.q ?? '')
    setSearchInput(query.q ?? '')
  }

  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadPosts() {
      setLoading(true)
      setError('')
      try {
        const parsed = parseCommunityQuery(location.search)
        const { data } = await communityService.list(parsed)
        if (active) setPosts(data)
      } catch {
        if (active) setError('게시글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadPosts()
    return () => {
      active = false
    }
  }, [location.search, reloadKey])

  function updateQuery(next: CommunityQuery) {
    const qs = serializeCommunityQuery(next)
    navigate(`${ROUTES.COMMUNITY}${qs ? `?${qs}` : ''}`, { replace: true })
  }

  function handleCategoryChange(category?: CommunityCategory) {
    updateQuery({ ...query, category })
  }

  function handleSortChange(sort: CommunitySort) {
    updateQuery({ ...query, sort })
  }

  function handleSearchSubmit(value: string) {
    updateQuery({ ...query, q: value.trim() || undefined })
  }

  function handleReset() {
    setSearchInput('')
    navigate(ROUTES.COMMUNITY, { replace: true })
  }

  const hasActiveFilter = Boolean(query.category || query.q)

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.titleBlock}>
            <h1 className={styles.title}>점심 커뮤니티</h1>
            <p className={styles.subtitle}>
              회사 근처 맛집 추천, 점심 메이트 구인, 혼밥 꿀팁을 나눠요.
            </p>
          </div>
          <Link to={ROUTES.COMMUNITY_NEW} className={styles.writeButton}>
            <span
              className="material-symbols-rounded material-symbols-rounded--sm"
              aria-hidden="true"
            >
              edit
            </span>
            <span>글쓰기</span>
          </Link>
        </header>

        <section aria-label="커뮤니티 검색">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={handleSearchSubmit}
            placeholder="제목, 내용, 지역으로 게시글을 검색해요"
          />
        </section>

        <div className={styles.controlsRow}>
          <div className={styles.chipGroup} role="group" aria-label="게시글 카테고리">
            <button
              type="button"
              className={`${styles.chip}${!query.category ? ` ${styles.chipActive}` : ''}`}
              aria-pressed={!query.category}
              onClick={() => handleCategoryChange(undefined)}
            >
              전체
            </button>
            {COMMUNITY_CATEGORIES.map((category) => {
              const active = query.category === category
              return (
                <button
                  key={category}
                  type="button"
                  className={`${styles.chip}${active ? ` ${styles.chipActive}` : ''}`}
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(category)}
                >
                  {COMMUNITY_CATEGORY_LABELS[category]}
                </button>
              )
            })}
          </div>

          <div className={styles.sortGroup} role="group" aria-label="정렬 기준">
            {COMMUNITY_SORTS.map((sort) => {
              const active = (query.sort ?? 'latest') === sort
              return (
                <button
                  key={sort}
                  type="button"
                  className={`${styles.sortButton}${active ? ` ${styles.sortActive}` : ''}`}
                  aria-pressed={active}
                  onClick={() => handleSortChange(sort)}
                >
                  {COMMUNITY_SORT_LABELS[sort]}
                </button>
              )
            })}
          </div>
        </div>

        <p className={styles.countLine}>
          총 <strong className="bj-tabular-nums">{posts.length}</strong>개의 글
          {query.q && (
            <span className={styles.queryHint}>
              {' '}· &ldquo;{query.q}&rdquo; 검색 결과
            </span>
          )}
        </p>

        {loading && (
          <div className={styles.stateBox} role="status" aria-live="polite">
            <div className={styles.loaderDots} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className={styles.stateDesc}>게시글을 불러오고 있어요.</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateBox} role="alert">
            <h2 className={styles.stateTitle}>게시글을 불러오지 못했어요</h2>
            <p className={styles.stateDesc}>{error}</p>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => setReloadKey((prev) => prev + 1)}
            >
              다시 시도하기
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className={styles.stateBox} role="status">
            <h2 className={styles.stateTitle}>조건에 맞는 게시글이 아직 없어요</h2>
            <p className={styles.stateDesc}>
              {hasActiveFilter
                ? '검색어나 카테고리를 초기화하면 전체 글을 볼 수 있어요.'
                : '첫 번째 점심 이야기를 남겨 보세요.'}
            </p>
            {hasActiveFilter ? (
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleReset}
              >
                필터 초기화
              </button>
            ) : (
              <Link to={ROUTES.COMMUNITY_NEW} className={styles.writeButton}>
                첫 글 작성하기
              </Link>
            )}
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <section className={styles.list} aria-label="커뮤니티 게시글 목록">
            {posts.map((post) => (
              <CommunityPostCard key={post.id} post={post} />
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
