import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { SearchBar } from '../components/common/SearchBar'
import {
  LABELS,
  MAX_COMPARE_COUNT,
  MIN_COMPARE_COUNT,
  SORT_LABELS,
} from '../constants/labels'
import { ROUTES, toLogin, toRestaurantDetail } from '../constants/routes'
import { withCompany } from '../features/location/companyQuery'
import { DataNotice } from '../features/restaurants/DataNotice'
import { resolveCompany } from '../features/restaurants/resolveCompany'
import { RestaurantCard } from '../features/restaurants/RestaurantCard'
import { RestaurantFilters } from '../features/restaurants/RestaurantFilters'
import { RestaurantStateBox } from '../features/restaurants/RestaurantStateBox'
import { isApiError, restaurantService, userService } from '../services'
import {
  SORT_OPTIONS,
  type Company,
  type Id,
  type RestaurantCard as RestaurantCardModel,
  type SortOption,
} from '../types'
import { SEARCH_RADIUS_M } from '../utils/distance'
import {
  parseRestaurantQuery,
  serializeCompareUrl,
  serializeRestaurantQuery,
  type RestaurantListParams,
} from '../utils/filters'
import styles from './RestaurantListPage.module.css'

const PAGE_LIMIT = 20

/** 맛집 목록 (5번 파트) — 검색 · 필터 · 정렬 · 쪽 번호를 주소 쿼리에 남긴다. */
export function RestaurantListPage() {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const filters = parseRestaurantQuery(search)
  const keyword = filters.q ?? ''
  const sort = filters.sort ?? 'distanceAsc'
  const page = filters.page ?? 1
  const [searchInput, setSearchInput] = useState(keyword)
  const [syncedQuery, setSyncedQuery] = useState(keyword)
  if (syncedQuery !== keyword) {
    setSyncedQuery(keyword)
    setSearchInput(keyword)
  }

  const [company, setCompany] = useState<Company | null>(null)
  const [restaurants, setRestaurants] = useState<RestaurantCardModel[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<'companyNotFound' | 'failed' | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [favoriteIds, setFavoriteIds] = useState<Id[]>([])
  const [selectedCompareItems, setSelectedCompareItems] = useState<
    RestaurantCardModel[]
  >([])
  const [sortMenuOpen, setSortMenuOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const sortMenuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const parsed = parseRestaurantQuery(search)
        const resolvedCompany = await resolveCompany(parsed.companyId)
        const response = await restaurantService.getAll({
          ...parsed,
          companyId: resolvedCompany.id,
          limit: PAGE_LIMIT,
        })

        if (cancelled) return
        setCompany(resolvedCompany)
        setRestaurants(response.data)
        setTotal(response.meta.total)
      } catch (cause: unknown) {
        if (cancelled) return
        setError(
          isApiError(cause) && cause.status === 404
            ? 'companyNotFound'
            : 'failed',
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [search, reloadKey])

  useEffect(() => {
    let cancelled = false
    userService
      .getFavoriteIds()
      .then(({ data }) => {
        if (!cancelled) setFavoriteIds(data)
      })
      .catch(() => {
        // 찜 표시만 비워 둔다. 목록은 그대로 볼 수 있다.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!sortMenuOpen) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(event.target as Node)
      ) {
        setSortMenuOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSortMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [sortMenuOpen])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(null), 2200)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const updateFilters = (next: RestaurantListParams) => {
    const queryString = serializeRestaurantQuery(next)
    navigate(`${ROUTES.RESTAURANTS}${queryString ? `?${queryString}` : ''}`, {
      replace: true,
    })
  }

  const handleSearchSubmit = (value: string) => {
    updateFilters({
      ...filters,
      q: value.trim(),
      page: 1,
    })
  }

  const handleResetFilters = () => {
    setSearchInput('')
    updateFilters({ companyId: filters.companyId })
  }

  const handleSelectSort = (nextSort: SortOption) => {
    setSortMenuOpen(false)
    updateFilters({
      ...filters,
      sort: nextSort,
      page: 1,
    })
  }

  const handleChangePage = (nextPage: number) => {
    updateFilters({ ...filters, page: nextPage })
    window.scrollTo({ top: 0 })
  }

  const handleToggleFavorite = async (restaurantId: Id) => {
    try {
      if (favoriteIds.includes(restaurantId)) {
        await userService.removeFavorite(restaurantId)
        setToastMessage('찜 목록에서 뺐어요')
      } else {
        await userService.addFavorite(restaurantId)
        setToastMessage(LABELS.TOAST_FAVORITE_ADDED)
      }
      setFavoriteIds((await userService.getFavoriteIds()).data)
    } catch (cause: unknown) {
      if (isApiError(cause) && cause.status === 401) {
        navigate(toLogin(pathname + search))
      } else {
        setToastMessage('찜 상태를 바꾸지 못했어요')
      }
    }
  }

  const handleToggleCompare = (restaurant: RestaurantCardModel) => {
    setSelectedCompareItems((prev) => {
      if (prev.some((item) => item.id === restaurant.id)) {
        return prev.filter((item) => item.id !== restaurant.id)
      }
      if (prev.length >= MAX_COMPARE_COUNT) {
        return prev
      }
      return [...prev, restaurant]
    })
  }

  const handleRemoveCompareById = (restaurantId: string) => {
    setSelectedCompareItems((prev) =>
      prev.filter((item) => item.id !== restaurantId),
    )
  }

  const handleOpenCompare = () => {
    if (selectedCompareItems.length < MIN_COMPARE_COUNT) return
    navigate(
      serializeCompareUrl(
        selectedCompareItems.map((item) => item.id),
        company?.id,
      ),
    )
  }

  const getDetailPath = (restaurantId: Id) => {
    const path = toRestaurantDetail(restaurantId)
    return company ? withCompany(path, company.id) : path
  }

  const compareIdSet = new Set(selectedCompareItems.map((item) => item.id))
  const totalPages = Math.ceil(total / PAGE_LIMIT)

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 className={styles.title}>
              {company ? `${company.name} 주변 맛집` : '회사 근처 맛집'}
            </h1>
            <p className={styles.subtitle}>
              반경{' '}
              <span className="bj-tabular-nums">
                {SEARCH_RADIUS_M.toLocaleString('ko-KR')}m
              </span>{' '}
              이내 점심 식당을 조건별로 골라 비교해요.
            </p>
          </div>
          {company && <DataNotice company={company} restaurants={restaurants} />}
        </header>

        <section className={styles.searchSection} aria-label="맛집 검색">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={handleSearchSubmit}
          />
        </section>

        <RestaurantFilters
          filters={filters}
          onChange={updateFilters}
          onReset={handleResetFilters}
        />

        <div className={styles.toolbar}>
          <p className={styles.countText}>
            총 <strong className="bj-tabular-nums">{total}</strong>곳
            {keyword.trim() && (
              <span className={styles.queryHint}>
                {' '}
                · &ldquo;{keyword.trim()}&rdquo; 검색 결과
              </span>
            )}
          </p>

          {company && !error && total > 0 && (
            <Link
              className={styles.gameLink}
              to={`${ROUTES.GAMES}?${serializeRestaurantQuery({
                ...filters,
                companyId: company.id,
                page: 1,
              })}`}
            >
              게임으로 정하기
            </Link>
          )}

          <div className={styles.sortWrapper} ref={sortMenuRef}>
            <button
              type="button"
              className={styles.sortTrigger}
              aria-haspopup="menu"
              aria-expanded={sortMenuOpen}
              onClick={() => setSortMenuOpen((prev) => !prev)}
            >
              <span>{SORT_LABELS[sort]}</span>
              <span
                className="material-symbols-rounded material-symbols-rounded--sm"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            {sortMenuOpen && (
              <div
                className={styles.sortMenu}
                role="menu"
                aria-label="정렬 기준 선택"
              >
                {SORT_OPTIONS.map((option) => {
                  const selected = sort === option
                  return (
                    <button
                      key={option}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      className={`${styles.sortOption}${selected ? ` ${styles.sortOptionSelected}` : ''}`}
                      onClick={() => handleSelectSort(option)}
                    >
                      <span>{SORT_LABELS[option]}</span>
                      {selected && (
                        <span
                          className="material-symbols-rounded material-symbols-rounded--sm"
                          aria-hidden="true"
                        >
                          check
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {loading && (
          <RestaurantStateBox
            variant="loading"
            description="주변 식당을 불러오고 있어요."
          />
        )}

        {!loading && error === 'companyNotFound' && (
          <RestaurantStateBox
            variant="error"
            icon="location_off"
            title="선택한 회사를 찾을 수 없어요"
            description="회사 위치를 다시 선택해 주세요."
            actionLabel="회사 위치 선택하기"
            onAction={() => navigate(ROUTES.LOCATION)}
          />
        )}

        {!loading && error === 'failed' && (
          <RestaurantStateBox
            variant="error"
            icon="error_outline"
            title={LABELS.ERROR_TITLE}
            description={LABELS.ERROR_DESCRIPTION}
            actionLabel={LABELS.RETRY}
            onAction={() => setReloadKey((prev) => prev + 1)}
          />
        )}

        {!loading && !error && restaurants.length === 0 && (
          <RestaurantStateBox
            variant="empty"
            icon="search_off"
            title={LABELS.EMPTY_TITLE}
            description={LABELS.EMPTY_DESCRIPTION}
            actionLabel={LABELS.RESET_FILTERS}
            onAction={handleResetFilters}
          />
        )}

        {!loading && !error && restaurants.length > 0 && (
          <section className={styles.grid} aria-label="식당 목록">
            {restaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                isFavorite={favoriteIds.includes(restaurant.id)}
                isSelectedForCompare={compareIdSet.has(restaurant.id)}
                compareLimitReached={
                  selectedCompareItems.length >= MAX_COMPARE_COUNT
                }
                detailPath={getDetailPath(restaurant.id)}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={() => handleToggleCompare(restaurant)}
              />
            ))}
          </section>
        )}

        {!loading && !error && totalPages > 1 && (
          <nav className={styles.pager} aria-label="목록 쪽 이동">
            <button
              type="button"
              className={styles.pagerButton}
              disabled={page <= 1}
              onClick={() => handleChangePage(Math.min(page - 1, totalPages))}
            >
              이전
            </button>
            <span className="bj-tabular-nums">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              className={styles.pagerButton}
              disabled={page >= totalPages}
              onClick={() => handleChangePage(page + 1)}
            >
              다음
            </button>
          </nav>
        )}
      </div>

      {selectedCompareItems.length > 0 && (
        <aside className={styles.compareBar} aria-label="선택한 식당 비교 바">
          <div className={styles.compareBarInner}>
            <div className={styles.compareSelectionInfo}>
              <span className={`${styles.compareCount} bj-tabular-nums`}>
                비교함 {selectedCompareItems.length}/{MAX_COMPARE_COUNT}
              </span>
              <div className={styles.compareChips}>
                {selectedCompareItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={styles.compareChip}
                    onClick={() => handleRemoveCompareById(item.id)}
                    aria-label={`${item.name} 비교 선택 해제`}
                  >
                    <span className={styles.compareChipName}>{item.name}</span>
                    <span
                      className="material-symbols-rounded material-symbols-rounded--sm"
                      aria-hidden="true"
                    >
                      close
                    </span>
                  </button>
                ))}
                {selectedCompareItems.length < MIN_COMPARE_COUNT && (
                  <span className={styles.compareHint}>
                    1곳 더 고르면 비교할 수 있어요
                  </span>
                )}
              </div>
            </div>

            <div className={styles.compareBarActions}>
              <button
                type="button"
                className={styles.compareClearButton}
                onClick={() => setSelectedCompareItems([])}
              >
                비우기
              </button>
              <button
                type="button"
                className={styles.compareCta}
                disabled={selectedCompareItems.length < MIN_COMPARE_COUNT}
                onClick={handleOpenCompare}
              >
                {selectedCompareItems.length >= MIN_COMPARE_COUNT
                  ? `${selectedCompareItems.length}개 식당 비교하기`
                  : `비교하기 (${selectedCompareItems.length}/${MAX_COMPARE_COUNT})`}
              </button>
            </div>
          </div>
        </aside>
      )}

      {toastMessage && (
        <div className={styles.toast} role="status" aria-live="polite">
          <span
            className={`material-symbols-rounded material-symbols-rounded--sm ${styles.toastIcon}`}
            aria-hidden="true"
          >
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
