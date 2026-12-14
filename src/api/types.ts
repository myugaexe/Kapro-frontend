import type { components } from './schema'

type Skema = components['schemas']

export type Pengguna = Skema['Pengguna']
export type Peran = 'mahasiswa' | 'dosen' | 'mitra' | 'koordinator'

export type StatusProyek = 'draf' | 'diajukan' | 'terbit' | 'ditolak' | 'penuh' | 'ditutup'

// Skema backend menandai semua kolom opsional; kolom yang selalu ada pada katalog dibuat wajib.
export type Proyek = Skema['Proyek'] & {
  kode_proyek: string
  judul: string
  teknologi: string[]
  sisa_kuota: number
}

export type Kelompok = Skema['Kelompok']

export type StatusPenugasan = 'draf' | 'diumumkan' | 'dibatalkan'

export type Penugasan = {
  id: number
  kode_kelompok: string
  kode_proyek: string
  status: StatusPenugasan
  ditetapkan_oleh: number
  waktu: string
  alasan?: string | null
}

export type PenugasanDetail = Penugasan & {
  nama_kelompok: string
  pembimbing: string
  judul_proyek: string
  kode_mitra: string
  nama_mitra: string
}

export type HasilPenugasan = { penugasan: Penugasan; sisa_kuota: number }

export type Riwayat = {
  id: number
  penugasan_id: number
  aksi: 'tugaskan' | 'pindah' | 'batal' | 'umumkan'
  dari_proyek: string | null
  ke_proyek: string | null
  oleh: number
  waktu: string
  alasan: string | null
  kode_kelompok: string
  nama_oleh: string
}

// Mitra hanya menerima nama dan angkatan anggota; koordinator juga menerima NRP.
export type KelompokProyek = {
  kode_kelompok: string
  nama: string
  status: StatusPenugasan
  anggota: { nama: string; angkatan: number | null; nrp?: string }[]
}
