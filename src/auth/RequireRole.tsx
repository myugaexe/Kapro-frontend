import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { Peran } from '../api/types'
import { useAuth } from './AuthContext'
import { berandaPeran } from '../components/Layout'

// Hanya kenyamanan: server tetap penegak otorisasi (403/404).
export default function RequireRole({ peran, children }: { peran: Peran[]; children: ReactNode }) {
  const { user } = useAuth()
  if (!user || !peran.includes(user.peran as Peran)) return <Navigate to={berandaPeran(user?.peran)} replace />
  return <>{children}</>
}
