import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, api, getToken, setToken } from './client'

const balas = (status: number, body: unknown) =>
  vi.fn().mockResolvedValue({ ok: status < 400, status, statusText: 'x', json: async () => body })

// Menunggu promise yang diharapkan gagal dan mengembalikan ApiError-nya.
const galat = (p: Promise<unknown>) =>
  p.then(
    () => { throw new Error('seharusnya gagal') },
    (e) => e as ApiError,
  )

beforeEach(() => sessionStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('api()', () => {
  it('membuka envelope sukses dan mengirim header Authorization', async () => {
    setToken('abc')
    const f = balas(200, { success: true, status: 200, message: 'ok', data: [1], meta: { pagination: { limit: 1, total: 1, next_cursor: null } } })
    vi.stubGlobal('fetch', f)
    const r = await api<number[]>('/api/v1/proyek')
    expect(r.data).toEqual([1])
    expect(r.meta?.pagination?.total).toBe(1)
    expect((f.mock.calls[0][1].headers as Headers).get('Authorization')).toBe('Bearer abc')
  })

  it('422: membawa error.fields dan error.rows', async () => {
    vi.stubGlobal('fetch', balas(422, {
      success: false, status: 422, message: 'validasi gagal',
      error: { code: 'VALIDASI_GAGAL', fields: { judul: 'minimal 5 karakter' }, rows: [{ baris: 3, alasan: 'kelompok tidak ada' }] },
    }))
    const e = await galat(api('/x'))
    expect(e).toBeInstanceOf(ApiError)
    expect(e.code).toBe('VALIDASI_GAGAL')
    expect(e.fields.judul).toBe('minimal 5 karakter')
    expect(e.rows[0]).toEqual({ baris: 3, alasan: 'kelompok tidak ada' })
  })

  it('401 di luar login: hapus token dan arahkan ke /login', async () => {
    setToken('abc')
    vi.stubGlobal('fetch', balas(401, { success: false, status: 401, message: 'token tidak valid', error: { code: 'TOKEN_TIDAK_VALID' } }))
    await api('/api/v1/proyek').catch(() => {})
    expect(getToken()).toBeNull()
    expect(window.location.hash).toBe('#/login')
    expect(sessionStorage.getItem('kapro_sesi_berakhir')).toBe('1')
  })

  it('401 saat login (kredensial salah) tidak menghapus sesi lain', async () => {
    setToken('abc')
    vi.stubGlobal('fetch', balas(401, { success: false, status: 401, message: 'salah', error: { code: 'KREDENSIAL_SALAH' } }))
    const e = await galat(api('/api/v1/auth/login', { method: 'POST', body: '{}' }))
    expect(e.code).toBe('KREDENSIAL_SALAH')
    expect(getToken()).toBe('abc')
  })

  it('jaringan putus menjadi ApiError JARINGAN', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    const e = await galat(api('/x'))
    expect(e.code).toBe('JARINGAN')
  })
})
