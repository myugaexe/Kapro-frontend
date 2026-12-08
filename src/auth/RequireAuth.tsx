import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getToken } from '../api/client'
import { useAuth } from './AuthContext'

// Hanya kenyamanan: server tetap penegak otorisasi.
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const loc = useLocation()
  if (!user || !getToken()) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  return <>{children}</>
}
