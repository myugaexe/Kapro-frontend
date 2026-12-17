import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import logoIkon from '../assets/logo-ikon.png'

const LABEL_PERAN: Record<string, string> = {
  mahasiswa: 'Mahasiswa',
  dosen: 'Dosen',
  mitra: 'Mitra',
  koordinator: 'Koordinator',
}

const MENU: Record<string, { to: string; label: string }[]> = {
  mahasiswa: [
    { to: '/katalog', label: 'Katalog proyek' },
    { to: '/kelompok-saya', label: 'Kelompok saya' },
  ],
  dosen: [
    { to: '/katalog', label: 'Katalog proyek' },
    { to: '/bimbingan', label: 'Penugasan bimbingan' },
  ],
  mitra: [
    { to: '/katalog', label: 'Katalog proyek' },
    { to: '/proyek-saya', label: 'Proyek saya' },
  ],
  koordinator: [
    { to: '/moderasi', label: 'Moderasi' },
    { to: '/penugasan', label: 'Penugasan' },
    { to: '/riwayat', label: 'Riwayat' },
    { to: '/rekap', label: 'Rekap' },
    { to: '/impor', label: 'Impor' },
  ],
}

export const berandaPeran = (peran?: string) =>
  peran === 'koordinator' ? '/moderasi' : peran === 'mitra' ? '/proyek-saya' : '/katalog'

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <span className="brand">
            <img src={logoIkon} alt="" width={38} height={38} />
            <span className="brand-teks">
              <strong>KaPro</strong>
              <small>Capstone Project</small>
            </span>
          </span>
          <nav aria-label="Menu utama">
            {(MENU[user?.peran ?? ''] ?? MENU.mahasiswa).map((m) => (
              <NavLink key={m.to} to={m.to}>
                {m.label}
              </NavLink>
            ))}
          </nav>
          <div className="who">
            <span>
              {user?.nama} <span className="peran-chip">{LABEL_PERAN[user?.peran ?? ''] ?? user?.peran}</span>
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
