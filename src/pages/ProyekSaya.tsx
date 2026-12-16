import { useState } from 'react'
import { Link } from 'react-router-dom'
import { aksiProyek, getProyekSaya } from '../api/proyek'
import type { Proyek } from '../api/types'
import ErrorBox from '../components/ErrorBox'
import StatusBadge from '../components/StatusBadge'
import { useAksi, useApi } from '../hooks/useApi'

export default function ProyekSaya() {
  const res = useApi((s) => getProyekSaya(s), [])
  return (
    <>
      <div className="judul-aksi">
        <h1>Proyek saya</h1>
        <Link className="btn btn-primary" to="/proyek-saya/baru">
          Buat proyek
        </Link>
      </div>
      {res.status === 'loading' && <p className="muted">Memuat…</p>}
      {res.status === 'error' && <ErrorBox error={res.error} onRetry={res.reload} />}
      {res.status === 'ok' && res.data.length === 0 && (
        <div className="card kosong">
          <strong>Belum ada proyek</strong>
          <p className="muted">Buat proyek sebagai draf, lalu ajukan ke koordinator untuk diterbitkan.</p>
        </div>
      )}
      {res.status === 'ok' && res.data.length > 0 && (
        <div className="daftar">
          {res.data.map((p) => (
            <BarisProyek key={p.kode_proyek} p={p} onBerubah={res.reload} />
          ))}
        </div>
      )}
    </>
  )
}

function BarisProyek({ p, onBerubah }: { p: Proyek; onBerubah: () => void }) {
  const { sibuk, galat, jalankan } = useAksi()
  const [konfirmTutup, setKonfirmTutup] = useState(false)
  const bisaUbah = p.status === 'draf' || p.status === 'ditolak'
  const bisaTutup = p.status !== 'ditutup'
  const ditugaskan = p.status === 'terbit' || p.status === 'penuh'

  const aksi = async (a: 'ajukan' | 'tutup') => {
    // 409 (mis. status sudah berubah): data dimuat ulang agar tombol sesuai status terbaru.
    const r = await jalankan(() => aksiProyek(p.kode_proyek, a), (e) => e.status === 409 && onBerubah())
    if (r !== undefined) onBerubah()
  }

  return (
    <article className="card">
      <div className="baris-kepala">
        <div>
          <h3>{p.judul}</h3>
          <p className="muted">
            {p.kode_proyek} · kuota {p.terpakai ?? 0}/{p.kuota_kelompok} terpakai
          </p>
        </div>
        <StatusBadge status={p.status} />
      </div>

      {p.status === 'ditolak' && p.alasan_penolakan && (
        <div className="notice">
          <strong>Catatan revisi dari koordinator</strong>
          <p>{p.alasan_penolakan}</p>
        </div>
      )}
      {p.status === 'diajukan' && <p className="muted">Menunggu moderasi koordinator.</p>}

      <div className="aksi">
        {bisaUbah && (
          <>
            <Link className="btn" to={`/proyek-saya/${encodeURIComponent(p.kode_proyek)}/ubah`}>
              Ubah
            </Link>
            <button type="button" className="btn btn-primary" disabled={sibuk} onClick={() => aksi('ajukan')}>
              {p.status === 'ditolak' ? 'Ajukan ulang' : 'Ajukan'}
            </button>
          </>
        )}
        {ditugaskan && (
          <Link className="btn" to={`/proyek-saya/${encodeURIComponent(p.kode_proyek)}/kelompok`}>
            Kelompok
          </Link>
        )}
        {bisaTutup && !konfirmTutup && (
          <button type="button" className="btn btn-quiet" onClick={() => setKonfirmTutup(true)}>
            Tutup proyek
          </button>
        )}
      </div>

      {konfirmTutup && (
        <div className="notice">
          <strong>Tutup proyek ini?</strong>
          <p>Proyek yang ditutup hilang dari katalog dan tidak dapat diubah atau ditugaskan lagi.</p>
          <div className="aksi">
            <button type="button" className="btn btn-danger" disabled={sibuk} onClick={() => aksi('tutup')}>
              Ya, tutup
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setKonfirmTutup(false)}>
              Batal
            </button>
          </div>
        </div>
      )}
      {galat && <ErrorBox error={galat} />}
    </article>
  )
}
