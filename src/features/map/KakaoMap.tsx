import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Company, Id, RestaurantCard } from '../../types'
import { SEARCH_RADIUS_M } from '../../utils/distance'
import type { KakaoCustomOverlay, KakaoMaps } from '../../utils/kakaoSdk'
import { isCompactMap } from './format'
import { CompanyMarker, RestaurantPin } from './MapMarkers'
import styles from './StreetMap.module.css'

interface KakaoMapProps {
  /** 준비가 끝난 카카오맵 SDK (useKakaoMaps) */
  maps: KakaoMaps
  company: Company
  restaurants: RestaurantCard[]
  selectedId: Id | null
  onSelect: (restaurantId: Id) => void
}

const Z_INDEX_PIN = 1
const Z_INDEX_COMPANY = 2
const Z_INDEX_SELECTED_PIN = 3
/** 처음 지도를 만들 때의 확대 단계. 곧바로 1km 원이 다 보이게 맞춰진다. */
const INITIAL_LEVEL = 5

/** tokens.css 의 색 값을 읽는다 (카카오맵은 CSS 변수를 직접 못 받는다) */
function readToken(name: string): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
}

/** 카카오맵 — 회사를 가운데 두고 1km 원과 식당 핀을 올린다. */
export function KakaoMap({
  maps,
  company,
  restaurants,
  selectedId,
  onSelect,
}: KakaoMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const overlaysRef = useRef(new Map<Id, KakaoCustomOverlay>())

  // 지도 위에 얹을 빈 상자들. 내용은 아래에서 React가 채운다.
  const companyElement = useMemo(() => document.createElement('div'), [])
  const pinElements = useMemo(
    () => new Map(restaurants.map(({ id }) => [id, document.createElement('div')])),
    [restaurants],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const center = new maps.LatLng(company.lat, company.lng)
    const map = new maps.Map(container, {
      center,
      level: INITIAL_LEVEL,
      // 페이지를 내리다가 지도가 확대되지 않게, 확대는 버튼으로 한다
      scrollwheel: false,
    })
    map.addControl(new maps.ZoomControl(), maps.ControlPosition.RIGHT)

    const blue = readToken('--bj-blue-500')
    const circle = new maps.Circle({
      center,
      radius: SEARCH_RADIUS_M,
      strokeWeight: 2,
      strokeColor: blue,
      strokeOpacity: 1,
      fillColor: blue,
      fillOpacity: 0.08,
    })
    circle.setMap(map)
    map.setBounds(circle.getBounds())

    new maps.CustomOverlay({
      position: center,
      content: companyElement,
      zIndex: Z_INDEX_COMPANY,
    }).setMap(map)

    const overlays = overlaysRef.current
    for (const restaurant of restaurants) {
      const element = pinElements.get(restaurant.id)
      if (!element) continue
      const overlay = new maps.CustomOverlay({
        position: new maps.LatLng(restaurant.lat, restaurant.lng),
        content: element,
        zIndex: Z_INDEX_PIN,
        clickable: true,
      })
      overlay.setMap(map)
      overlays.set(restaurant.id, overlay)
    }

    // 화면 크기가 바뀌면 1km 원이 다 보이게 다시 맞춘다
    const resizeObserver = new ResizeObserver(() => {
      map.relayout()
      map.setBounds(circle.getBounds())
    })
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      overlays.clear()
      container.replaceChildren()
    }
  }, [maps, company, restaurants, companyElement, pinElements])

  // 고른 핀을 다른 핀 위로 올린다
  useEffect(() => {
    for (const [restaurantId, overlay] of overlaysRef.current) {
      overlay.setZIndex(
        restaurantId === selectedId ? Z_INDEX_SELECTED_PIN : Z_INDEX_PIN,
      )
    }
  }, [selectedId, restaurants])

  return (
    <div
      className={styles.frame}
      role="group"
      aria-label={`${company.name} 기준 1km 지도, 식당 ${restaurants.length}곳`}
    >
      <div ref={containerRef} className={styles.map} />
      {createPortal(<CompanyMarker company={company} />, companyElement)}
      {restaurants.map((restaurant) => {
        const element = pinElements.get(restaurant.id)
        return (
          element &&
          createPortal(
            <RestaurantPin
              restaurant={restaurant}
              isSelected={restaurant.id === selectedId}
              isCompact={isCompactMap(restaurants.length)}
              onSelect={() => onSelect(restaurant.id)}
            />,
            element,
            restaurant.id,
          )
        )
      })}
    </div>
  )
}
