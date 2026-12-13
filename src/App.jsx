import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import GameLayout from './layouts/GameLayout.jsx'
import SiteLayout from './layouts/SiteLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import MainMenu from './pages/MainMenu.jsx'
import CreateCharacter from './pages/CreateCharacter.jsx'
import SelectGoal from './pages/SelectGoal.jsx'
import SelectCountry from './pages/SelectCountry.jsx'
import SelectJob from './pages/SelectJob.jsx'
import Dashboard from './pages/Dashboard.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import GameEnding from './pages/GameEnding.jsx'
import NotFound from './pages/NotFound.jsx'
import GuidePage from './pages/GuidePage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import SavesPage from './pages/SavesPage.jsx'
import JobPage from './features/job/JobPage.jsx'
import StudyPage from './features/study/StudyPage.jsx'
import SocialPage from './features/social/SocialPage.jsx'
import ShopPage from './features/shop/ShopPage.jsx'
import HealthPage from './features/health/HealthPage.jsx'
import EventPage from './features/events/EventPage.jsx'
import { useGameStore } from './stores/gameStore.js'

const FinancePage = lazy(() => import('./features/finance/FinancePage.jsx'))

export default function App() {
  const ready = useGameStore((state) => state.sessionReady)
  const initializeSession = useGameStore((state) => state.initializeSession)
  const error = useGameStore((state) => state.error)
  const clearError = useGameStore((state) => state.clearError)

  useEffect(() => { void initializeSession() }, [initializeSession])

  if (!ready) return <main className="wrap page" role="status">Đang tải phiên chơi…</main>

  return (
    <BrowserRouter>
      {error && <div className="wrap notice" role="alert">
        <span>{error}</span><button type="button" className="button button--secondary" onClick={clearError}>Đóng</button>
      </div>}
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MainMenu />} />
          <Route path="create-character" element={<CreateCharacter />} />
          <Route path="select-goal" element={<SelectGoal />} />
          <Route path="select-country" element={<SelectCountry />} />
          <Route path="select-job" element={<SelectJob />} />
          <Route path="guide" element={<GuidePage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="saves" element={<SavesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="ending" element={<GameEnding />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="game" element={<GameLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="job" element={<JobPage />} />
          <Route path="finance" element={<Suspense fallback={<p role="status">Đang tải tài chính…</p>}><FinancePage /></Suspense>} />
          <Route path="study" element={<StudyPage />} />
          <Route path="social" element={<SocialPage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="health" element={<HealthPage />} />
          <Route path="events" element={<EventPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
