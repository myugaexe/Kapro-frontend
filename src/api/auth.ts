import { api } from './client'
import type { Pengguna } from './types'

export type LoginData = {
  token: string
  token_type: string
  expires_at: string
  user: Pengguna
}

export const healthz = (signal?: AbortSignal) => api<{ status: string }>('/healthz', { signal })

export const login = (body: { username: string; password: string }) =>
  api<LoginData>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(body) })
