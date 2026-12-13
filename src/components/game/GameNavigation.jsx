import { NavLink } from 'react-router-dom'
import { navigation } from '../../data/locations.js'
import { useGameStore } from '../../stores/gameStore.js'

export default function GameNavigation() {
  const event = useGameStore((state) => state.game.pendingEvent)
  return (
    <nav className="game-nav" aria-label="Khu vực trò chơi">
      {navigation.map(({ to, name, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/game'}>
          <Icon size={16} aria-hidden="true" />{name}
          {event && to === '/game/events' && <span className="notification" aria-label="Có sự kiện mới" />}
        </NavLink>
      ))}
    </nav>
  )
}
