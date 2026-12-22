/**
 * 모의 지도 좌표 계산 (4번 파트) — 화면을 모르는 순수 함수.
 *
 * 회사를 한가운데에 두고, 식당의 위도 · 경도를 지도 안의 위치(%)로 바꾼다.
 * 1km 정도의 짧은 거리라 평면으로 펴서 계산해도 거리 계산(Haversine)과 1m 안쪽으로 같다.
 * 그래서 정확히 1000m인 식당은 1km 원 위에 놓인다.
 */
import { SEARCH_RADIUS_M, type LatLng } from '../../utils/distance'

/** 지도 한가운데에서 가장자리까지의 거리(미터). 1km 원 바깥에 여백을 둔다. */
export const MAP_EXTENT_M = 1200

const METERS_PER_DEGREE = 111_194.93

export interface MapPoint {
  /** 왼쪽에서의 위치 (0~100 %) */
  left: number
  /** 위쪽에서의 위치 (0~100 %) */
  top: number
}

/** 회사(center) 기준으로 point가 지도 어디에 놓이는지 */
export function toMapPoint(center: LatLng, point: LatLng): MapPoint {
  const eastM =
    (point.lng - center.lng) *
    METERS_PER_DEGREE *
    Math.cos((center.lat * Math.PI) / 180)
  const northM = (point.lat - center.lat) * METERS_PER_DEGREE
  return {
    left: ((eastM + MAP_EXTENT_M) / (MAP_EXTENT_M * 2)) * 100,
    top: ((MAP_EXTENT_M - northM) / (MAP_EXTENT_M * 2)) * 100,
  }
}

/** 미터를 지도 크기에 대한 비율(%)로. 원의 반지름을 그릴 때 쓴다. */
export function toMapPercent(meters: number): number {
  return (meters / (MAP_EXTENT_M * 2)) * 100
}

export const RADIUS_PERCENT = toMapPercent(SEARCH_RADIUS_M)
