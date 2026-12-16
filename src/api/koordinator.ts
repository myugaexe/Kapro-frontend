import { ApiError, api, getToken, sesiBerakhir, type RowError } from './client'
import type { Kelompok, Proyek } from './types'

export type JenisImpor = 'dosen' | 'mitra' | 'kelompok' | 'anggota' | 'proyek'
export type LaporanImpor = { diproses: number; berhasil: number; gagal: RowError[] }

export function impor(jenis: JenisImpor, berkas: File) {
  const fd = new FormData()
  fd.append('berkas', berkas)
  return api<LaporanImpor>(`/api/v1/impor/${jenis}`, { method: 'POST', body: fd })
}

export const getKelompokBelumDitugaskan = (signal?: AbortSignal) =>
  api<Kelompok[]>('/api/v1/rekap/kelompok-belum-ditugaskan', { signal })

export const getProyekBersisa = (signal?: AbortSignal) =>
  api<Proyek[]>('/api/v1/rekap/proyek-bersisa', { signal })

// Ekspor membalas text/csv, bukan envelope JSON, jadi tidak lewat api().
export async function unduhEksporPenugasan() {
  const res = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/v1/ekspor/penugasan.csv`, {
    headers: { Authorization: `Bearer ${getToken() ?? ''}` },
  }).catch(() => {
    throw new ApiError(0, 'JARINGAN', 'Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.')
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    if (res.status === 401) sesiBerakhir()
    throw new ApiError(res.status, body?.error?.code ?? 'KESALAHAN_SERVER', body?.message ?? 'Ekspor gagal')
  }
  const url = URL.createObjectURL(await res.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = 'penugasan.csv'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
