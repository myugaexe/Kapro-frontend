import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/client'
import ErrorBox from './ErrorBox'

const html = (e: ApiError, catatan?: string) => renderToStaticMarkup(<ErrorBox error={e} catatan={catatan} />)

describe('ErrorBox', () => {
  it('menampilkan message dan detail fields (422)', () => {
    const e = new ApiError(422, 'VALIDASI_GAGAL', 'Masukan proyek tidak valid', { judul: 'panjang 5–200 karakter' })
    const out = html(e)
    expect(out).toContain('Masukan proyek tidak valid')
    expect(out).toContain('judul')
    expect(out).toContain('panjang 5–200 karakter')
  })

  it.each([
    ['KUOTA_HABIS', 'Kuota proyek sudah habis'],
    ['KELOMPOK_SUDAH_DITUGASKAN', 'Kelompok sudah punya penugasan aktif'],
    ['PROYEK_BELUM_TERBIT', 'Proyek belum terbit'],
    ['PENUGASAN_TIDAK_AKTIF', 'Penugasan sudah diubah pengguna lain'],
    ['STATUS_TIDAK_SESUAI', 'Status proyek sudah berubah'],
    ['PROYEK_TIDAK_DAPAT_DIUBAH', 'Proyek tidak dapat diubah'],
  ])('kode 409 %s mendapat judul yang jelas', (kode, judul) => {
    expect(html(new ApiError(409, kode, 'pesan server'))).toContain(judul)
  })

  it('menampilkan catatan dan tombol coba lagi bila diminta', () => {
    const out = renderToStaticMarkup(<ErrorBox error={new ApiError(0, 'JARINGAN', 'putus')} onRetry={() => {}} catatan="Data dimuat ulang." />)
    expect(out).toContain('Server tidak terjangkau')
    expect(out).toContain('Data dimuat ulang.')
    expect(out).toContain('Coba lagi')
  })
})
