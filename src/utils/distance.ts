import { RADIUS_LIMIT_M, UNKNOWN_DISTANCE_LABEL } from '../constants/labels'

const EARTH_RADIUS_M = 6_371_000

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function calculateDistanceM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(EARTH_RADIUS_M * c)
}

export function isWithinLunchRadius(distanceM: number | null): boolean {
  return distanceM !== null && distanceM <= RADIUS_LIMIT_M
}

export function formatDistanceM(distanceM: number | null): string {
  if (distanceM === null) {
    return UNKNOWN_DISTANCE_LABEL
  }
  return `${distanceM.toLocaleString('ko-KR')}m`
}
