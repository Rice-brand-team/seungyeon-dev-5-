import { useEffect, useState } from 'react'
import { Header } from './components/common/Header'
import { SearchBar } from './components/common/SearchBar'
import './App.css'

function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [query, setQuery] = useState(
    () => new URLSearchParams(window.location.search).get('q') ?? '',
  )

  useEffect(() => {
    const handlePopState = () => {
      setPath(window.location.pathname)
      setQuery(new URLSearchParams(window.location.search).get('q') ?? '')
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (nextPath: string) => {
    window.history.pushState({}, '', nextPath)
    setPath(window.location.pathname)
    setQuery(new URLSearchParams(window.location.search).get('q') ?? '')
  }

  const submitSearch = (value: string) => {
    const searchParams = new URLSearchParams()
    const normalizedQuery = value.trim()

    if (normalizedQuery) {
      searchParams.set('q', normalizedQuery)
    }

    const queryString = searchParams.toString()
    navigate(`/restaurants${queryString ? `?${queryString}` : ''}`)
  }

  let page = null

  if (path === '/') {
    page = (
      <main className="app-main app-home" aria-label="홈">
        <section className="hero">
          <h1>3분 만에 결정하는 점심</h1>
          <SearchBar value={query} onChange={setQuery} onSubmit={submitSearch} />
          <button
            className="hero-cta"
            type="button"
            onClick={() => navigate('/location')}
          >
            1km 맛집 바로 보기
          </button>
        </section>
      </main>
    )
  } else if (path === '/location') {
    page = (
      <main className="app-main app-placeholder" aria-label="회사 위치 설정 페이지">
        <h1>회사 위치 설정</h1>
      </main>
    )
  } else if (path === '/restaurants') {
    page = (
      <main className="app-main app-placeholder" aria-label="맛집 검색 페이지">
        <section className="restaurant-search">
          <h1>맛집</h1>
          <SearchBar value={query} onChange={setQuery} onSubmit={submitSearch} />
        </section>
      </main>
    )
  } else if (path === '/my') {
    page = (
      <main className="app-main app-placeholder" aria-label="마이페이지">
        <h1>마이페이지</h1>
      </main>
    )
  } else if (path !== '/') {
    page = (
      <main className="app-main app-placeholder" aria-label="페이지를 찾을 수 없음">
        <h1>찾으시는 페이지를 찾을 수 없어요</h1>
      </main>
    )
  }

  return (
    <>
      <Header
        onLocationClick={() => navigate('/location')}
        onLoginClick={() => navigate('/my')}
      />
      {page}
    </>
  )
}

export default App
