import { useEffect, useState } from 'react'
import {
  CATEGORY_LABELS,
  ERROR_RESTAURANTS_DESC,
  ERROR_RESTAURANTS_TITLE,
  MAX_COMPARE_COUNT,
  MIN_COMPARE_COUNT,
} from '../constants/labels'
import { DemoBanner } from '../features/restaurants/DemoBanner'
import { RestaurantCompare } from '../features/restaurants/RestaurantCompare'
import { RestaurantStateBox } from '../features/restaurants/RestaurantStateBox'
import { restaurantService } from '../services/restaurantService'
import type { RestaurantCard } from '../types'
import { formatDistanceM } from '../utils/distance'
import {
  DEFAULT_FILTER_PARAMS,
  formatPriceKRW,
  parseCompareIds,
  serializeCompareUrl,
} from '../utils/filters'
import styles from './ComparePage.module.css'

export interface ComparePageProps {
  search: string
  onNavigate: (nextUrl: string, options?: { replace?: boolean }) => void
}

export function ComparePage({ search, onNavigate }: ComparePageProps) {
  const companyId = new URLSearchParams(search).get('companyId') ?? undefined
  const [selectedRestaurants, setSelectedRestaurants] = useState<RestaurantCard[]>([])
  const [candidates, setCandidates] = useState<RestaurantCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const ids = parseCompareIds(search)
        const [selected, allNearby] = await Promise.all([
          restaurantService.getByIds(ids, companyId),
          restaurantService.getAll({
            ...DEFAULT_FILTER_PARAMS,
            companyId,
            limit: 50,
          }),
        ])

        if (cancelled) return
        setSelectedRestaurants(selected)
        setCandidates(allNearby.data)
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
  }, [search, companyId, reloadKey])

  const validSelectedIds = selectedRestaurants.map((item) => item.id)

  const updateSelectedIds = (nextIds: string[]) => {
    onNavigate(serializeCompareUrl(nextIds, companyId), { replace: true })
  }

  const handleToggleCandidate = (restaurantId: string) => {
    if (validSelectedIds.includes(restaurantId)) {
      updateSelectedIds(validSelectedIds.filter((id) => id !== restaurantId))
      return
    }
    if (validSelectedIds.length >= MAX_COMPARE_COUNT) {
      return
    }
    updateSelectedIds([...validSelectedIds, restaurantId])
  }

  const handleRemove = (restaurantId: string) => {
    updateSelectedIds(validSelectedIds.filter((id) => id !== restaurantId))
  }

  const handleBackToList = () => {
    const suffix = companyId ? `?companyId=${encodeURIComponent(companyId)}` : ''
    onNavigate(`/restaurants${suffix}`)
  }

  const handleSelectDetail = (restaurantId: string) => {
    const suffix = companyId ? `?companyId=${encodeURIComponent(companyId)}` : ''
    onNavigate(`/restaurants/${restaurantId}${suffix}`)
  }

  return (
    <main className={styles.page} aria-label="맛집 비교">
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <div>
              <h1 className={styles.title}>식당 비교</h1>
              <p className={styles.subtitle}>
                최소 {MIN_COMPARE_COUNT}곳부터 최대 {MAX_COMPARE_COUNT}곳까지 가격·거리·점심 적합도·편의시설을 한눈에 비교해요.
              </p>
            </div>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleBackToList}
            >
              맛집 목록으로 가기
            </button>
          </div>
          <DemoBanner />
        </header>

        {loading && (
          <RestaurantStateBox
            variant="loading"
            description="비교할 식당 정보를 불러오고 있어요."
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

        {!loading && !error && (
          <>
            {selectedRestaurants.length >= MIN_COMPARE_COUNT ? (
              <section aria-label="선택한 식당 비교 결과">
                <RestaurantCompare
                  restaurants={selectedRestaurants}
                  onRemove={handleRemove}
                  onSelectDetail={handleSelectDetail}
                />
              </section>
            ) : (
              <RestaurantStateBox
                variant="empty"
                icon="compare_arrows"
                title={`비교할 식당을 ${MIN_COMPARE_COUNT}~${MAX_COMPARE_COUNT}곳 골라 주세요`}
                description={`현재 ${selectedRestaurants.length}곳이 선택되어 있어요. 아래 목록에서 바로 추가하거나 맛집 리스트에서 골라 올 수 있어요.`}
              />
            )}

            <section className={styles.pickerSection} aria-label="비교할 식당 선택">
              <div className={styles.pickerHeader}>
                <h2 className={`${styles.pickerTitle} bj-tabular-nums`}>
                  비교 식당 고르기 ({validSelectedIds.length}/{MAX_COMPARE_COUNT})
                </h2>
                {validSelectedIds.length > 0 && (
                  <button
                    type="button"
                    className={styles.ghostButton}
                    onClick={() => updateSelectedIds([])}
                  >
                    선택 비우기
                  </button>
                )}
              </div>

              <div className={styles.pickerGrid}>
                {candidates.map((item) => {
                  const selected = validSelectedIds.includes(item.id)
                  const disabled =
                    !selected && validSelectedIds.length >= MAX_COMPARE_COUNT

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`${styles.pickerCard}${selected ? ` ${styles.pickerCardSelected}` : ''}`}
                      aria-pressed={selected}
                      disabled={disabled}
                      onClick={() => handleToggleCandidate(item.id)}
                    >
                      <div className={styles.pickerCardTop}>
                        <span className={styles.pickerName}>{item.name}</span>
                        <span className={styles.pickerCategory}>
                          {CATEGORY_LABELS[item.category]}
                        </span>
                      </div>
                      <p className={`${styles.pickerMeta} bj-tabular-nums`}>
                        {formatDistanceM(item.distanceM)} ·{' '}
                        {formatPriceKRW(item.priceKRW)}
                      </p>
                    </button>
                  )
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
