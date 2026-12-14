import type { StatusPenugasan, StatusProyek } from '../api/types'

const LABEL: Record<StatusProyek | StatusPenugasan, string> = {
  draf: 'Draf',
  diajukan: 'Diajukan',
  terbit: 'Terbit',
  ditolak: 'Perlu revisi',
  penuh: 'Penuh',
  ditutup: 'Ditutup',
  diumumkan: 'Diumumkan',
  dibatalkan: 'Dibatalkan',
}

export default function StatusBadge({ status }: { status?: StatusProyek | StatusPenugasan }) {
  if (!status) return null
  return <span className={`badge badge-${status}`}>{LABEL[status]}</span>
}
