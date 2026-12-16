import { useEffect, useRef, useState } from 'react'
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
  // reload() saat data sudah tampil memperbarui di tempat (tanpa kembali ke 'Memuat…'),
  // sehingga pesan galat dan isian di halaman tidak hilang ketika data disegarkan.
  const lunak = useRef(false)

  useEffect(() => {
    const ctrl = new AbortController()
    if (!lunak.current) setState({ status: 'loading' })
    lunak.current = false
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

  const reload = () => {
    if (state.status === 'ok') lunak.current = true
    setTick((t) => t + 1)
  }
  return { ...state, reload }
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
  // onGalat dipanggil dengan galat yang sama, mis. untuk memuat ulang data saat 409.
  // Penjaga lewat ref: dua klik dalam satu momen hanya mengirim satu permintaan.
  const berjalan = useRef(false)
  const jalankan = async <T,>(fn: () => Promise<T>, onGalat?: (e: ApiError) => void): Promise<T | undefined> => {
    if (berjalan.current) return undefined
    berjalan.current = true
    setSibuk(true)
    setGalat(null)
    try {
      return await fn()
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError(0, 'KESALAHAN_SERVER', 'Terjadi kesalahan tak terduga.')
      setGalat(err)
      onGalat?.(err)
      return undefined
    } finally {
      berjalan.current = false
      setSibuk(false)
    }
  }
  return { sibuk, galat, setGalat, jalankan }
}
