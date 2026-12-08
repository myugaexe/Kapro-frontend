import type { components } from './schema'

type Skema = components['schemas']

export type Pengguna = Skema['Pengguna']

// Skema backend menandai semua kolom opsional; kolom yang selalu ada pada katalog dibuat wajib.
export type Proyek = Skema['Proyek'] & {
  kode_proyek: string
  judul: string
  teknologi: string[]
  sisa_kuota: number
}
