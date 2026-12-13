import { Link, Outlet } from 'react-router-dom'
import Brand from '../components/game/Brand.jsx'

export default function SiteLayout() {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav className="site-nav" aria-label="Điều hướng chính">
            <Link to="/menu">Menu</Link>
            <Link to="/settings">Cài đặt</Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  )
}
