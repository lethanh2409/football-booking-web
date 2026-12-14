import type { Booking } from '../api/types'

export function StatusBadge({ booking, upcoming }: { booking: Booking; upcoming: boolean }) {
  const [text, style] =
    booking.status === 'CANCELLED'
      ? ['Đã huỷ', 'bg-slate-100 text-slate-500']
      : upcoming
        ? ['Sắp đá', 'bg-brand-50 text-brand-700']
        : ['Đã đá', 'bg-blue-50 text-blue-700']
  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${style}`}>{text}</span>
}
