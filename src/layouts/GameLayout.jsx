import { Navigate, Outlet, useLocation } from 'react-router-dom'
import CharacterPanel from '../components/game/CharacterPanel.jsx'
import GameHeader from '../components/game/GameHeader.jsx'
import GameLog from '../components/game/GameLog.jsx'
import GameNavigation from '../components/game/GameNavigation.jsx'
import Button from '../components/ui/Button.jsx'
import { useGameStore } from '../stores/gameStore.js'

export default function GameLayout() {
  const game = useGameStore((state) => state.game)
  const { pathname } = useLocation()
  if (!game) return <Navigate to="/create-character" replace />
  if (game.phase === 'ENDED') return <Navigate to="/ending" replace />

  return (
    <>
      <a className="skip-link" href="#game-content">Đến nội dung chính</a>
      <GameHeader />
      <div className="game-shell">
        <CharacterPanel />
        <div className="game-main">
          <GameNavigation />
          {game.pendingEvent && pathname !== '/game/events' && (
            <div className="notice">Có sự kiện chờ xử lý. <Button to="/game/events" variant="secondary">Xem sự kiện</Button></div>
          )}
          <main id="game-content"><Outlet /></main>
        </div>
        <GameLog />
      </div>
    </>
  )
}
