import { getPenugasan } from '../api/penugasan'
import ErrorBox from '../components/ErrorBox'
import { useApi } from '../hooks/useApi'

// Server hanya mengirim kelompok bimbingan dosen yang login dan sudah diumumkan.
export default function Bimbingan() {
  const res = useApi((s) => getPenugasan(undefined, s), [])
  return (
    <>
      <h1>Penugasan kelompok bimbingan</h1>
      {res.status === 'loading' && <p className="muted">Memuat…</p>}
      {res.status === 'error' && <ErrorBox error={res.error} onRetry={res.reload} />}
      {res.status === 'ok' && res.data.length === 0 && (
        <div className="card kosong">
          <strong>Belum ada penugasan yang diumumkan</strong>
          <p className="muted">Kelompok bimbingan Anda tampil di sini setelah koordinator mengumumkan penugasan.</p>
        </div>
      )}
      {res.status === 'ok' && res.data.length > 0 && (
        <section className="card">
          <table className="tabel">
            <thead>
              <tr>
                <th scope="col">Kelompok</th>
                <th scope="col">Proyek</th>
                <th scope="col">Mitra</th>
              </tr>
            </thead>
            <tbody>
              {res.data.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.kode_kelompok}</strong>
                    <br />
                    <span className="muted">{p.nama_kelompok}</span>
                  </td>
                  <td>
                    {p.judul_proyek}
                    <br />
                    <span className="muted">{p.kode_proyek}</span>
                  </td>
                  <td>{p.nama_mitra}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  )
}
