import { api } from './client'
import type { HasilPenugasan, KelompokProyek, Penugasan, PenugasanDetail, Riwayat, StatusPenugasan } from './types'

const id = (n: number) => `/api/v1/penugasan/${n}`

export const tugaskan = (kode_kelompok: string, kode_proyek: string) =>
  api<HasilPenugasan>('/api/v1/penugasan', { method: 'POST', body: JSON.stringify({ kode_kelompok, kode_proyek }) })

export const pindah = (n: number, kode_proyek: string, alasan: string) =>
  api<HasilPenugasan>(`${id(n)}/pindah`, { method: 'POST', body: JSON.stringify({ kode_proyek, alasan }) })

export const batal = (n: number, alasan: string) =>
  api<Penugasan>(`${id(n)}/batal`, { method: 'POST', body: JSON.stringify({ alasan }) })

export const umumkan = () => api<{ jumlah: number }>('/api/v1/penugasan/umumkan', { method: 'POST' })

export function massal(berkas: File) {
  const fd = new FormData()
  fd.append('berkas', berkas)
  return api<{ jumlah: number }>('/api/v1/penugasan/massal', { method: 'POST', body: fd })
}

// Koordinator: semua (opsional per status); dosen: kelompok bimbingan yang sudah diumumkan.
export const getPenugasan = (status?: StatusPenugasan, signal?: AbortSignal) =>
  api<PenugasanDetail[]>(`/api/v1/penugasan${status ? `?status=${status}` : ''}`, { signal })

export const getRiwayatPenugasan = (n: number, signal?: AbortSignal) => api<Riwayat[]>(`${id(n)}/riwayat`, { signal })

export function getSemuaRiwayat(limit: number, cursor?: string, signal?: AbortSignal) {
  const qs = new URLSearchParams({ limit: String(limit) })
  if (cursor) qs.set('cursor', cursor)
  return api<Riwayat[]>(`/api/v1/riwayat-penugasan?${qs}`, { signal })
}

export const getKelompokSaya = (signal?: AbortSignal) =>
  api<PenugasanDetail>('/api/v1/kelompok-saya/penugasan', { signal })

export const getKelompokProyek = (kode: string, signal?: AbortSignal) =>
  api<KelompokProyek[]>(`/api/v1/proyek/${encodeURIComponent(kode)}/kelompok`, { signal })
