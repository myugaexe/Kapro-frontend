import { useState, type FormEvent } from 'react'

// Alasan wajib 10–500 karakter (aturan backend untuk tolak, pindah, dan batal).
export default function AlasanForm({
  label,
  tombol,
  sibuk,
  onKirim,
  onBatal,
  children,
}: {
  label: string
  tombol: string
  sibuk: boolean
  onKirim: (alasan: string) => void
  onBatal: () => void
  children?: React.ReactNode
}) {
  const [alasan, setAlasan] = useState('')
  const n = alasan.trim().length
  const sah = n >= 10 && n <= 500
  const kirim = (e: FormEvent) => {
    e.preventDefault()
    if (sah) onKirim(alasan.trim())
  }
  return (
    <form className="inline-form" onSubmit={kirim}>
      {children}
      <label>
        {label}
        <textarea value={alasan} onChange={(e) => setAlasan(e.target.value)} rows={3} maxLength={500} />
      </label>
      <p className={`muted ${n > 0 && !sah ? 'field-error' : ''}`}>{n}/500 karakter, minimal 10</p>
      <div className="aksi">
        <button type="submit" className="btn btn-primary" disabled={!sah || sibuk}>
          {sibuk ? 'Memproses…' : tombol}
        </button>
        <button type="button" className="btn btn-quiet" onClick={onBatal}>
          Batal
        </button>
      </div>
    </form>
  )
}
