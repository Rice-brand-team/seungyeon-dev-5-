import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SearchBar } from '../components/common/SearchBar'
import { ROUTES } from '../constants/routes'
import { serializeRestaurantQuery } from '../utils/filters'
import styles from './LandingPage.module.css'

/** 랜딩 — 지금은 검색창과 바로가기만 있다. 사전예약 등 나머지는 3번 파트가 채운다. */
export function LandingPage() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')

  const handleSearch = (value: string) => {
    const query = serializeRestaurantQuery({ q: value })
    navigate(query ? `${ROUTES.RESTAURANTS}?${query}` : ROUTES.RESTAURANTS)
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.title}>3분 만에 결정하는 점심</h1>
        <SearchBar
          value={keyword}
          onChange={setKeyword}
          onSubmit={handleSearch}
        />
        <button
          className={styles.cta}
          type="button"
          onClick={() => navigate(ROUTES.LOCATION)}
        >
          1km 맛집 바로 보기
        </button>
      </section>
    </div>
  )
}
