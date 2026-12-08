import { Link, useParams } from 'react-router-dom'
import { getProyekDetail } from '../api/proyek'
import { useApi } from '../hooks/useApi'
import ErrorBox from '../components/ErrorBox'

export default function ProyekDetail() {
  const { kode = '' } = useParams()
  const res = useApi((s) => getProyekDetail(kode, s), [kode])

  return (
    <>
      <p>
        <Link to="/katalog">← Kembali ke katalog</Link>
      </p>
      {res.status === 'loading' && <div className="card skeleton"><div className="sk sk-title" /><div className="sk sk-line" /></div>}
      {res.status === 'error' && <ErrorBox error={res.error} onRetry={res.reload} />}
      {res.status === 'ok' && (
        <article className="card detail">
          <h1>{res.data.judul}</h1>
          <p className="muted">
            {res.data.nama_mitra ?? res.data.kode_mitra} · {res.data.kode_proyek}
          </p>
          <ul className="tags" aria-label="Teknologi">
            {res.data.teknologi.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <dl className="meta">
            <div>
              <dt>Sisa kuota</dt>
              <dd>
                {res.data.sisa_kuota} dari {res.data.kuota_kelompok ?? '-'} kelompok
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{res.data.status === 'ditolak' ? 'Perlu revisi' : res.data.status}</dd>
            </div>
          </dl>
          <h2>Deskripsi</h2>
          <p className="prose">{res.data.deskripsi}</p>
        </article>
      )}
    </>
  )
}
