import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { applyAccent, loadAccent, applyTheme, loadTheme } from './lib/accent'
import App from './App.tsx'

// Apply saved appearance before first paint
applyTheme(loadTheme())
applyAccent(loadAccent())


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
