// Klien API tunggal: header Authorization, parsing envelope, pemetaan galat.
const BASE = import.meta.env.VITE_API_URL ?? ''
const TOKEN_KEY = 'kapro_token'

export const UNAUTHORIZED_EVENT = 'kapro:unauthorized'

export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
export const setToken = (t: string | null) =>
  t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY)

export type RowError = { baris: number; alasan: string }
export type Pagination = { limit: number; total: number; next_cursor: string | null }
export type Meta = { pagination?: Pagination }
export type ApiResult<T> = { data: T; meta?: Meta }

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string> = {},
    public rows: RowError[] = [],
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Sesi berakhir (401): hapus sesi, tandai agar halaman login menampilkan alasannya, lalu ke /login.
export function sesiBerakhir() {
  setToken(null)
  sessionStorage.removeItem('kapro_user')
  sessionStorage.setItem('kapro_sesi_berakhir', '1')
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  window.location.hash = '#/login'
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers)
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json')

  let res: Response
  try {
    res = await fetch(BASE + path, { ...init, headers })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    throw new ApiError(0, 'JARINGAN', 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.')
  }

  const body = await res.json().catch(() => null)
  if (res.ok && body?.success) return { data: body.data as T, meta: body.meta as Meta | undefined }

  // 401 selain dari halaman login: sesi berakhir -> hapus token dan kembali ke /login.
  if (res.status === 401 && path !== '/api/v1/auth/login') sesiBerakhir()

  throw new ApiError(
    res.status,
    body?.error?.code ?? 'KESALAHAN_SERVER',
    body?.message ?? res.statusText ?? 'Terjadi kesalahan pada server',
    body?.error?.fields ?? {},
    body?.error?.rows ?? [],
  )
}
