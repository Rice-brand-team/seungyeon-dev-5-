import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import {
  LABELS,
  MAX_COMPARE_COUNT,
  MIN_COMPARE_COUNT,
} from '../constants/labels'
import { ROUTES, toRestaurantDetail } from '../constants/routes'
import { COMPANY_ID_PARAM, withCompany } from '../features/location/companyQuery'
import { formatCategory } from '../features/map/format'
import { DataNotice } from '../features/restaurants/DataNotice'
import { resolveCompany } from '../features/restaurants/resolveCompany'
import { RestaurantCompare } from '../features/restaurants/RestaurantCompare'
import { RestaurantStateBox } from '../features/restaurants/RestaurantStateBox'
import { isApiError, restaurantService } from '../services'
import type { Company, Id, RestaurantCard } from '../types'
import { formatDistanceM } from '../utils/distance'
import {
  formatPriceKRW,
  parseCompareIds,
  serializeCompareUrl,
} from '../utils/filters'
import styles from './ComparePage.module.css'

/** 아래 "비교 식당 고르기"에 보여 줄 가까운 식당 수 */
const CANDIDATE_LIMIT = 50

/** 식당 2~3곳 비교 (5번 파트) — 고른 식당을 주소의 ?ids= 에 남긴다. */
export function ComparePage() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const companyId =
    new URLSearchParams(search).get(COMPANY_ID_PARAM) ?? undefined
  const [company, setCompany] = useState<Company | null>(null)
  const [selectedRestaurants, setSelectedRestaurants] = useState<RestaurantCard[]>([])
  const [candidates, setCandidates] = useState<RestaurantCard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<'companyNotFound' | 'failed' | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const ids = parseCompareIds(search)
        const resolvedCompany = await resolveCompany(companyId)
        const [selected, allNearby] = await Promise.all([
          restaurantService.getByIds(ids, resolvedCompany.id),
          restaurantService.getAll({
            companyId: resolvedCompany.id,
            limit: CANDIDATE_LIMIT,
          }),
        ])

        if (cancelled) return
        setCompany(resolvedCompany)
        setSelectedRestaurants(selected.data)
        setCandidates(allNearby.data)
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
  }, [search, companyId, reloadKey])

  const validSelectedIds = selectedRestaurants.map((item) => item.id)

  const updateSelectedIds = (nextIds: string[]) => {
    navigate(serializeCompareUrl(nextIds, companyId), { replace: true })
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

  const withSelectedCompany = (path: string) =>
    companyId ? withCompany(path, companyId) : path

  const handleBackToList = () => {
    navigate(withSelectedCompany(ROUTES.RESTAURANTS))
  }

  const handleSelectDetail = (restaurantId: Id) => {
    const path = toRestaurantDetail(restaurantId)
    navigate(company ? withCompany(path, company.id) : path)
  }

  return (
    <div className={styles.page}>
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
          {company && (
            <DataNotice
              company={company}
              restaurants={[...selectedRestaurants, ...candidates]}
            />
          )}
        </header>

        {loading && (
          <RestaurantStateBox
            variant="loading"
            description="비교할 식당 정보를 불러오고 있어요."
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
                          {formatCategory(item.category)}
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
    </div>
  )
}
