import { Link } from 'react-router-dom'
import { getKelompokSaya } from '../api/penugasan'
import ErrorBox from '../components/ErrorBox'
import { useApi } from '../hooks/useApi'

export default function KelompokSaya() {
  const res = useApi((s) => getKelompokSaya(s), [])
  // 404 berarti kelompok belum berpenugasan yang diumumkan, bukan galat.
  const belum = res.status === 'error' && res.error.status === 404

  return (
    <>
      <h1>Kelompok saya</h1>
      {res.status === 'loading' && <p className="muted">Memuat…</p>}
      {belum && (
        <div className="card kosong">
          <strong>Proyek kelompok Anda belum diumumkan</strong>
          <p className="muted">Penugasan tampil di sini setelah koordinator mengumumkannya. Sementara itu, lihat katalog proyek.</p>
          <Link className="btn" to="/katalog">
            Buka katalog
          </Link>
        </div>
      )}
      {res.status === 'error' && !belum && <ErrorBox error={res.error} onRetry={res.reload} />}
      {res.status === 'ok' && (
        <article className="card detail">
          <p className="muted">
            {res.data.nama_kelompok} · {res.data.kode_kelompok} · pembimbing {res.data.pembimbing}
          </p>
          <h2>{res.data.judul_proyek}</h2>
          <p className="muted">
            Mitra: {res.data.nama_mitra} · {res.data.kode_proyek}
          </p>
          <Link className="btn" to={`/katalog/${encodeURIComponent(res.data.kode_proyek)}`}>
            Lihat detail proyek
          </Link>
        </article>
      )}
    </>
  )
}
