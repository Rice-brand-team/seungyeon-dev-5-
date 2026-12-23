import { LOAD_TIMEOUT_MS, type NaverMapsFailure } from '../../utils/naverSdk'
import styles from './NaverFailureNote.module.css'

function describe({ reason }: NaverMapsFailure): string {
  switch (reason) {
    case 'noKey':
      return '키가 없어요. .env의 VITE_NAVER_MAP_KEY_ID를 확인해 주세요.'
    case 'auth':
      return `키가 틀렸거나, 이 사이트 주소(${window.location.origin})가 네이버에 등록되지 않았어요.`
    case 'quota':
      return '사용 한도를 넘었어요.'
    case 'network':
      return '서버에 연결하지 못했어요. 인터넷 연결이나 광고 차단 프로그램을 확인해 주세요.'
    case 'timeout':
      return `${LOAD_TIMEOUT_MS / 1000}초 안에 응답이 없었어요.`
    case 'unknown':
      return '일시적인 문제가 있어요. 새로고침해 주세요.'
  }
}

/** 네이버 지도 대신 다른 지도가 나온 이유. 지도 아래에 작게 보여 준다. */
export function NaverFailureNote({ failure }: { failure: NaverMapsFailure }) {
  return (
    <p className={styles.note}>
      네이버 지도 오류: {describe(failure)}
      {failure.detail && ` (${failure.detail})`}
    </p>
  )
}
