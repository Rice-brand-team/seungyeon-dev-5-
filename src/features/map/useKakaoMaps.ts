import { useEffect, useState } from 'react'
import { loadKakaoMaps, type KakaoMaps } from '../../utils/kakaoSdk'

export type KakaoMapsState =
  | { status: 'loading' }
  /** 키가 없거나 불러오지 못했다 → 오픈스트리트맵을 쓴다 */
  | { status: 'unavailable' }
  | { status: 'ready'; maps: KakaoMaps }

/** 카카오맵을 쓸 수 있는지와, 준비된 SDK를 알려 준다. */
export function useKakaoMaps(): KakaoMapsState {
  const [state, setState] = useState<KakaoMapsState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    void loadKakaoMaps().then((maps) => {
      if (cancelled) return
      setState(maps ? { status: 'ready', maps } : { status: 'unavailable' })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
