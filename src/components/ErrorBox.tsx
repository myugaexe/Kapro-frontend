import type { ApiError } from '../api/client'

// Menjelaskan apa yang salah dan tindakan yang bisa dilakukan pengguna.
export default function ErrorBox({ error, onRetry }: { error: ApiError; onRetry?: () => void }) {
  const judul =
    error.code === 'JARINGAN' ? 'Server tidak terjangkau'
    : error.status === 403 ? 'Anda tidak berhak mengakses ini'
    : error.status === 404 ? 'Data tidak ditemukan'
    : error.status >= 500 ? 'Server sedang bermasalah'
    : 'Permintaan tidak dapat diproses'
  return (
    <div className="notice notice-danger" role="alert">
      <strong>{judul}</strong>
      <p>{error.message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  )
}
