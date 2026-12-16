import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getKelompokBelumDitugaskan, getProyekBersisa } from '../api/koordinator'
import { batal, getPenugasan, getRiwayatPenugasan, massal, pindah, tugaskan, umumkan } from '../api/penugasan'
import type { PenugasanDetail, Proyek, StatusPenugasan } from '../api/types'
import AlasanForm from '../components/AlasanForm'
import ErrorBox from '../components/ErrorBox'
import StatusBadge from '../components/StatusBadge'
import { useAksi, useApi } from '../hooks/useApi'
import { TabelBaris } from './Impor'

const waktu = (s: string) => new Date(s).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })

export default function Penugasan() {
  const [filter, setFilter] = useState<StatusPenugasan | ''>('')

  const daftar = useApi((s) => getPenugasan(filter || undefined, s), [filter])
  const kelompok = useApi((s) => getKelompokBelumDitugaskan(s), [])
  const proyek = useApi((s) => getProyekBersisa(s), [])
  // Menyegarkan ketiga daftar di tempat (tanpa 'Memuat…'), sehingga pilihan dan pesan galat tetap terlihat.
  const muatUlang = () => {
    daftar.reload()
    kelompok.reload()
    proyek.reload()
  }
  const pilihanProyek = proyek.status === 'ok' ? proyek.data : []

  return (
    <>
      <h1>Penugasan kelompok</h1>
      <div className="grid-2">
        <FormTugaskan
          kelompok={kelompok.status === 'ok' ? kelompok.data : []}
          proyek={pilihanProyek}
          onBerubah={muatUlang}
        />
        <div className="kolom">
          <PanelUmumkan
            draf={daftar.status === 'ok' && !filter ? daftar.data.filter((p) => p.status === 'draf').length : undefined}
            onBerubah={muatUlang}
          />
          <FormMassal onBerubah={muatUlang} />
        </div>
      </div>

      <section className="card">
        <div className="baris-kepala">
          <h2>Daftar penugasan</h2>
          <label className="label-inline">
            Status
            <select value={filter} onChange={(e) => setFilter(e.target.value as StatusPenugasan | '')}>
              <option value="">Semua</option>
              <option value="draf">Draf</option>
              <option value="diumumkan">Diumumkan</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </label>
        </div>
        {daftar.status === 'loading' && <p className="muted">Memuat…</p>}
        {daftar.status === 'error' && <ErrorBox error={daftar.error} onRetry={daftar.reload} />}
        {daftar.status === 'ok' && daftar.data.length === 0 && <p className="muted">Belum ada penugasan.</p>}
        {daftar.status === 'ok' && daftar.data.length > 0 && (
          <table className="tabel">
            <thead>
              <tr>
                <th scope="col">Kelompok</th>
                <th scope="col">Proyek</th>
                <th scope="col">Status</th>
                <th scope="col">Waktu</th>
                <th scope="col">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.data.map((p) => (
                <BarisPenugasan key={p.id} p={p} proyek={pilihanProyek} onBerubah={muatUlang} />
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}

function FormTugaskan({ kelompok, proyek, onBerubah }: { kelompok: { kode_kelompok?: string; nama?: string }[]; proyek: Proyek[]; onBerubah: () => void }) {
  const [klp, setKlp] = useState('')
  const [prj, setPrj] = useState('')
  const [ok, setOk] = useState('')
  const { sibuk, galat, jalankan } = useAksi()

  const kirim = async (e: FormEvent) => {
    e.preventDefault()
    setOk('')
    // 409 (kuota habis, kelompok sudah ditugaskan, dll.): muat ulang daftar; kelompok tetap terpilih, proyek dikosongkan.
    const r = await jalankan(
      () => tugaskan(klp, prj),
      (e) => {
        if (e.status === 409) {
          setPrj('')
          onBerubah()
        }
      },
    )
    if (r) {
      setOk(`${klp} ditugaskan ke ${prj} (draf). Sisa kuota proyek: ${r.data.sisa_kuota}.`)
      setKlp('')
      setPrj('')
      onBerubah()
    }
  }

  return (
    <form className="card" onSubmit={kirim}>
      <h2>Tugaskan kelompok</h2>
      <label htmlFor="t-klp">Kelompok belum ditugaskan ({kelompok.length})</label>
      <select id="t-klp" value={klp} onChange={(e) => setKlp(e.target.value)}>
        <option value="">Pilih kelompok…</option>
        {kelompok.map((k) => (
          <option key={k.kode_kelompok} value={k.kode_kelompok}>
            {k.kode_kelompok} · {k.nama}
          </option>
        ))}
      </select>
      <label htmlFor="t-prj">Proyek bersisa kuota ({proyek.length})</label>
      <select id="t-prj" value={prj} onChange={(e) => setPrj(e.target.value)}>
        <option value="">Pilih proyek…</option>
        {proyek.map((p) => (
          <option key={p.kode_proyek} value={p.kode_proyek}>
            {p.kode_proyek} · {p.judul} (sisa {p.sisa_kuota})
          </option>
        ))}
      </select>
      <div className="aksi">
        <button type="submit" className="btn btn-primary" disabled={!klp || !prj || sibuk}>
          {sibuk ? 'Memproses…' : 'Tugaskan (draf)'}
        </button>
      </div>
      {ok && <div className="notice notice-ok" role="status">{ok}</div>}
      {galat && <ErrorBox error={galat} />}
    </form>
  )
}

function PanelUmumkan({ draf, onBerubah }: { draf?: number; onBerubah: () => void }) {
  const [konfirm, setKonfirm] = useState(false)
  const [hasil, setHasil] = useState('')
  const { sibuk, galat, jalankan } = useAksi()
  const kirim = async () => {
    const r = await jalankan(() => umumkan())
    setKonfirm(false)
    if (r) {
      setHasil(`${r.data.jumlah} penugasan diumumkan.`)
      onBerubah()
    }
  }
  return (
    <section className="card">
      <h2>Umumkan penugasan</h2>
      <p className="muted">
        Semua penugasan draf diumumkan sekaligus. Setelah itu mahasiswa, dosen, dan mitra dapat melihatnya.
        {draf !== undefined && ` Saat ini ada ${draf} penugasan draf.`}
      </p>
      {!konfirm ? (
        <div className="aksi">
          <button type="button" className="btn btn-primary" onClick={() => setKonfirm(true)} disabled={draf === 0}>
            Umumkan semua
          </button>
        </div>
      ) : (
        <div className="notice">
          <strong>Umumkan {draf ?? 'semua'} penugasan draf?</strong>
          <div className="aksi">
            <button type="button" className="btn btn-primary" disabled={sibuk} onClick={kirim}>
              Ya, umumkan
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setKonfirm(false)}>
              Batal
            </button>
          </div>
        </div>
      )}
      {hasil && <div className="notice notice-ok" role="status">{hasil}</div>}
      {galat && <ErrorBox error={galat} />}
    </section>
  )
}

function FormMassal({ onBerubah }: { onBerubah: () => void }) {
  const [berkas, setBerkas] = useState<File | null>(null)
  const [hasil, setHasil] = useState('')
  const { sibuk, galat, jalankan } = useAksi()
  const kirim = async (e: FormEvent) => {
    e.preventDefault()
    if (!berkas) return
    setHasil('')
    const r = await jalankan(() => massal(berkas))
    if (r) {
      setHasil(`${r.data.jumlah} penugasan tersimpan sebagai draf.`)
      onBerubah()
    }
  }
  return (
    <form className="card" onSubmit={kirim}>
      <h2>Penugasan massal (CSV)</h2>
      <p className="muted">
        Header <code>kode_kelompok,kode_proyek</code>. Semua baris berhasil atau tidak satu pun tersimpan.
      </p>
      <label htmlFor="massal">Berkas CSV</label>
      <input id="massal" type="file" accept=".csv,text/csv" onChange={(e) => setBerkas(e.target.files?.[0] ?? null)} />
      <div className="aksi">
        <button type="submit" className="btn btn-primary" disabled={!berkas || sibuk}>
          {sibuk ? 'Mengunggah…' : 'Unggah'}
        </button>
      </div>
      {hasil && <div className="notice notice-ok" role="status">{hasil}</div>}
      {galat && (
        <>
          <ErrorBox error={galat} />
          {galat.rows.length > 0 && <TabelBaris rows={galat.rows} />}
        </>
      )}
    </form>
  )
}

type Mode = '' | 'pindah' | 'batal' | 'riwayat'

function BarisPenugasan({ p, proyek, onBerubah }: { p: PenugasanDetail; proyek: Proyek[]; onBerubah: () => void }) {
  const [mode, setMode] = useState<Mode>('')
  const [tujuan, setTujuan] = useState('')
  const { sibuk, galat, jalankan } = useAksi()
  const aktif = p.status !== 'dibatalkan'
  const tutup = () => setMode('')
  const selesai = (r: unknown) => {
    if (r !== undefined) {
      tutup()
      onBerubah()
    }
  }

  return (
    <>
      <tr>
        <td>
          <strong>{p.kode_kelompok}</strong>
          <br />
          <span className="muted">{p.nama_kelompok}</span>
        </td>
        <td>
          <Link to={`/proyek/${encodeURIComponent(p.kode_proyek)}/kelompok`}>{p.kode_proyek}</Link>
          <br />
          <span className="muted">{p.judul_proyek}</span>
        </td>
        <td>
          <StatusBadge status={p.status} />
        </td>
        <td className="muted">{waktu(p.waktu)}</td>
        <td>
          <div className="aksi aksi-rapat">
            {aktif && (
              <>
                <button type="button" className="btn btn-kecil" onClick={() => setMode('pindah')}>
                  Pindah
                </button>
                <button type="button" className="btn btn-kecil" onClick={() => setMode('batal')}>
                  Batalkan
                </button>
              </>
            )}
            <button type="button" className="btn btn-kecil btn-quiet" onClick={() => setMode(mode === 'riwayat' ? '' : 'riwayat')}>
              Riwayat
            </button>
          </div>
        </td>
      </tr>
      {mode && (
        <tr className="baris-sub">
          <td colSpan={5}>
            {mode === 'pindah' && (
              <AlasanForm
                label="Alasan pemindahan"
                tombol="Pindahkan"
                sibuk={sibuk}
                onBatal={tutup}
                onKirim={async (alasan) => tujuan && selesai(await jalankan(() => pindah(p.id, tujuan, alasan), (e) => e.status === 409 && onBerubah()))}
              >
                <label>
                  Proyek tujuan
                  <select value={tujuan} onChange={(e) => setTujuan(e.target.value)}>
                    <option value="">Pilih proyek…</option>
                    {proyek
                      .filter((x) => x.kode_proyek !== p.kode_proyek)
                      .map((x) => (
                        <option key={x.kode_proyek} value={x.kode_proyek}>
                          {x.kode_proyek} · {x.judul} (sisa {x.sisa_kuota})
                        </option>
                      ))}
                  </select>
                </label>
              </AlasanForm>
            )}
            {mode === 'batal' && (
              <AlasanForm
                label="Alasan pembatalan"
                tombol="Batalkan penugasan"
                sibuk={sibuk}
                onBatal={tutup}
                onKirim={async (alasan) => selesai(await jalankan(() => batal(p.id, alasan), (e) => e.status === 409 && onBerubah()))}
              />
            )}
            {mode === 'riwayat' && <RiwayatSatu id={p.id} />}
            {galat && <ErrorBox error={galat} />}
          </td>
        </tr>
      )}
    </>
  )
}

function RiwayatSatu({ id }: { id: number }) {
  const res = useApi((s) => getRiwayatPenugasan(id, s), [id])
  if (res.status === 'loading') return <p className="muted">Memuat riwayat…</p>
  if (res.status === 'error') return <ErrorBox error={res.error} onRetry={res.reload} />
  return (
    <ol className="linimasa">
      {res.data.map((r) => (
        <li key={r.id}>
          <strong>{r.aksi}</strong> {r.dari_proyek && `dari ${r.dari_proyek} `}
          {r.ke_proyek && `ke ${r.ke_proyek} `}
          <span className="muted">
            · {r.nama_oleh} · {waktu(r.waktu)}
          </span>
          {r.alasan && <p className="muted">“{r.alasan}”</p>}
        </li>
      ))}
    </ol>
  )
}
