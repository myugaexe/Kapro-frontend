import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import logoPenuh from '../assets/logo-penuh.png'

const skema = z.object({
  username: z.string().trim().min(1, 'Isi username (NRP, kode dosen, kode mitra, atau koordinator)'),
  password: z.string().min(1, 'Isi kata sandi'),
})
type Isian = z.infer<typeof skema>

export default function Login() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const [umum, setUmum] = useState('')
  // Penanda dipasang klien API saat server membalas 401; dibaca sekali lalu dihapus.
  const [berakhir] = useState(() => {
    const v = sessionStorage.getItem('kapro_sesi_berakhir') === '1'
    sessionStorage.removeItem('kapro_sesi_berakhir')
    return v
  })
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Isian>({ resolver: zodResolver(skema) })

  if (user) return <Navigate to={from} replace />

  const onSubmit = async (v: Isian) => {
    setUmum('')
    try {
      await login(v.username, v.password)
      nav(from, { replace: true })
    } catch (e) {
      if (!(e instanceof ApiError)) return setUmum('Terjadi kesalahan tak terduga.')
      // 422: detail per kolom dipetakan ke field formulir.
      const entri = Object.entries(e.fields)
      if (entri.length) entri.forEach(([k, msg]) => setError(k as keyof Isian, { message: msg }))
      else if (e.code === 'KREDENSIAL_SALAH') setUmum('Username atau kata sandi salah.')
      else if (e.status === 429) setUmum('Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.')
      else setUmum(e.message)
    }
  }

  return (
    <div className="login-wrap">
      <p className="login-judul">Katalog Proyek Mitra dan Penugasan Kelompok</p>
      <form className="card login" onSubmit={handleSubmit(onSubmit)} noValidate>
        <img className="login-logo" src={logoPenuh} alt="Capstone Project: Innovate, Collaborate, Create" />
        <h1>Masuk ke KaPro</h1>
        <p className="muted">Katalog proyek mitra dan penugasan kelompok capstone.</p>

        {berakhir && (
          <div className="notice" role="status">
            Sesi Anda berakhir. Silakan masuk kembali.
          </div>
        )}

        <label htmlFor="username">Username</label>
        <input id="username" autoComplete="username" aria-invalid={!!errors.username} {...register('username')} />
        {errors.username && <p className="field-error">{errors.username.message}</p>}

        <label htmlFor="password">Kata sandi</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register('password')}
        />
        {errors.password && <p className="field-error">{errors.password.message}</p>}

        {umum && (
          <div className="notice notice-danger" role="alert">
            {umum}
          </div>
        )}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Memproses…' : 'Masuk'}
        </button>
      </form>
    </div>
  )
}
