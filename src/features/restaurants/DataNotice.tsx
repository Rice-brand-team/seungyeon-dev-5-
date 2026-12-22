import type { Company, RestaurantCard } from '../../types'
import { DemoBanner } from './DemoBanner'
import styles from './DataNotice.module.css'

interface DataNoticeProps {
  company: Company
  restaurants: readonly RestaurantCard[]
}

/** 시연용 회사면 시연 안내, 실제 장소면 자료 출처를 보여 준다. */
export function DataNotice({ company, restaurants }: DataNoticeProps) {
  if (company.isDemo) return <DemoBanner />
  if (restaurants.length === 0) return null
  return (
    <p className={styles.source}>
      자료 출처:{' '}
      {restaurants.some(({ placeUrl }) => placeUrl)
        ? '카카오맵'
        : '© OpenStreetMap'}
      . 가격 · 인원 · 평점은 확인되지 않아 조건으로 거르면 나오지 않아요.
    </p>
  )
}
