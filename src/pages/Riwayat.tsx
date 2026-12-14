import { useState } from 'react'
import { getSemuaRiwayat } from '../api/penugasan'
import ErrorBox from '../components/ErrorBox'
import { useApi } from '../hooks/useApi'

const LIMIT = 50

export default function Riwayat() {
  // Paginasi keyset: simpan tumpukan kursor agar bisa kembali ke halaman sebelumnya.
  const [kursor, setKursor] = useState<(string | undefined)[]>([undefined])
  const halaman = kursor.length - 1
  const res = useApi((s) => getSemuaRiwayat(LIMIT, kursor[halaman], s), [kursor[halaman]])
  const next = res.status === 'ok' ? res.meta?.pagination?.next_cursor ?? null : null

  return (
    <>
      <h1>Riwayat penugasan</h1>
      <p className="muted ringkas">Semua aksi tugaskan, pindah, batal, dan umumkan, terbaru di atas. Riwayat tidak dapat diubah.</p>
      <section className="card">
        {res.status === 'loading' && <p className="muted">Memuat…</p>}
        {res.status === 'error' && <ErrorBox error={res.error} onRetry={res.reload} />}
        {res.status === 'ok' && res.data.length === 0 && <p className="muted">Belum ada riwayat.</p>}
        {res.status === 'ok' && res.data.length > 0 && (
          <table className="tabel">
            <thead>
              <tr>
                <th scope="col">Waktu</th>
                <th scope="col">Aksi</th>
                <th scope="col">Kelompok</th>
                <th scope="col">Dari → ke</th>
                <th scope="col">Oleh</th>
                <th scope="col">Alasan</th>
              </tr>
            </thead>
            <tbody>
              {res.data.map((r) => (
                <tr key={r.id}>
                  <td className="muted">{new Date(r.waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                  <td>
                    <span className={`badge badge-aksi-${r.aksi}`}>{r.aksi}</span>
                  </td>
                  <td>{r.kode_kelompok}</td>
                  <td>
                    {r.dari_proyek ?? '–'} → {r.ke_proyek ?? '–'}
                  </td>
                  <td>{r.nama_oleh}</td>
                  <td>{r.alasan ?? <span className="muted">–</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <nav className="paging" aria-label="Halaman riwayat">
          <button type="button" className="btn" disabled={halaman === 0} onClick={() => setKursor(kursor.slice(0, -1))}>
            ‹ Lebih baru
          </button>
          <span className="muted">Halaman {halaman + 1}</span>
          <button type="button" className="btn" disabled={!next} onClick={() => next && setKursor([...kursor, next])}>
            Lebih lama ›
          </button>
        </nav>
      </section>
    </>
  )
}
