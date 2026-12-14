import type { ReactNode } from 'react'
import { Navigate, RouterProvider, createHashRouter, Link } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth'
import RequireRole from './auth/RequireRole'
import { useAuth } from './auth/AuthContext'
import type { Peran } from './api/types'
import Layout, { berandaPeran } from './components/Layout'
import Login from './pages/Login'
import CekApi from './pages/CekApi'
import Katalog from './pages/Katalog'
import ProyekDetail from './pages/ProyekDetail'
import ProyekSaya from './pages/ProyekSaya'
import ProyekForm from './pages/ProyekForm'
import KelompokProyek from './pages/KelompokProyek'
import Moderasi from './pages/Moderasi'
import Penugasan from './pages/Penugasan'
import Riwayat from './pages/Riwayat'
import Rekap from './pages/Rekap'
import Impor from './pages/Impor'
import KelompokSaya from './pages/KelompokSaya'
import Bimbingan from './pages/Bimbingan'

function NotFound() {
  return (
    <div className="login-wrap">
      <div className="card login">
        <h1>Halaman tidak ditemukan</h1>
        <Link to="/">Ke beranda</Link>
      </div>
    </div>
  )
}

function Beranda() {
  const { user } = useAuth()
  return <Navigate to={berandaPeran(user?.peran)} replace />
}

const hanya = (peran: Peran[], el: ReactNode) => <RequireRole peran={peran}>{el}</RequireRole>
const KOOR: Peran[] = ['koordinator']

// Hash router: nginx di paket Docker tidak punya fallback ke index.html.
const router = createHashRouter([
  { path: '/login', element: <Login /> },
  { path: '/cek-api', element: <CekApi /> },
  {
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [
      { path: '/', element: <Beranda /> },
      { path: '/katalog', element: <Katalog /> },
      { path: '/katalog/:kode', element: <ProyekDetail /> },
      // Mitra
      { path: '/proyek-saya', element: hanya(['mitra'], <ProyekSaya />) },
      { path: '/proyek-saya/baru', element: hanya(['mitra'], <ProyekForm />) },
      { path: '/proyek-saya/:kode/ubah', element: hanya(['mitra'], <ProyekForm />) },
      { path: '/proyek-saya/:kode/kelompok', element: hanya(['mitra'], <KelompokProyek />) },
      // Mahasiswa & dosen
      { path: '/kelompok-saya', element: hanya(['mahasiswa'], <KelompokSaya />) },
      { path: '/bimbingan', element: hanya(['dosen'], <Bimbingan />) },
      // Koordinator
      { path: '/moderasi', element: hanya(KOOR, <Moderasi />) },
      { path: '/penugasan', element: hanya(KOOR, <Penugasan />) },
      { path: '/proyek/:kode/kelompok', element: hanya(KOOR, <KelompokProyek />) },
      { path: '/riwayat', element: hanya(KOOR, <Riwayat />) },
      { path: '/rekap', element: hanya(KOOR, <Rekap />) },
      { path: '/impor', element: hanya(KOOR, <Impor />) },
    ],
  },
  { path: '*', element: <NotFound /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
