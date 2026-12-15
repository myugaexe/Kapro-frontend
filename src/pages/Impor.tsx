import { useState, type FormEvent } from 'react'
import { ApiError, type RowError } from '../api/client'
import { impor, type JenisImpor, type LaporanImpor } from '../api/koordinator'
import ErrorBox from '../components/ErrorBox'

// Urutan penting: dosen dan mitra lebih dulu, proyek terakhir (merujuk kode mitra).
const JENIS: { jenis: JenisImpor; judul: string; header: string }[] = [
  { jenis: 'dosen', judul: 'Dosen', header: 'kode_dosen,nama[,email]' },
  { jenis: 'mitra', judul: 'Mitra', header: 'kode_mitra,nama,kontak_email' },
  { jenis: 'kelompok', judul: 'Kelompok', header: 'kode_kelompok,nama,pembimbing' },
  { jenis: 'anggota', judul: 'Anggota kelompok', header: 'kode_kelompok,nrp,nama[,angkatan]' },
  { jenis: 'proyek', judul: 'Proyek', header: 'kode_proyek,kode_mitra,judul,deskripsi,teknologi[,kuota_kelompok]' },
]

export default function Impor() {
  return (
    <>
      <h1>Impor CSV</h1>
      <p className="muted">
        Impor bersifat idempoten: mengunggah ulang berkas dengan kode yang sama memperbarui data lama. Baris yang salah
        dilaporkan, baris lain tetap tersimpan. Akun baru memakai kata sandi awal dari server. Proyek hasil impor langsung
        terbit; teknologi dipisah titik koma. Maks. 5 MB per berkas.
      </p>
      <div className="daftar-impor">
        {JENIS.map((j) => (
          <FormImpor key={j.jenis} {...j} />
        ))}
      </div>
    </>
  )
}

function FormImpor({ jenis, judul, header }: (typeof JENIS)[number]) {
  const [berkas, setBerkas] = useState<File | null>(null)
  const [sibuk, setSibuk] = useState(false)
  const [hasil, setHasil] = useState<LaporanImpor | null>(null)
  const [galat, setGalat] = useState<ApiError | null>(null)

  const kirim = async (e: FormEvent) => {
    e.preventDefault()
    if (!berkas) return
    setSibuk(true)
    setHasil(null)
    setGalat(null)
    try {
      setHasil((await impor(jenis, berkas)).data)
    } catch (err) {
      setGalat(err instanceof ApiError ? err : new ApiError(0, 'KESALAHAN_SERVER', 'Terjadi kesalahan tak terduga.'))
    } finally {
      setSibuk(false)
    }
  }

  const id = `berkas-${jenis}`
  return (
    <form className="card" onSubmit={kirim}>
      <h2>{judul}</h2>
      <p className="muted">
        Header: <code>{header}</code>
      </p>
      <label htmlFor={id}>Berkas CSV</label>
      <input id={id} type="file" accept=".csv,text/csv" onChange={(e) => setBerkas(e.target.files?.[0] ?? null)} />
      <button type="submit" className="btn btn-primary" disabled={!berkas || sibuk}>
        {sibuk ? 'Mengunggah…' : `Unggah ${judul.toLowerCase()}`}
      </button>

      {hasil && (
        <div className={hasil.gagal.length ? 'notice' : 'notice notice-ok'} role="status">
          <strong>
            {hasil.berhasil} dari {hasil.diproses} baris tersimpan
            {hasil.gagal.length > 0 && `, ${hasil.gagal.length} baris bermasalah`}
          </strong>
          {hasil.gagal.length > 0 && <TabelBaris rows={hasil.gagal} />}
        </div>
      )}
      {galat && (
        <>
          <ErrorBox error={galat} />
          {galat.rows.length > 0 && <TabelBaris rows={galat.rows} />}
        </>
      )}
    </form>
  )
}

export function TabelBaris({ rows }: { rows: RowError[] }) {
  return (
    <table className="tabel">
      <thead>
        <tr>
          <th scope="col">Baris</th>
          <th scope="col">Alasan</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={`${r.baris}-${r.alasan}`}>
            <td>{r.baris}</td>
            <td>{r.alasan}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
