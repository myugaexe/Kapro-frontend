import { Link, useParams } from 'react-router-dom'
import { getKelompokProyek } from '../api/penugasan'
import ErrorBox from '../components/ErrorBox'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../auth/AuthContext'
import { useApi } from '../hooks/useApi'

// Mitra hanya melihat kelompok yang sudah diumumkan, tanpa NRP/email anggota (AC-9).
export default function KelompokProyek() {
  const { kode = '' } = useParams()
  const { user } = useAuth()
  const res = useApi((s) => getKelompokProyek(kode, s), [kode])
  const kembali = user?.peran === 'mitra' ? '/proyek-saya' : '/penugasan'

  return (
    <>
      <p>
        <Link to={kembali}>← Kembali</Link>
      </p>
      <h1>Kelompok pada proyek {kode}</h1>
      {res.status === 'loading' && <p className="muted">Memuat…</p>}
      {res.status === 'error' && <ErrorBox error={res.error} onRetry={res.reload} />}
      {res.status === 'ok' && res.data.length === 0 && (
        <div className="card kosong">
          <strong>Belum ada kelompok</strong>
          <p className="muted">Kelompok akan tampil setelah koordinator mengumumkan penugasan.</p>
        </div>
      )}
      {res.status === 'ok' &&
        res.data.map((k) => (
          <section key={k.kode_kelompok} className="card">
            <div className="baris-kepala">
              <h2>
                {k.nama} <span className="muted">({k.kode_kelompok})</span>
              </h2>
              <StatusBadge status={k.status} />
            </div>
            <table className="tabel">
              <thead>
                <tr>
                  <th scope="col">Nama anggota</th>
                  {user?.peran === 'koordinator' && <th scope="col">NRP</th>}
                  <th scope="col">Angkatan</th>
                </tr>
              </thead>
              <tbody>
                {k.anggota.map((a) => (
                  <tr key={a.nrp ?? a.nama}>
                    <td>{a.nama}</td>
                    {user?.peran === 'koordinator' && <td>{a.nrp}</td>}
                    <td>{a.angkatan ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
    </>
  )
}
