import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { errorMessage } from '../api/client'
import { bookingApi, fieldApi, reviewApi } from '../api/endpoints'
import type { Field, Review, ReviewSummary, TimeSlot } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { Alert, Button, Card, Stars } from '../components/ui'
import { FIELD_TYPE_LABEL, formatDate, formatHour, formatVND, todayISO } from '../utils/format'

const MAX_HOURS = 3

export function FieldDetailPage() {
  const id = Number(useParams().id)
  const { user } = useAuth()
  const navigate = useNavigate()

  const [field, setField] = useState<Field | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [summary, setSummary] = useState<ReviewSummary | null>(null)
  const [date, setDate] = useState(todayISO())
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [start, setStart] = useState<string | null>(null)
  const [hours, setHours] = useState(1)
  const [note, setNote] = useState('')
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fieldApi.get(id).then(setField).catch((err) => setMessage({ kind: 'error', text: errorMessage(err) }))
    reviewApi.list(id).then(setReviews).catch(() => setReviews([]))
    reviewApi.summary(id).then(setSummary).catch(() => setSummary(null))
  }, [id])

  const loadSlots = useCallback(() => {
    fieldApi.availability(id, date).then(setSlots).catch(() => setSlots([]))
  }, [id, date])

  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  // Số giờ tối đa có thể đặt liên tiếp từ khung đã chọn (dừng ở khung đầu tiên đã có người đặt).
  const maxHours = useMemo(() => {
    if (!start) return 0
    const i = slots.findIndex((s) => s.start === start)
    let n = 0
    while (n < MAX_HOURS && slots[i + n]?.available) n++
    return n
  }, [start, slots])

  async function book() {
    if (!user) {
      navigate('/login', { state: { from: `/fields/${id}` } })
      return
    }
    if (!start) return
    setSubmitting(true)
    setMessage(null)
    try {
      const b = await bookingApi.create({ fieldId: id, startTime: start, hours, note: note || undefined })
      setMessage({
        kind: 'success',
        text: `Đặt sân thành công: ${formatDate(b.startTime)} ${formatHour(b.startTime)} đến ${formatHour(b.endTime)}, ${formatVND(b.totalPrice)}.`,
      })
      setStart(null)
      setNote('')
      loadSlots()
    } catch (err) {
      setMessage({ kind: 'error', text: errorMessage(err) })
      loadSlots() // khung giờ có thể vừa bị người khác đặt
    } finally {
      setSubmitting(false)
    }
  }

  if (!field) {
    return message ? <Alert>{message.text}</Alert> : <p className="text-slate-500">Đang tải...</p>
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <h1 className="text-2xl font-bold">{field.name}</h1>
          <p className="text-slate-500">{field.address}, {field.district}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-slate-100 px-3 py-1">{FIELD_TYPE_LABEL[field.fieldType]}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1">Mở cửa {field.openHour}:00 đến {field.closeHour}:00</span>
            <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">{formatVND(field.pricePerHour)}/giờ</span>
          </div>
          {field.description && <p className="mt-4 text-slate-700">{field.description}</p>}
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Chọn khung giờ</h2>
            <input
              type="date"
              value={date}
              min={todayISO()}
              onChange={(e) => { setDate(e.target.value); setStart(null) }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {slots.map((s) => {
              const selected = start !== null && s.start >= start && s.start < addHours(start, hours)
              return (
                <button
                  key={s.start}
                  disabled={!s.available}
                  onClick={() => { setStart(s.start); setHours(1) }}
                  className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${
                    selected
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : s.available
                        ? 'border-slate-300 bg-white hover:border-brand-600'
                        : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                  }`}
                >
                  {formatHour(s.start)}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-xs text-slate-500">Ô gạch ngang là đã có người đặt hoặc đã qua giờ.</p>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold">Đánh giá ({reviews.length})</h2>
          {summary?.summary && (
            <div className="mb-4 rounded-lg border border-brand-100 bg-brand-50 p-3 text-sm">
              <p className="mb-1 font-semibold text-brand-700">✨ AI tóm tắt {summary.reviewCount} đánh giá</p>
              <p className="text-slate-700">{summary.summary}</p>
            </div>
          )}
          {user && <ReviewForm fieldId={id} onCreated={(r) => setReviews((list) => [r, ...list])} />}
          <ul className="mt-4 divide-y divide-slate-100">
            {reviews.map((r) => (
              <li key={r.id} className="py-3">
                <div className="flex items-center gap-2 text-sm">
                  <b>{r.userName}</b> <Stars value={r.rating} />
                  <span className="text-slate-400">{formatDate(r.createdAt)}</span>
                </div>
                {r.comment && <p className="mt-1 text-slate-700">{r.comment}</p>}
              </li>
            ))}
            {reviews.length === 0 && <li className="py-3 text-sm text-slate-500">Chưa có đánh giá nào.</li>}
          </ul>
        </Card>
      </div>

      <Card className="h-fit space-y-4 lg:sticky lg:top-6">
        <h2 className="text-lg font-semibold">Đặt sân</h2>
        {message && <Alert kind={message.kind}>{message.text}</Alert>}
        {start ? (
          <>
            <p className="text-sm">{formatDate(start)}, bắt đầu <b>{formatHour(start)}</b></p>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Số giờ</span>
              <select
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {Array.from({ length: maxHours }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h}>{h} giờ (đến {formatHour(addHours(start, h))})</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Ghi chú</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="Ví dụ: cần thuê thêm áo bib"
              />
            </label>
            <div className="flex justify-between border-t border-slate-100 pt-3">
              <span>Tổng tiền</span>
              <b className="text-brand-700">{formatVND(field.pricePerHour * hours)}</b>
            </div>
            <Button className="w-full" disabled={submitting} onClick={book}>
              {user ? (submitting ? 'Đang đặt...' : 'Xác nhận đặt sân') : 'Đăng nhập để đặt sân'}
            </Button>
          </>
        ) : (
          <p className="text-sm text-slate-500">Chọn một khung giờ còn trống ở bên trái.</p>
        )}
      </Card>
    </div>
  )
}

function ReviewForm({ fieldId, onCreated }: { fieldId: number; onCreated: (r: Review) => void }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      onCreated(await reviewApi.create(fieldId, { rating, comment }))
      setComment('')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2 rounded-lg bg-slate-50 p-3">
      {error && <Alert>{error}</Alert>}
      <div className="flex items-center gap-1 text-2xl">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} className={n <= rating ? 'text-amber-500' : 'text-slate-300'}>
            ★
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={2}
        placeholder="Chia sẻ trải nghiệm của bạn"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <Button type="submit">Gửi đánh giá</Button>
    </form>
  )
}

/** "2026-12-20T18:00:00" + 2 -> "2026-12-20T20:00:00" (giờ trong ngày, không đổi múi giờ) */
function addHours(iso: string, h: number) {
  const hour = Number(iso.slice(11, 13)) + h
  return `${iso.slice(0, 11)}${String(hour).padStart(2, '0')}:00:00`
}
