import { Navigate, RouterProvider, createHashRouter, Link } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth'
import Layout from './components/Layout'
import Login from './pages/Login'
import CekApi from './pages/CekApi'
import Katalog from './pages/Katalog'
import ProyekDetail from './pages/ProyekDetail'

function NotFound() {
  return (
    <div className="login-wrap">
      <div className="card login">
        <h1>Halaman tidak ditemukan</h1>
        <Link to="/katalog">Ke katalog proyek</Link>
      </div>
    </div>
  )
}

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
      { path: '/', element: <Navigate to="/katalog" replace /> },
      { path: '/katalog', element: <Katalog /> },
      { path: '/katalog/:kode', element: <ProyekDetail /> },
    ],
  },
  { path: '*', element: <NotFound /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
