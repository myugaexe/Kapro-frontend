import { api } from './client'
import type { Proyek } from './types'

export type Urut = 'terbaru' | 'judul' | 'sisa_kuota'

export type ProyekQuery = {
  q?: string
  teknologi?: string[]
  kode_mitra?: string
  urut?: Urut
  limit?: number
  cursor?: string
}

// URLSearchParams meng-encode karakter khusus (mis. % menjadi %25),
// jadi kata kunci berisi % atau _ aman dikirim apa adanya.
export function buildProyekQuery(p: ProyekQuery): string {
  const qs = new URLSearchParams()
  if (p.q) qs.set('q', p.q)
  p.teknologi?.forEach((t) => qs.append('teknologi', t))
  if (p.kode_mitra) qs.set('kode_mitra', p.kode_mitra)
  if (p.urut) qs.set('urut', p.urut)
  if (p.limit) qs.set('limit', String(p.limit))
  if (p.cursor) qs.set('cursor', p.cursor)
  return qs.toString()
}

export const getProyek = (p: ProyekQuery, signal?: AbortSignal) =>
  api<Proyek[]>(`/api/v1/proyek?${buildProyekQuery(p)}`, { signal })

export const getProyekDetail = (kode: string, signal?: AbortSignal) =>
  api<Proyek>(`/api/v1/proyek/${encodeURIComponent(kode)}`, { signal })
