import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { CATEGORY_LABELS, LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import {
  COMPANY_ID_PARAM,
  withCompany,
} from '../features/location/companyQuery'
import { DemoBanner } from '../features/map/DemoBanner'
import { formatDistance, formatPrice } from '../features/map/format'
import { MockMap } from '../features/map/MockMap'
import { RestaurantSummary } from '../features/map/RestaurantSummary'
import { StateMessage } from '../features/map/StateMessage'
import { StreetMap } from '../features/map/StreetMap'
import { companyService, isApiError, restaurantService } from '../services'
import type { Company, Id, RestaurantCard } from '../types'
import styles from './MapPage.module.css'

/** 지도에서 고른 식당을 주소에 남기는 이름. 상세에 갔다 돌아와도 선택이 유지된다. */
const SELECTED_PIN_PARAM = 'pin'
/** 지도는 1km 안의 식당을 한 번에 다 보여 준다 (통로의 최대값) */
const MAP_LIMIT = 100

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'companyNotFound' }
  | { status: 'ready'; company: Company; restaurants: RestaurantCard[] }

/**
 * 1km 지도 (4번 파트) — 주소의 ?companyId= 회사를 가운데 두고 1km 안 식당을 핀으로 보여 준다.
 * 지도 그림(오픈스트리트맵)을 받지 못하면 모의 지도로 대신 보여 준다.
 */
export function MapPage() {
  const [searchParams] = useSearchParams()
  const companyId = searchParams.get(COMPANY_ID_PARAM)
  const [isMockMap, setIsMockMap] = useState(false)
  const showMockMap = useCallback(() => setIsMockMap(true), [])

  return (
    <div className={styles.page}>
      {/* 실제 지도여도 식당은 가상 데이터다. 모의 지도면 지도도 가짜임을 알린다. */}
      <DemoBanner>{isMockMap ? LABELS.DEMO_MAP : LABELS.DEMO_DATA}</DemoBanner>
      {companyId ? (
        // 회사가 바뀌면 처음부터 다시 불러온다
        <MapContent
          key={companyId}
          companyId={companyId}
          isMockMap={isMockMap}
          onMapUnavailable={showMockMap}
        />
      ) : (
        <StateMessage
          title="회사 위치를 먼저 선택해 주세요"
          description="회사를 고르면 1km 안의 식당을 지도에서 볼 수 있어요."
          action={<Link to={ROUTES.LOCATION}>회사 위치 선택하기</Link>}
        />
      )}
    </div>
  )
}

interface MapContentProps {
  companyId: Id
  isMockMap: boolean
  onMapUnavailable: () => void
}

function MapContent({
  companyId,
  isMockMap,
  onMapUnavailable,
}: MapContentProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      companyService.getById(companyId),
      restaurantService.getAll({ companyId, limit: MAP_LIMIT }),
    ])
      .then(([company, restaurants]) => {
        if (cancelled) return
        setState({
          status: 'ready',
          company: company.data,
          restaurants: restaurants.data,
        })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setState({
          status:
            isApiError(error) && error.status === 404
              ? 'companyNotFound'
              : 'error',
        })
      })
    return () => {
      cancelled = true
    }
  }, [companyId, retryCount])

  function handleRetry() {
    setState({ status: 'loading' })
    setRetryCount((count) => count + 1)
  }

  /** 핀이나 목록을 누르면 선택, 선택된 것을 다시 누르면 선택 해제 */
  function handleSelect(restaurantId: Id) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (next.get(SELECTED_PIN_PARAM) === restaurantId) {
          next.delete(SELECTED_PIN_PARAM)
        } else {
          next.set(SELECTED_PIN_PARAM, restaurantId)
        }
        return next
      },
      { replace: true },
    )
  }

  if (state.status === 'loading') {
    return <StateMessage title="주변 식당을 불러오는 중이에요" />
  }

  if (state.status === 'companyNotFound') {
    return (
      <StateMessage
        title="선택한 회사를 찾지 못했어요"
        description="회사 위치를 다시 선택해 주세요."
        action={<Link to={ROUTES.LOCATION}>회사 위치 선택하기</Link>}
      />
    )
  }

  if (state.status === 'error') {
    return (
      <StateMessage
        title={LABELS.ERROR_TITLE}
        description={LABELS.ERROR_DESCRIPTION}
        action={
          <button type="button" onClick={handleRetry}>
            {LABELS.RETRY}
          </button>
        }
      />
    )
  }

  const { company, restaurants } = state
  const selectedId = searchParams.get(SELECTED_PIN_PARAM)
  const selected =
    restaurants.find((restaurant) => restaurant.id === selectedId) ?? null

  return (
    <div className={styles.content}>
      <header className={styles.header}>
        <h1 className={styles.title}>{company.name} 주변 1km</h1>
        <p className={styles.count}>
          {company.region} · 식당 {restaurants.length}곳
        </p>
        <nav className={styles.actions} aria-label="지도 이동">
          <Link
            className={styles.action}
            to={withCompany(ROUTES.LOCATION, company.id)}
          >
            회사 바꾸기
          </Link>
          <Link
            className={styles.action}
            to={withCompany(ROUTES.RESTAURANTS, company.id)}
          >
            목록으로 보기
          </Link>
        </nav>
      </header>

      <div className={styles.map}>
        {isMockMap ? (
          <MockMap
            company={company}
            restaurants={restaurants}
            selectedId={selected?.id ?? null}
            onSelect={handleSelect}
          />
        ) : (
          <StreetMap
            company={company}
            restaurants={restaurants}
            selectedId={selected?.id ?? null}
            onSelect={handleSelect}
            onUnavailable={onMapUnavailable}
          />
        )}
        <p className={styles.mapNote}>
          {isMockMap
            ? '지도를 불러오지 못해 회사에서의 거리와 방향만 그림으로 보여 드려요. 위쪽이 북쪽이에요.'
            : '식당은 시연용 가상 데이터라 지도에 보이는 실제 가게와 달라요.'}
        </p>
      </div>

      <div className={styles.side}>
        {restaurants.length === 0 ? (
          <StateMessage
            title="1km 안에 식당이 아직 없어요"
            description="다른 회사를 선택하면 주변 식당을 볼 수 있어요."
            action={
              <Link to={withCompany(ROUTES.LOCATION, company.id)}>
                회사 바꾸기
              </Link>
            }
          />
        ) : (
          <>
            <div aria-live="polite">
              {selected ? (
                <RestaurantSummary restaurant={selected} />
              ) : (
                <p className={styles.hint}>
                  핀을 누르면 식당 정보를 볼 수 있어요.
                </p>
              )}
            </div>

            <section aria-labelledby="map-list-title">
              <h2 id="map-list-title" className={styles.listTitle}>
                가까운 순서
              </h2>
              <ul className={styles.list}>
                {restaurants.map((restaurant) => (
                  <li key={restaurant.id}>
                    <button
                      type="button"
                      className={
                        restaurant.id === selected?.id
                          ? styles.rowSelected
                          : styles.row
                      }
                      aria-pressed={restaurant.id === selected?.id}
                      onClick={() => handleSelect(restaurant.id)}
                    >
                      <span className={styles.rowName}>{restaurant.name}</span>
                      <span className={styles.rowMeta}>
                        {CATEGORY_LABELS[restaurant.category]} ·{' '}
                        {formatDistance(restaurant.distanceM)} ·{' '}
                        {formatPrice(restaurant.priceKRW)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
