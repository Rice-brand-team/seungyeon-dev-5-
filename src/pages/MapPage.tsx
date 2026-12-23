import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { LABELS } from '../constants/labels'
import { ROUTES } from '../constants/routes'
import {
  COMPANY_ID_PARAM,
  withCompany,
} from '../features/location/companyQuery'
import { DemoBanner } from '../features/map/DemoBanner'
import {
  formatCategory,
  formatDistance,
  formatPrice,
} from '../features/map/format'
import { MockMap } from '../features/map/MockMap'
import { NaverFailureNote } from '../features/map/NaverFailureNote'
import { NaverMap } from '../features/map/NaverMap'
import { RestaurantSummary } from '../features/map/RestaurantSummary'
import { StateMessage } from '../features/map/StateMessage'
import { StreetMap } from '../features/map/StreetMap'
import { useNaverMaps } from '../features/map/useNaverMaps'
import { companyService, isApiError, restaurantService } from '../services'
import type { Company, Id, RestaurantCard } from '../types'
import styles from './MapPage.module.css'

/** 지도에서 고른 식당을 주소에 남기는 이름. 상세에 갔다 돌아와도 선택이 유지된다. */
const SELECTED_PIN_PARAM = 'pin'
/** 통로가 한 번에 주는 최대 개수 */
const PAGE_LIMIT = 100
/** 지도 옆 목록에 처음 보여 줄 개수 */
const LIST_LIMIT = 20

/** 지도는 1km 안의 식당을 다 보여 주므로 끝 쪽까지 불러온다 */
async function getAllNearby(companyId: Id): Promise<RestaurantCard[]> {
  const restaurants: RestaurantCard[] = []
  for (let page = 1; ; page += 1) {
    const { data, meta } = await restaurantService.getAll({
      companyId,
      page,
      limit: PAGE_LIMIT,
    })
    restaurants.push(...data)
    if (data.length === 0 || restaurants.length >= meta.total) {
      return restaurants
    }
  }
}

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'companyNotFound' }
  | { status: 'ready'; company: Company; restaurants: RestaurantCard[] }

/**
 * 1km 지도 (4번 파트) — 주소의 ?companyId= 회사를 가운데 두고 1km 안 식당을 핀으로 보여 준다.
 * 네이버 지도 → (쓸 수 없으면) 오픈스트리트맵 → (그것도 안 되면) 모의 지도 순서로 보여 준다.
 */
export function MapPage() {
  const [searchParams] = useSearchParams()
  const companyId = searchParams.get(COMPANY_ID_PARAM)
  const [isMockMap, setIsMockMap] = useState(false)
  const showMockMap = useCallback(() => setIsMockMap(true), [])

  return (
    <div className={styles.page}>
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
  const naver = useNaverMaps()
  const [showsAll, setShowsAll] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      companyService.getById(companyId),
      getAllNearby(companyId),
    ])
      .then(([company, restaurants]) => {
        if (cancelled) return
        setState({
          status: 'ready',
          company: company.data,
          restaurants,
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

  if (state.status === 'loading' || naver.status === 'loading') {
    return (
      <StateMessage
        title="주변 식당을 불러오는 중이에요"
        description="식당이 많은 곳은 10초쯤 걸릴 수 있어요."
      />
    )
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

  const listed = showsAll ? restaurants : restaurants.slice(0, LIST_LIMIT)

  return (
    <>
      {isMockMap ? (
        <DemoBanner>{LABELS.DEMO_MAP}</DemoBanner>
      ) : (
        company.isDemo && <DemoBanner>{LABELS.DEMO_DATA}</DemoBanner>
      )}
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
            <Link
              className={styles.action}
              to={withCompany(ROUTES.GAMES, company.id)}
            >
              게임으로 정하기
            </Link>
          </nav>
        </header>

        <div className={styles.map}>
          {naver.status === 'ready' ? (
            <NaverMap
              maps={naver.maps}
              company={company}
              restaurants={restaurants}
              selectedId={selected?.id ?? null}
              onSelect={handleSelect}
            />
          ) : isMockMap ? (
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
            {!isMockMap && naver.status === 'unavailable' &&
              'NAVER 지도를 연결하지 못해 오픈스트리트맵 지도를 표시하고 있어요. '}
            {isMockMap &&
              '지도를 불러오지 못해 회사에서의 거리와 방향만 그림으로 보여 드려요. 위쪽이 북쪽이에요. '}
            {company.isDemo
              ? '식당은 시연용 가상 데이터라 지도에 보이는 실제 가게와 달라요.'
              : '식당 정보는 © OpenStreetMap 자료예요. 빠지거나 문을 닫은 식당이 있을 수 있어요.'}
          </p>
          {naver.status === 'unavailable' && (
            <NaverFailureNote failure={naver.failure} />
          )}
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
                  <RestaurantSummary
                    restaurant={selected}
                    companyId={companyId}
                  />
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
                  {listed.map((restaurant) => (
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
                          {formatCategory(restaurant.category)} ·{' '}
                          {formatDistance(restaurant.distanceM)} ·{' '}
                          {formatPrice(restaurant.priceKRW)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {listed.length < restaurants.length && (
                  <button
                    type="button"
                    className={styles.more}
                    onClick={() => setShowsAll(true)}
                  >
                    식당 {restaurants.length}곳 모두 보기
                  </button>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </>
  )
}
