import { useEffect, useState } from 'react'
import { ApiError, type ApiResult } from '../api/client'

type State<T> =
  | { status: 'loading' }
  | ({ status: 'ok' } & ApiResult<T>)
  | { status: 'error'; error: ApiError }

// Memuat data, menyimpan keadaan memuat/galat, dan menyediakan reload().
// Permintaan lama dibatalkan saat deps berubah supaya hasil basi tidak menimpa hasil baru.
export function useApi<T>(fetcher: (signal: AbortSignal) => Promise<ApiResult<T>>, deps: unknown[]) {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    setState({ status: 'loading' })
    fetcher(ctrl.signal).then(
      (r) => setState({ status: 'ok', data: r.data, meta: r.meta }),
      (e) => {
        if (ctrl.signal.aborted) return
        setState({
          status: 'error',
          error: e instanceof ApiError ? e : new ApiError(0, 'KESALAHAN_SERVER', 'Terjadi kesalahan tak terduga.'),
        })
      },
    )
    return () => ctrl.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  return { ...state, reload: () => setTick((t) => t + 1) }
}

export function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return v
}

// Menjalankan aksi (tombol/formulir) sambil menyimpan keadaan sibuk dan galat terakhir.
export function useAksi() {
  const [sibuk, setSibuk] = useState(false)
  const [galat, setGalat] = useState<ApiError | null>(null)
  const jalankan = async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setSibuk(true)
    setGalat(null)
    try {
      return await fn()
    } catch (e) {
      setGalat(e instanceof ApiError ? e : new ApiError(0, 'KESALAHAN_SERVER', 'Terjadi kesalahan tak terduga.'))
      return undefined
    } finally {
      setSibuk(false)
    }
  }
  return { sibuk, galat, setGalat, jalankan }
}
