import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <span className="brand">KaPro</span>
          <nav aria-label="Menu utama">
            <NavLink to="/katalog">Katalog proyek</NavLink>
          </nav>
          <div className="who">
            <span>
              {user?.nama} <span className="muted">({user?.peran})</span>
            </span>
            <button type="button" className="btn btn-quiet" onClick={logout}>
              Keluar
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  )
}
