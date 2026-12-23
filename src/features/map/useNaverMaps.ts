import { useEffect, useState } from 'react'
import {
  loadNaverMaps,
  onNaverAuthFailure,
  type NaverMaps,
  type NaverMapsFailure,
} from '../../utils/naverSdk'

export type NaverMapsState =
  | { status: 'loading' }
  /** 키가 없거나, 키 인증에 실패했거나, 불러오지 못했다 → 오픈스트리트맵을 쓴다 */
  | { status: 'unavailable'; failure: NaverMapsFailure }
  | { status: 'ready'; maps: NaverMaps }

/** 네이버 지도를 쓸 수 있는지와, 준비된 SDK를 알려 준다. */
export function useNaverMaps(): NaverMapsState {
  const [state, setState] = useState<NaverMapsState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    const stopListening = onNaverAuthFailure((failure) =>
      setState({ status: 'unavailable', failure }),
    )
    void loadNaverMaps().then(({ maps, failure }) => {
      if (cancelled) return
      setState(
        maps ? { status: 'ready', maps } : { status: 'unavailable', failure },
      )
    })
    return () => {
      cancelled = true
      stopListening()
    }
  }, [])

  return state
}
