import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { errorMessage } from '../api/client'
import { bookingApi } from '../api/endpoints'
import type { Booking } from '../api/types'
import { StatusBadge } from '../components/StatusBadge'
import { Alert, Button, Card } from '../components/ui'
import { formatDate, formatHour, formatVND } from '../utils/format'

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [error, setError] = useState('')
  const [now] = useState(() => new Date())

  useEffect(() => {
    bookingApi.mine().then(setBookings).catch((err) => setError(errorMessage(err)))
  }, [])

  async function cancel(b: Booking) {
    if (!window.confirm(`Huỷ lượt đặt ${b.fieldName} lúc ${formatHour(b.startTime)} ${formatDate(b.startTime)}?`)) return
    try {
      const updated = await bookingApi.cancel(b.id)
      setBookings((list) => list?.map((x) => (x.id === b.id ? updated : x)) ?? null)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const isUpcoming = (b: Booking) => new Date(b.startTime) > now

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Lịch đặt của tôi</h1>
      {error && <Alert>{error}</Alert>}
      {bookings?.length === 0 && (
        <p className="text-slate-500">Bạn chưa đặt sân nào. <Link to="/" className="text-brand-700">Tìm sân ngay</Link></p>
      )}
      {bookings?.map((b) => (
        <Card key={b.id} className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to={`/fields/${b.fieldId}`} className="font-semibold hover:text-brand-700">{b.fieldName}</Link>
            <p className="text-sm text-slate-500">{b.fieldAddress}</p>
            <p className="mt-1 text-sm">
              {formatDate(b.startTime)}, {formatHour(b.startTime)} đến {formatHour(b.endTime)} · <b>{formatVND(b.totalPrice)}</b>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge booking={b} upcoming={isUpcoming(b)} />
            {b.status === 'CONFIRMED' && isUpcoming(b) && (
              <Button variant="danger" onClick={() => cancel(b)}>Huỷ</Button>
            )}
            {b.status === 'CONFIRMED' && !isUpcoming(b) && (
              <Link to={`/fields/${b.fieldId}`} className="text-sm text-brand-700 hover:underline">Viết đánh giá</Link>
            )}
          </div>
        </Card>
      ))}
    </div>
  )
}
