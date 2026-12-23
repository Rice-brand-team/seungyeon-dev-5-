import { useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Company, Id, RestaurantCard } from '../../types'
import { SEARCH_RADIUS_M } from '../../utils/distance'
import {
  hasNaverMapsAuthenticationFailed,
  type NaverMarker,
  type NaverMaps,
} from '../../utils/naverSdk'
import { isCompactMap } from './format'
import { CompanyMarker, RestaurantPin } from './MapMarkers'
import styles from './StreetMap.module.css'

interface NaverMapProps {
  /** SDK가 준비되면 useNaverMaps에서 가져온다 */
  maps: NaverMaps
  company: Company
  restaurants: RestaurantCard[]
  selectedId: Id | null
  onSelect: (restaurantId: Id) => void
}

const Z_INDEX_PIN = 1
const Z_INDEX_COMPANY = 2
const Z_INDEX_SELECTED_PIN = 3
const INITIAL_ZOOM = 15

function createMarkerElement(): HTMLDivElement {
  const element = document.createElement('div')
  element.className = styles.spot
  return element
}

function readToken(name: string): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
}

/** NAVER 지도를 사용해 회사 위치, 1km 범위, 식당 핀을 표시한다. */
export function NaverMap({
  maps,
  company,
  restaurants,
  selectedId,
  onSelect,
}: NaverMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef(new Map<Id, NaverMarker>())
  const companyElement = useMemo(() => createMarkerElement(), [])
  const pinElements = useMemo(
    () => new Map(restaurants.map(({ id }) => [id, createMarkerElement()])),
    [restaurants],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const center = new maps.LatLng(company.lat, company.lng)
    const map = new maps.Map(container, {
      center,
      zoom: INITIAL_ZOOM,
      scrollWheel: false,
      zoomControl: true,
      zoomControlOptions: { position: maps.Position.TOP_RIGHT },
    })
    const blue = readToken('--bj-blue-500')
    const circle = new maps.Circle({
      center,
      radius: SEARCH_RADIUS_M,
      strokeWeight: 2,
      strokeColor: blue,
      strokeOpacity: 1,
      fillColor: blue,
      fillOpacity: 0.08,
      clickable: false,
    })
    circle.setMap(map)
    map.fitBounds(circle.getBounds())

    const companyMarker = new maps.Marker({
      position: center,
      map,
      title: company.name,
      icon: { content: companyElement, anchor: new maps.Point(0, 0) },
      clickable: false,
      zIndex: Z_INDEX_COMPANY,
    })

    const markers = markersRef.current
    for (const restaurant of restaurants) {
      const element = pinElements.get(restaurant.id)
      if (!element) continue
      markers.set(
        restaurant.id,
        new maps.Marker({
          position: new maps.LatLng(restaurant.lat, restaurant.lng),
          map,
          title: restaurant.name,
          icon: { content: element, anchor: new maps.Point(0, 0) },
          clickable: false,
          zIndex: Z_INDEX_PIN,
        }),
      )
    }

    const resizeObserver = new ResizeObserver(() => {
      map.autoResize()
      map.fitBounds(circle.getBounds())
    })
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      if (hasNaverMapsAuthenticationFailed()) {
        markers.clear()
        return
      }
      companyMarker.setMap(null)
      circle.setMap(null)
      for (const marker of markers.values()) marker.setMap(null)
      markers.clear()
      map.destroy()
    }
  }, [maps, company, restaurants, companyElement, pinElements])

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
