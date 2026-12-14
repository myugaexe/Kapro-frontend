import { useState } from 'react'
import { ApiError } from '../api/client'
import { getKelompokBelumDitugaskan, getProyekBersisa, unduhEksporPenugasan } from '../api/koordinator'
import ErrorBox from '../components/ErrorBox'
import { useApi } from '../hooks/useApi'

export default function Rekap() {
  const kelompok = useApi((s) => getKelompokBelumDitugaskan(s), [])
  const proyek = useApi((s) => getProyekBersisa(s), [])
  const [mengunduh, setMengunduh] = useState(false)
  const [galatEkspor, setGalatEkspor] = useState<ApiError | null>(null)

  const ekspor = async () => {
    setMengunduh(true)
    setGalatEkspor(null)
    try {
      await unduhEksporPenugasan()
    } catch (e) {
      setGalatEkspor(e instanceof ApiError ? e : new ApiError(0, 'KESALAHAN_SERVER', 'Ekspor gagal.'))
    } finally {
      setMengunduh(false)
    }
  }

  return (
    <>
      <div className="judul-aksi">
        <h1>Rekap penugasan</h1>
        <button type="button" className="btn btn-primary" onClick={ekspor} disabled={mengunduh}>
          {mengunduh ? 'Menyiapkan…' : 'Ekspor CSV penugasan'}
        </button>
      </div>
      {galatEkspor && <ErrorBox error={galatEkspor} />}

      <section className="card">
        <h2>
          Kelompok belum ditugaskan
          {kelompok.status === 'ok' && <span className="muted"> ({kelompok.data.length})</span>}
        </h2>
        {kelompok.status === 'loading' && <p className="muted">Memuat…</p>}
        {kelompok.status === 'error' && <ErrorBox error={kelompok.error} onRetry={kelompok.reload} />}
        {kelompok.status === 'ok' &&
          (kelompok.data.length === 0 ? (
            <p className="muted">Semua kelompok sudah mendapat proyek.</p>
          ) : (
            <table className="tabel">
              <thead>
                <tr>
                  <th scope="col">Kode</th>
                  <th scope="col">Nama</th>
                  <th scope="col">Pembimbing</th>
                </tr>
              </thead>
              <tbody>
                {kelompok.data.map((k) => (
                  <tr key={k.kode_kelompok}>
                    <td>{k.kode_kelompok}</td>
                    <td>{k.nama}</td>
                    <td>{k.pembimbing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
      </section>

      <section className="card">
        <h2>
          Proyek bersisa kuota
          {proyek.status === 'ok' && <span className="muted"> ({proyek.data.length})</span>}
        </h2>
        {proyek.status === 'loading' && <p className="muted">Memuat…</p>}
        {proyek.status === 'error' && <ErrorBox error={proyek.error} onRetry={proyek.reload} />}
        {proyek.status === 'ok' &&
          (proyek.data.length === 0 ? (
            <p className="muted">Tidak ada proyek terbit yang masih bersisa kuota.</p>
          ) : (
            <table className="tabel">
              <thead>
                <tr>
                  <th scope="col">Kode</th>
                  <th scope="col">Judul</th>
                  <th scope="col">Mitra</th>
                  <th scope="col">Sisa kuota</th>
                </tr>
              </thead>
              <tbody>
                {proyek.data.map((p) => (
                  <tr key={p.kode_proyek}>
                    <td>{p.kode_proyek}</td>
                    <td>{p.judul}</td>
                    <td>{p.nama_mitra}</td>
                    <td>{p.sisa_kuota}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
      </section>
    </>
  )
}
