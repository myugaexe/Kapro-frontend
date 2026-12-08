import { Link } from 'react-router-dom'
import type { Proyek } from '../api/types'

export default function ProyekCard({ p }: { p: Proyek }) {
  const penuh = p.sisa_kuota <= 0
  return (
    <article className="card proyek">
      <div className="proyek-body">
        <h3>
          <Link to={`/katalog/${encodeURIComponent(p.kode_proyek)}`}>{p.judul}</Link>
        </h3>
        <p className="muted">
          {p.nama_mitra ?? p.kode_mitra} · {p.kode_proyek}
        </p>
        {p.deskripsi && <p className="clamp">{p.deskripsi}</p>}
        <ul className="tags" aria-label="Teknologi">
          {p.teknologi.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
      <div className={`kuota ${penuh ? 'kuota-penuh' : ''}`}>
        <span className="kuota-angka">{p.sisa_kuota}</span>
        <span className="muted">{penuh ? 'kuota penuh' : 'sisa kuota'}</span>
      </div>
    </article>
  )
}

export function ProyekSkeleton() {
  return (
    <div className="card proyek skeleton" aria-hidden="true">
      <div className="proyek-body">
        <div className="sk sk-title" />
        <div className="sk sk-line" />
        <div className="sk sk-line short" />
      </div>
    </div>
  )
}
