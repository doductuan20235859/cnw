import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import LotusPreview from './pages/LotusPreview.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LotusPreview />
  </StrictMode>,
)
