import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BottomNav } from './components/common/BottomNav'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <BottomNav />
  </StrictMode>,
)
