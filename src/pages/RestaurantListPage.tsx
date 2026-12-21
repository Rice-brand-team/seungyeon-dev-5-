import { useEffect, useRef, useState } from 'react'
import { SearchBar } from '../components/common/SearchBar'
import {
  EMPTY_RESTAURANTS_DESC,
  EMPTY_RESTAURANTS_TITLE,
  ERROR_RESTAURANTS_DESC,
  ERROR_RESTAURANTS_TITLE,
  MAX_COMPARE_COUNT,
  MIN_COMPARE_COUNT,
  RADIUS_LIMIT_M,
  SORT_LABELS,
  SORT_OPTIONS,
} from '../constants/labels'
import { DemoBanner } from '../features/restaurants/DemoBanner'
import { RestaurantCard } from '../features/restaurants/RestaurantCard'
import { RestaurantFilters } from '../features/restaurants/RestaurantFilters'
import { RestaurantStateBox } from '../features/restaurants/RestaurantStateBox'
import { restaurantService } from '../services/restaurantService'
import type {
  Company,
  RestaurantCard as RestaurantCardModel,
  RestaurantFilterParams,
  SortOption,
} from '../types'
import {
  DEFAULT_FILTER_PARAMS,
  parseRestaurantQuery,
  serializeCompareUrl,
  serializeRestaurantQuery,
} from '../utils/filters'
import styles from './RestaurantListPage.module.css'

export interface RestaurantListPageProps {
  search: string
  onNavigate: (nextUrl: string, options?: { replace?: boolean }) => void
}

export function RestaurantListPage({
  search,
  onNavigate,
}: RestaurantListPageProps) {
  const filters = parseRestaurantQuery(search)
  const [searchInput, setSearchInput] = useState(filters.q)
  const [syncedQuery, setSyncedQuery] = useState(filters.q)
  if (syncedQuery !== filters.q) {
    setSyncedQuery(filters.q)
    setSearchInput(filters.q)
  }

  const [company, setCompany] = useState<Company | null>(null)
  const [restaurants, setRestaurants] = useState<RestaurantCardModel[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    restaurantService.getFavoriteIds(),
  )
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
        const [resolvedCompany, response] = await Promise.all([
          restaurantService.getCompanyById(parsed.companyId),
          restaurantService.getAll(parsed),
        ])

        if (cancelled) return
        setCompany(resolvedCompany)
        setRestaurants(response.data)
        setTotal(response.meta.total)
      } catch {
        if (cancelled) return
        setError(ERROR_RESTAURANTS_TITLE)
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

  const updateFilters = (next: RestaurantFilterParams) => {
    const queryString = serializeRestaurantQuery(next)
    onNavigate(`/restaurants${queryString ? `?${queryString}` : ''}`, {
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
    updateFilters({
      ...DEFAULT_FILTER_PARAMS,
      companyId: filters.companyId,
    })
  }

  const handleSelectSort = (sort: SortOption) => {
    setSortMenuOpen(false)
    updateFilters({
      ...filters,
      sort,
      page: 1,
    })
  }

  const handleToggleFavorite = async (restaurantId: string) => {
    const result = await restaurantService.toggleFavorite(restaurantId)
    setFavoriteIds(result.favoriteIds)
    setToastMessage(
      result.isFavorite ? '찜 목록에 담았어요' : '찜 목록에서 뺐어요',
    )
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
    onNavigate(
      serializeCompareUrl(
        selectedCompareItems.map((item) => item.id),
        filters.companyId,
      ),
    )
  }

  const handleOpenDetail = (restaurantId: string) => {
    const suffix = filters.companyId
      ? `?companyId=${encodeURIComponent(filters.companyId)}`
      : ''
    onNavigate(`/restaurants/${restaurantId}${suffix}`)
  }

  const compareIdSet = new Set(selectedCompareItems.map((item) => item.id))

  return (
    <main className={styles.page} aria-label="맛집 리스트">
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <h1 className={styles.title}>
              {company ? `${company.name} 주변 맛집` : '회사 근처 맛집'}
            </h1>
            <p className={styles.subtitle}>
              반경{' '}
              <span className="bj-tabular-nums">
                {RADIUS_LIMIT_M.toLocaleString('ko-KR')}m
              </span>{' '}
              이내 점심 식당을 조건별로 골라 비교해요.
            </p>
          </div>
          <DemoBanner />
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
            {filters.q.trim() && (
              <span className={styles.queryHint}>
                {' '}
                · &ldquo;{filters.q.trim()}&rdquo; 검색 결과
              </span>
            )}
          </p>

          <div className={styles.sortWrapper} ref={sortMenuRef}>
            <button
              type="button"
              className={styles.sortTrigger}
              aria-haspopup="menu"
              aria-expanded={sortMenuOpen}
              onClick={() => setSortMenuOpen((prev) => !prev)}
            >
              <span>{SORT_LABELS[filters.sort]}</span>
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
                  const selected = filters.sort === option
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

        {!loading && error && (
          <RestaurantStateBox
            variant="error"
            icon="error_outline"
            title={ERROR_RESTAURANTS_TITLE}
            description={ERROR_RESTAURANTS_DESC}
            actionLabel="다시 시도하기"
            onAction={() => setReloadKey((prev) => prev + 1)}
          />
        )}

        {!loading && !error && restaurants.length === 0 && (
          <RestaurantStateBox
            variant="empty"
            icon="search_off"
            title={EMPTY_RESTAURANTS_TITLE}
            description={EMPTY_RESTAURANTS_DESC}
            actionLabel="필터 초기화"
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
                onSelect={handleOpenDetail}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={() => handleToggleCompare(restaurant)}
              />
            ))}
          </section>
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
    </main>
  )
}
