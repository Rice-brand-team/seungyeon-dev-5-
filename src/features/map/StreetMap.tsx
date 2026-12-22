import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Company, Id, RestaurantCard } from '../../types'
import { SEARCH_RADIUS_M } from '../../utils/distance'
import { isCompactMap } from './format'
import { CompanyMarker, RestaurantPin } from './MapMarkers'
import styles from './StreetMap.module.css'

interface StreetMapProps {
  company: Company
  restaurants: RestaurantCard[]
  selectedId: Id | null
  onSelect: (restaurantId: Id) => void
  /** 지도 그림을 하나도 받지 못했을 때 (인터넷 끊김 등). 화면은 모의 지도로 바꾼다. */
  onUnavailable: () => void
}

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
/** 오픈스트리트맵을 무료로 쓰는 조건이라 지우면 안 된다 */
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const MAX_ZOOM = 19

const Z_OFFSET_COMPANY = 1000
const Z_OFFSET_SELECTED_PIN = 2000

function createPinElement(): HTMLDivElement {
  const element = document.createElement('div')
  element.className = styles.spot
  // 핀을 누르거나 두 번 눌러도 지도가 움직이거나 확대되지 않게 한다
  L.DomEvent.disableClickPropagation(element)
  return element
}

/** element의 가운데가 좌표에 오는 표시를 만든다. 키보드 조작은 안쪽 버튼이 맡는다. */
function createMarker(
  position: L.LatLngExpression,
  element: HTMLElement,
  zIndexOffset = 0,
): L.Marker {
  return L.marker(position, {
    icon: L.divIcon({ html: element, className: styles.icon, iconSize: [0, 0] }),
    keyboard: false,
    interactive: false,
    zIndexOffset,
  })
}

/**
 * 실제 지도 (오픈스트리트맵) — 회사를 가운데 두고 1km 원과 식당 핀을 올린다.
 * 핀은 모의 지도와 같은 부품(RestaurantPin)을 지도 위에 얹는다.
 */
export function StreetMap({
  company,
  restaurants,
  selectedId,
  onSelect,
  onUnavailable,
}: StreetMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef(new Map<Id, L.Marker>())

  // 지도 위에 얹을 빈 상자들. 내용은 아래에서 React가 채운다.
  const companyElement = useMemo(() => createPinElement(), [])
  const pinElements = useMemo(
    () => new Map(restaurants.map(({ id }) => [id, createPinElement()])),
    [restaurants],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const center = L.latLng(company.lat, company.lng)
    // toBounds는 한 변의 길이를 받으므로 반지름의 2배
    const searchArea = center.toBounds(SEARCH_RADIUS_M * 2)
    const map = L.map(container, {
      zoomControl: false,
      // 페이지를 내리다가 지도가 확대되지 않게, 확대는 버튼으로 한다
      scrollWheelZoom: false,
    }).fitBounds(searchArea)
    L.control.zoom({ zoomInTitle: '확대', zoomOutTitle: '축소' }).addTo(map)

    let hasLoadedTile = false
    L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: MAX_ZOOM })
      .on('tileload', () => {
        hasLoadedTile = true
      })
      // 한 화면의 그림을 다 시도했는데 하나도 못 받았으면 지도를 쓸 수 없는 것으로 본다
      .on('load', () => {
        if (!hasLoadedTile) onUnavailable()
      })
      .addTo(map)

    L.circle(center, {
      radius: SEARCH_RADIUS_M,
      className: styles.radius,
      interactive: false,
    }).addTo(map)

    createMarker(center, companyElement, Z_OFFSET_COMPANY).addTo(map)

    const markers = markersRef.current
    for (const restaurant of restaurants) {
      const element = pinElements.get(restaurant.id)
      if (!element) continue
      markers.set(
        restaurant.id,
        createMarker([restaurant.lat, restaurant.lng], element).addTo(map),
      )
    }

    // 화면 크기가 바뀌면 1km 원이 다 보이게 다시 맞춘다
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false })
      map.fitBounds(searchArea, { animate: false })
    })
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      markers.clear()
      map.remove()
    }
  }, [company, restaurants, companyElement, pinElements, onUnavailable])

  // 고른 핀을 다른 핀 위로 올린다
  useEffect(() => {
    for (const [restaurantId, marker] of markersRef.current) {
      marker.setZIndexOffset(
        restaurantId === selectedId ? Z_OFFSET_SELECTED_PIN : 0,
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
