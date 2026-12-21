import { useEffect, useState } from 'react'
import { Header } from './components/common/Header'
import './App.css'

function App() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (nextPath: string) => {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
  }

  let page = null

  if (path === '/location') {
    page = (
      <main className="app-main app-placeholder" aria-label="회사 위치 설정 페이지">
        <h1>회사 위치 설정</h1>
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
      {page ?? <main className="app-main" aria-label="홈" />}
    </>
  )
}

export default App
