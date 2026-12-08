import { useEffect, useState, type KeyboardEvent } from 'react'
import { getProyek, type Urut } from '../api/proyek'
import { useApi, useDebounced } from '../hooks/useApi'
import ErrorBox from '../components/ErrorBox'
import ProyekCard, { ProyekSkeleton } from '../components/ProyekCard'

const LIMIT = 12
const SARAN = ['go', 'python', 'react', 'typescript', 'postgresql', 'docker']

type Tumpukan = { key: string; list: (string | undefined)[] }

export default function Katalog() {
  const [q, setQ] = useState('')
  const [teknologi, setTeknologi] = useState<string[]>([])
  const [tekBaru, setTekBaru] = useState('')
  const [kodeMitra, setKodeMitra] = useState('')
  const [urut, setUrut] = useState<Urut>('terbaru')
  const [notice, setNotice] = useState('')

  const dq = useDebounced(q.trim(), 400)
  const dMitra = useDebounced(kodeMitra.trim(), 400)
  const filterKey = JSON.stringify([dq, teknologi, dMitra, urut])

  // Tumpukan kursor: list[i] adalah kursor untuk halaman ke-i (undefined = halaman pertama).
  // Disimpan bersama filterKey agar kursor lama tidak dipakai dengan filter baru.
  const [stack, setStack] = useState<Tumpukan>({ key: filterKey, list: [undefined] })
  const list = stack.key === filterKey ? stack.list : [undefined]
  const pageIndex = list.length - 1
  const cursor = list[pageIndex]

  const res = useApi(
    (s) => getProyek({ q: dq, teknologi, kode_mitra: dMitra, urut, limit: LIMIT, cursor }, s),
    [filterKey, cursor],
  )

  // Kursor ditolak server (422): kembali ke halaman pertama dengan pesan.
  const gagal422 = res.status === 'error' && res.error.status === 422 && cursor !== undefined
  useEffect(() => {
    if (gagal422) {
      setNotice('Halaman tidak berlaku lagi, jadi daftar dimulai dari awal.')
      setStack({ key: filterKey, list: [undefined] })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gagal422])

  const tambahTek = (nilai: string) => {
    const t = nilai.trim().toLowerCase().slice(0, 40)
    if (t && !teknologi.includes(t) && teknologi.length < 10) setTeknologi([...teknologi, t])
  }
  const toggleTek = (t: string) =>
    setTeknologi(teknologi.includes(t) ? teknologi.filter((x) => x !== t) : [...teknologi, t])
  const onTekKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      tambahTek(tekBaru)
      setTekBaru('')
    }
  }
  const reset = () => {
    setQ('')
    setTeknologi([])
    setKodeMitra('')
    setUrut('terbaru')
    setNotice('')
  }

  const next = res.status === 'ok' ? res.meta?.pagination?.next_cursor ?? null : null
  const total = res.status === 'ok' ? res.meta?.pagination?.total : undefined
  const dari = pageIndex * LIMIT + 1
  const sampai = res.status === 'ok' ? dari + res.data.length - 1 : dari
  const adaFilter = !!(q || teknologi.length || kodeMitra || urut !== 'terbaru')

  const ke = (list2: (string | undefined)[]) => {
    setNotice('')
    setStack({ key: filterKey, list: list2 })
    window.scrollTo({ top: 0 })
  }

  return (
    <>
      <h1>Katalog proyek</h1>
      <div className="katalog">
        <aside className="card filter" aria-label="Filter katalog">
          <label htmlFor="q">Cari judul atau deskripsi</label>
          <input id="q" type="search" maxLength={100} value={q} onChange={(e) => setQ(e.target.value)} placeholder="kata kunci" />

          <label htmlFor="mitra">Kode mitra</label>
          <input id="mitra" value={kodeMitra} onChange={(e) => setKodeMitra(e.target.value)} placeholder="mis. MTR-012" />

          <fieldset>
            <legend>Teknologi (memiliki salah satu)</legend>
            <div className="chips">
              {Array.from(new Set([...SARAN, ...teknologi])).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip ${teknologi.includes(t) ? 'chip-on' : ''}`}
                  aria-pressed={teknologi.includes(t)}
                  onClick={() => toggleTek(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <label htmlFor="tek" className="sr-only">Tambah teknologi lain</label>
            <input
              id="tek"
              value={tekBaru}
              onChange={(e) => setTekBaru(e.target.value)}
              onKeyDown={onTekKey}
              placeholder="teknologi lain, tekan Enter"
              maxLength={40}
            />
          </fieldset>

          <label htmlFor="urut">Urutkan</label>
          <select id="urut" value={urut} onChange={(e) => setUrut(e.target.value as Urut)}>
            <option value="terbaru">Terbaru</option>
            <option value="judul">Judul A–Z</option>
            <option value="sisa_kuota">Sisa kuota terbanyak</option>
          </select>

          <button type="button" className="btn" onClick={reset} disabled={!adaFilter}>
            Reset filter
          </button>
        </aside>

        <section aria-live="polite" aria-busy={res.status === 'loading'}>
          {notice && <div className="notice">{notice}</div>}

          {res.status === 'loading' && (
            <div className="daftar">
              {Array.from({ length: 4 }, (_, i) => (
                <ProyekSkeleton key={i} />
              ))}
            </div>
          )}

          {res.status === 'error' && !gagal422 && <ErrorBox error={res.error} onRetry={res.reload} />}

          {res.status === 'ok' && res.data.length === 0 && (
            <div className="card kosong">
              <strong>{adaFilter ? 'Tidak ada proyek yang cocok' : 'Belum ada proyek terbit'}</strong>
              <p className="muted">
                {adaFilter ? 'Ubah kata kunci atau kurangi filter teknologi.' : 'Proyek akan muncul setelah koordinator menerbitkannya.'}
              </p>
              {adaFilter && (
                <button type="button" className="btn" onClick={reset}>
                  Reset filter
                </button>
              )}
            </div>
          )}

          {res.status === 'ok' && res.data.length > 0 && (
            <>
              <p className="muted ringkas">
                Menampilkan {dari}–{sampai}
                {total !== undefined && ` dari ${total} proyek`}
              </p>
              <div className="daftar">
                {res.data.map((p) => (
                  <ProyekCard key={p.kode_proyek} p={p} />
                ))}
              </div>
              <nav className="paging" aria-label="Halaman katalog">
                <button type="button" className="btn" disabled={pageIndex === 0} onClick={() => ke(list.slice(0, -1))}>
                  ‹ Sebelumnya
                </button>
                <span className="muted">Halaman {pageIndex + 1}</span>
                <button type="button" className="btn" disabled={!next} onClick={() => next && ke([...list, next])}>
                  Berikutnya ›
                </button>
              </nav>
            </>
          )}
        </section>
      </div>
    </>
  )
}
