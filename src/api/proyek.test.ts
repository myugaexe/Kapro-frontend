import { describe, expect, it } from 'vitest'
import { buildProyekQuery } from './proyek'

describe('buildProyekQuery', () => {
  it('mengirim dua teknologi sebagai parameter berulang', () => {
    const qs = buildProyekQuery({ teknologi: ['go', 'react'], urut: 'terbaru', limit: 12 })
    expect(qs).toContain('teknologi=go&teknologi=react')
    expect(qs).toContain('urut=terbaru')
    expect(qs).toContain('limit=12')
  })

  it('meng-encode % dan menjaga _ pada kata kunci', () => {
    expect(buildProyekQuery({ q: '50%_off' })).toBe('q=50%25_off')
  })

  it('tidak mengirim parameter kosong', () => {
    expect(buildProyekQuery({ q: '', teknologi: [], kode_mitra: '' })).toBe('')
  })

  it('menyertakan cursor bila ada', () => {
    expect(buildProyekQuery({ cursor: 'abc123' })).toBe('cursor=abc123')
  })
})
