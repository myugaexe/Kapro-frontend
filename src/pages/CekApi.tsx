import { useState } from 'react'
import { healthz } from '../api/auth'
import { ApiError } from '../api/client'

// Halaman bantu pengembangan: memastikan frontend dapat menjangkau API.
export default function CekApi() {
  const [hasil, setHasil] = useState('')
  const cek = async () => {
    setHasil('Memeriksa…')
    try {
      const r = await healthz()
      setHasil(`Sehat: ${JSON.stringify(r.data)}`)
    } catch (e) {
      setHasil(e instanceof ApiError ? `Gagal (${e.status || 'jaringan'} ${e.code}): ${e.message}` : 'Gagal')
    }
  }
  return (
    <div className="login-wrap">
      <div className="card login">
        <h1>Cek koneksi API</h1>
        <p className="muted">
          Alamat dasar: <code>{import.meta.env.VITE_API_URL || '(proxy Vite)'}</code>
        </p>
        <button type="button" className="btn btn-primary" onClick={cek}>
          Periksa /healthz
        </button>
        {hasil && <p role="status">{hasil}</p>}
      </div>
    </div>
  )
}
