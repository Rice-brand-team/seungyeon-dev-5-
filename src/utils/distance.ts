/**
 * 거리 계산 — 지도 · 목록 · 상세가 모두 이 함수를 쓴다.
 * 기준: 계약서 v2 8번 (Haversine, 1km = distanceM <= 1000)
 */

import { LABELS } from '../constants/labels'

/** 검색 반경(미터). 1000m는 포함, 1001m는 제외. */
export const SEARCH_RADIUS_M = 1000

const EARTH_RADIUS_M = 6_371_000

export interface LatLng {
  lat: number
  lng: number
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

/** 두 좌표 사이의 거리(미터, 정수로 반올림) */
export function getDistanceM(from: LatLng, to: LatLng): number {
  const dLat = toRadians(to.lat - from.lat)
  const dLng = toRadians(to.lng - from.lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(dLng / 2) ** 2
  return Math.round(2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a)))
}

/** 반경 안인지. 거리를 모르면(null) 반경 밖으로 친다. */
export function isWithinRadius(
  distanceM: number | null,
  radiusM: number = SEARCH_RADIUS_M,
): boolean {
  return distanceM !== null && distanceM <= radiusM
}

/** 화면에 보여 주는 거리. 모르면 "거리 미확인". */
export function formatDistanceM(distanceM: number | null): string {
  return distanceM === null
    ? LABELS.DISTANCE_UNKNOWN
    : `${distanceM.toLocaleString('ko-KR')}m`
}
