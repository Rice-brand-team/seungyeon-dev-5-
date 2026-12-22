import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Company, Id, RestaurantCard } from '../../types'
import { SEARCH_RADIUS_M } from '../../utils/distance'
import type { NaverMaps, NaverMarker } from '../../utils/naverSdk'
import { isCompactMap } from './format'
import { CompanyMarker, RestaurantPin } from './MapMarkers'
import styles from './StreetMap.module.css'

interface NaverMapProps {
  /** 준비가 끝난 네이버 지도 SDK (useNaverMaps) */
  maps: NaverMaps
  company: Company
  restaurants: RestaurantCard[]
  selectedId: Id | null
  onSelect: (restaurantId: Id) => void
}

const Z_INDEX_PIN = 1
const Z_INDEX_COMPANY = 2
const Z_INDEX_SELECTED_PIN = 3
/** 처음 지도를 만들 때의 확대 단계. 곧바로 1km 원이 다 보이게 맞춰진다. */
const INITIAL_ZOOM = 14

/** 핀 위에서 일어난 이 동작들은 지도로 넘기지 않는다 (지도가 움직이거나 확대되지 않게) */
const PIN_EVENTS = [
  'mousedown',
  'touchstart',
  'pointerdown',
  'click',
  'dblclick',
] as const

/** tokens.css 의 색 값을 읽는다 (네이버 지도는 CSS 변수를 직접 못 받는다) */
function readToken(name: string): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
}

function createPinElement(): HTMLDivElement {
  const element = document.createElement('div')
  element.className = styles.spot
  for (const type of PIN_EVENTS) {
    element.addEventListener(type, (event) => event.stopPropagation())
  }
  return element
}

/** 네이버 지도 — 회사를 가운데 두고 1km 원과 식당 핀을 올린다. */
export function NaverMap({
  maps,
  company,
  restaurants,
  selectedId,
  onSelect,
}: NaverMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef(new Map<Id, NaverMarker>())

  // 지도 위에 얹을 빈 상자들. 내용은 아래에서 React가 채운다.
  const companyElement = useMemo(() => createPinElement(), [])
  const pinElements = useMemo(
    () => new Map(restaurants.map(({ id }) => [id, createPinElement()])),
    [restaurants],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const center = new maps.LatLng(company.lat, company.lng)
    const map = new maps.Map(container, {
      center,
      zoom: INITIAL_ZOOM,
      // 페이지를 내리다가 지도가 확대되지 않게, 확대는 버튼으로 한다
      scrollWheel: false,
      zoomControl: true,
      zoomControlOptions: { position: maps.Position.TOP_RIGHT },
    })

    const blue = readToken('--bj-blue-500')
    const circle = new maps.Circle({
      map,
      center,
      radius: SEARCH_RADIUS_M,
      strokeWeight: 2,
      strokeColor: blue,
      strokeOpacity: 1,
      fillColor: blue,
      fillOpacity: 0.08,
      clickable: false,
    })
    map.fitBounds(circle.getBounds())

    // 상자의 가운데를 좌표에 맞추는 일은 styles.spot 이 한다
    const anchor = new maps.Point(0, 0)
    new maps.Marker({
      map,
      position: center,
      icon: { content: companyElement, anchor },
      zIndex: Z_INDEX_COMPANY,
    })

    const markers = markersRef.current
    for (const restaurant of restaurants) {
      const element = pinElements.get(restaurant.id)
      if (!element) continue
      markers.set(
        restaurant.id,
        new maps.Marker({
          map,
          position: new maps.LatLng(restaurant.lat, restaurant.lng),
          icon: { content: element, anchor },
          zIndex: Z_INDEX_PIN,
        }),
      )
    }

    // 화면 크기가 바뀌면 1km 원이 다 보이게 다시 맞춘다
    const resizeObserver = new ResizeObserver(() => {
      map.autoResize()
      map.fitBounds(circle.getBounds())
    })
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      markers.clear()
      try {
        map.destroy()
      } catch {
        // 키 인증에 실패하면 네이버가 SDK 안을 비워서 destroy가 오류를 낸다. 그림만 지운다.
        container.replaceChildren()
      }
    }
  }, [maps, company, restaurants, companyElement, pinElements])

  // 고른 핀을 다른 핀 위로 올린다
  useEffect(() => {
    for (const [restaurantId, marker] of markersRef.current) {
      marker.setZIndex(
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
