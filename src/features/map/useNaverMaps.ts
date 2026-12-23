import { useEffect, useState } from 'react'
import {
  hasNaverMapsAuthenticationFailed,
  loadNaverMaps,
  NAVER_MAP_AUTH_FAILURE_EVENT,
  type NaverMaps,
} from '../../utils/naverSdk'

export type NaverMapsState =
  | { status: 'loading' }
  /** 키가 없거나 SDK를 불러오지 못했다 → 오픈스트리트맵을 쓴다 */
  | { status: 'unavailable' }
  | { status: 'ready'; maps: NaverMaps }

export function useNaverMaps(): NaverMapsState {
  const [state, setState] = useState<NaverMapsState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    const handleAuthFailure = () => {
      if (!cancelled) setState({ status: 'unavailable' })
    }
    window.addEventListener(NAVER_MAP_AUTH_FAILURE_EVENT, handleAuthFailure)
    void loadNaverMaps().then((maps) => {
      if (cancelled) return
      setState(
        maps && !hasNaverMapsAuthenticationFailed()
          ? { status: 'ready', maps }
          : { status: 'unavailable' },
      )
    })
    return () => {
      cancelled = true
      window.removeEventListener(NAVER_MAP_AUTH_FAILURE_EVENT, handleAuthFailure)
    }
  }, [])

  return state
}
