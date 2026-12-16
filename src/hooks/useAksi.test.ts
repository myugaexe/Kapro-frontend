import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { useAksi } from './useApi'

// useAksi memakai ref sebagai penjaga; diuji langsung lewat satu render komponen.
describe('useAksi', () => {
  it('menolak panggilan kedua selama panggilan pertama belum selesai', async () => {
    let aksi!: ReturnType<typeof useAksi>
    renderToStaticMarkup(createElement(() => ((aksi = useAksi()), null)))
    let selesai!: () => void
    const tahan = new Promise<void>((r) => (selesai = r))
    let dipanggil = 0
    const p1 = aksi.jalankan(async () => (dipanggil++, await tahan, 'a'))
    const p2 = aksi.jalankan(async () => (dipanggil++, 'b'))
    expect(await p2).toBeUndefined()
    selesai()
    expect(await p1).toBe('a')
    expect(dipanggil).toBe(1)
  })
})
