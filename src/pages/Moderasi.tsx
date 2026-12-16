import { useState } from 'react'
import type { ApiError } from '../api/client'
import { aksiProyek, getModerasi } from '../api/proyek'
import type { Proyek, StatusProyek } from '../api/types'
import AlasanForm from '../components/AlasanForm'
import ErrorBox from '../components/ErrorBox'
import StatusBadge from '../components/StatusBadge'
import { useAksi, useApi } from '../hooks/useApi'

const TAB: { status: StatusProyek; label: string }[] = [
  { status: 'diajukan', label: 'Antrean' },
  { status: 'ditolak', label: 'Perlu revisi' },
  { status: 'terbit', label: 'Terbit' },
  { status: 'penuh', label: 'Penuh' },
  { status: 'draf', label: 'Draf' },
  { status: 'ditutup', label: 'Ditutup' },
]

export default function Moderasi() {
  const [status, setStatus] = useState<StatusProyek>('diajukan')
  const res = useApi((s) => getModerasi(status, s), [status])
  // Pesan 409 ditaruh di halaman agar tetap terlihat walau kartunya hilang dari daftar setelah dimuat ulang.
  const [konflik, setKonflik] = useState<ApiError | null>(null)

  return (
    <>
      <h1>Moderasi proyek</h1>
      <div className="tabs" role="tablist" aria-label="Status proyek">
        {TAB.map((t) => (
          <button
            key={t.status}
            type="button"
            role="tab"
            aria-selected={status === t.status}
            className={`tab ${status === t.status ? 'tab-on' : ''}`}
            onClick={() => {
              setStatus(t.status)
              setKonflik(null)
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {konflik && <ErrorBox error={konflik} catatan="Daftar sudah dimuat ulang. Periksa status terbaru proyek." />}
      {res.status === 'loading' && <p className="muted">Memuat…</p>}
      {res.status === 'error' && <ErrorBox error={res.error} onRetry={res.reload} />}
      {res.status === 'ok' && res.data.length === 0 && (
        <div className="card kosong">
          <strong>Tidak ada proyek berstatus ini</strong>
          {status === 'diajukan' && <p className="muted">Proyek yang diajukan mitra akan muncul di sini.</p>}
        </div>
      )}
      {res.status === 'ok' && (
        <div className="daftar">
          {res.data.map((p) => (
            <KartuModerasi
              key={p.kode_proyek}
              p={p}
              onBerubah={() => {
                setKonflik(null)
                res.reload()
              }}
              onKonflik={(e) => {
                setKonflik(e)
                res.reload()
              }}
            />
          ))}
        </div>
      )}
    </>
  )
}

function KartuModerasi({ p, onBerubah, onKonflik }: { p: Proyek; onBerubah: () => void; onKonflik: (e: ApiError) => void }) {
  const { sibuk, galat, jalankan } = useAksi()
  const [tolak, setTolak] = useState(false)
  const selesai = (r: unknown) => r !== undefined && onBerubah()

  return (
    <article className="card">
      <div className="baris-kepala">
        <div>
          <h3>{p.judul}</h3>
          <p className="muted">
            {p.nama_mitra ?? p.kode_mitra} · {p.kode_proyek} · kuota {p.kuota_kelompok}
          </p>
        </div>
        <StatusBadge status={p.status} />
      </div>
      <p className="prose clamp-4">{p.deskripsi}</p>
      <ul className="tags" aria-label="Teknologi">
        {p.teknologi.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {p.alasan_penolakan && (
        <p className="muted">
          <strong>Alasan revisi:</strong> {p.alasan_penolakan}
        </p>
      )}

      {p.status === 'diajukan' && !tolak && (
        <div className="aksi">
          <button
            type="button"
            className="btn btn-primary"
            disabled={sibuk}
            onClick={async () => selesai(await jalankan(() => aksiProyek(p.kode_proyek, 'terbitkan'), (e) => e.status === 409 && onKonflik(e)))}
          >
            Terbitkan
          </button>
          <button type="button" className="btn" onClick={() => setTolak(true)}>
            Kembalikan untuk revisi
          </button>
        </div>
      )}
      {tolak && (
        <AlasanForm
          label="Catatan revisi untuk mitra"
          tombol="Kembalikan"
          sibuk={sibuk}
          onBatal={() => setTolak(false)}
          onKirim={async (alasan) => selesai(await jalankan(() => aksiProyek(p.kode_proyek, 'tolak', alasan), (e) => e.status === 409 && onKonflik(e)))}
        />
      )}
      {galat && galat.status !== 409 && <ErrorBox error={galat} />}
    </article>
  )
}
