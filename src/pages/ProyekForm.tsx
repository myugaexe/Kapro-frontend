import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { buatProyek, getProyekDetail, ubahProyek } from '../api/proyek'
import ErrorBox from '../components/ErrorBox'

// Aturan sama dengan backend (proyek/dto.go): judul 5–200, deskripsi 20–5000, teknologi 1–10 butir. Kuota tetap 1 kelompok per proyek, jadi tidak diisi (server memakai bawaan 1).
const pecah = (s: string) => Array.from(new Set(s.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)))

const skema = z.object({
  judul: z.string().trim().min(5, 'Minimal 5 karakter').max(200, 'Maksimal 200 karakter'),
  deskripsi: z.string().trim().min(20, 'Minimal 20 karakter').max(5000, 'Maksimal 5000 karakter'),
  teknologi: z
    .string()
    .refine((s) => pecah(s).length >= 1 && pecah(s).length <= 10, 'Isi 1–10 teknologi, pisahkan dengan koma')
    .refine((s) => pecah(s).every((t) => t.length <= 40), 'Tiap teknologi maksimal 40 karakter'),
})
type Isian = z.infer<typeof skema>

export default function ProyekForm() {
  const { kode } = useParams()
  const ubah = !!kode
  const nav = useNavigate()
  const [galat, setGalat] = useState<ApiError | null>(null)
  const [memuat, setMemuat] = useState(ubah)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Isian>({
    resolver: zodResolver(skema),
    defaultValues: { judul: '', deskripsi: '', teknologi: '' },
  })

  useEffect(() => {
    if (!kode) return
    const ctrl = new AbortController()
    getProyekDetail(kode, ctrl.signal).then(
      ({ data }) => {
        reset({
          judul: data.judul,
          deskripsi: data.deskripsi ?? '',
          teknologi: data.teknologi.join(', '),
        })
        setMemuat(false)
      },
      (e) => {
        if (!ctrl.signal.aborted) {
          setGalat(e as ApiError)
          setMemuat(false)
        }
      },
    )
    return () => ctrl.abort()
  }, [kode, reset])

  const onSubmit = async (v: Isian) => {
    setGalat(null)
    const body = { ...v, teknologi: pecah(v.teknologi) }
    try {
      if (kode) await ubahProyek(kode, body)
      else await buatProyek(body)
      nav('/proyek-saya')
    } catch (e) {
      if (!(e instanceof ApiError)) return
      Object.entries(e.fields).forEach(([k, msg]) => setError(k as keyof Isian, { message: msg }))
      setGalat(e)
    }
  }

  const kolom = (nama: keyof Isian) => ({ 'aria-invalid': !!errors[nama], ...register(nama) })

  return (
    <>
      <p>
        <Link to="/proyek-saya">← Kembali ke proyek saya</Link>
      </p>
      <form className="card form-lebar" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h1>{ubah ? `Ubah proyek ${kode}` : 'Buat proyek'}</h1>
        <p className="muted">
          {ubah
            ? 'Perubahan hanya bisa dilakukan selama proyek berstatus draf atau perlu revisi.'
            : 'Proyek disimpan sebagai draf. Ajukan ke koordinator dari halaman Proyek saya.'}
        </p>
        {memuat ? (
          <p className="muted">Memuat…</p>
        ) : (
          <>
            <label htmlFor="judul">Judul</label>
            <input id="judul" maxLength={200} {...kolom('judul')} />
            {errors.judul && <p className="field-error">{errors.judul.message}</p>}

            <label htmlFor="deskripsi">Deskripsi</label>
            <textarea id="deskripsi" rows={8} maxLength={5000} {...kolom('deskripsi')} />
            {errors.deskripsi && <p className="field-error">{errors.deskripsi.message}</p>}

            <label htmlFor="teknologi">Teknologi (pisahkan dengan koma)</label>
            <input id="teknologi" placeholder="go, postgresql, react" {...kolom('teknologi')} />
            {errors.teknologi && <p className="field-error">{errors.teknologi.message}</p>}

            <p className="muted">Setiap proyek dipegang satu kelompok.</p>

            {galat && <ErrorBox error={galat} />}
            <div className="aksi">
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan…' : ubah ? 'Simpan perubahan' : 'Simpan sebagai draf'}
              </button>
            </div>
          </>
        )}
      </form>
    </>
  )
}
