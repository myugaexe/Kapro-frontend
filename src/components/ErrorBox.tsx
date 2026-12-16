import type { ApiError } from '../api/client'

// Judul yang menjelaskan arti tiap kode galat khas modul ini.
const JUDUL_KODE: Record<string, string> = {
  KUOTA_HABIS: 'Kuota proyek sudah habis',
  KELOMPOK_SUDAH_DITUGASKAN: 'Kelompok sudah punya penugasan aktif',
  PROYEK_BELUM_TERBIT: 'Proyek belum terbit',
  PENUGASAN_TIDAK_AKTIF: 'Penugasan sudah diubah pengguna lain',
  STATUS_TIDAK_SESUAI: 'Status proyek sudah berubah',
  PROYEK_TIDAK_DAPAT_DIUBAH: 'Proyek tidak dapat diubah',
  KUOTA_DI_BAWAH_PENUGASAN: 'Kuota di bawah jumlah penugasan aktif',
  PROYEK_MASIH_DITUGASKAN: 'Proyek masih memiliki penugasan aktif',
  TERLALU_BANYAK_PERMINTAAN: 'Terlalu banyak permintaan',
}

// Menjelaskan apa yang salah (message dari server) beserta rincian per kolom (fields).
export default function ErrorBox({
  error,
  onRetry,
  catatan,
}: {
  error: ApiError
  onRetry?: () => void
  catatan?: string
}) {
  const judul =
    JUDUL_KODE[error.code] ??
    (error.code === 'JARINGAN' ? 'Server tidak terjangkau'
    : error.status === 403 ? 'Anda tidak berhak mengakses ini'
    : error.status === 404 ? 'Data tidak ditemukan'
    : error.status >= 500 ? 'Server sedang bermasalah'
    : 'Permintaan tidak dapat diproses')
  const rincian = Object.entries(error.fields)
  return (
    <div className="notice notice-danger" role="alert">
      <strong>{judul}</strong>
      <p>{error.message}</p>
      {rincian.length > 0 && (
        <ul>
          {rincian.map(([kolom, pesan]) => (
            <li key={kolom}>
              <strong>{kolom}</strong>: {pesan}
            </li>
          ))}
        </ul>
      )}
      {catatan && <p className="muted">{catatan}</p>}
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  )
}
