import { useEffect, useState, type FormEvent } from 'react'
import { errorMessage } from '../api/client'
import { bookingApi, fieldApi } from '../api/endpoints'
import type { Booking, Field, FieldRequest } from '../api/types'
import { Alert, Button, Card, Input, Select } from '../components/ui'
import { DISTRICTS, FIELD_TYPE_LABEL, formatDate, formatHour, formatVND } from '../utils/format'
import { StatusBadge } from '../components/StatusBadge'

const EMPTY: FieldRequest = {
  name: '', address: '', district: DISTRICTS[0], fieldType: 'FIVE_A_SIDE',
  pricePerHour: 300000, openHour: 6, closeHour: 23, description: '',
}

export function OwnerPage() {
  const [tab, setTab] = useState<'fields' | 'bookings'>('bookings')
  const [fields, setFields] = useState<Field[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [editing, setEditing] = useState<{ id: number | null; form: FieldRequest } | null>(null)
  const [error, setError] = useState('')
  const [now] = useState(() => new Date())

  useEffect(() => {
    fieldApi.mine().then(setFields).catch((err) => setError(errorMessage(err)))
    bookingApi.ofMyFields().then(setBookings).catch((err) => setError(errorMessage(err)))
  }, [])

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setError('')
    try {
      const saved = editing.id === null
        ? await fieldApi.create(editing.form)
        : await fieldApi.update(editing.id, editing.form)
      setFields((list) => (editing.id === null ? [...list, saved] : list.map((f) => (f.id === saved.id ? saved : f))))
      setEditing(null)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function cancel(b: Booking) {
    if (!window.confirm(`Huỷ lượt đặt của ${b.userName}?`)) return
    try {
      const updated = await bookingApi.cancel(b.id)
      setBookings((list) => list.map((x) => (x.id === b.id ? updated : x)))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const upcoming = bookings.filter((b) => b.status === 'CONFIRMED' && new Date(b.startTime) > now)
  const revenue = bookings.filter((b) => b.status === 'CONFIRMED').reduce((sum, b) => sum + b.totalPrice, 0)
  const setForm = (key: keyof FieldRequest, value: string | number) =>
    setEditing((e) => (e ? { ...e, form: { ...e.form, [key]: value } } : e))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Quản lý sân</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><p className="text-sm text-slate-500">Số sân</p><p className="text-2xl font-bold">{fields.length}</p></Card>
        <Card><p className="text-sm text-slate-500">Lượt đặt sắp tới</p><p className="text-2xl font-bold">{upcoming.length}</p></Card>
        <Card><p className="text-sm text-slate-500">Doanh thu (không tính lượt huỷ)</p><p className="text-2xl font-bold text-brand-700">{formatVND(revenue)}</p></Card>
      </div>

      {error && <Alert>{error}</Alert>}

      <div className="flex gap-2 border-b border-slate-200">
        {(['bookings', 'fields'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'}`}
          >
            {t === 'bookings' ? 'Lượt đặt' : 'Sân của tôi'}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr><th className="px-4 py-3">Thời gian</th><th className="px-4 py-3">Sân</th><th className="px-4 py-3">Người đặt</th><th className="px-4 py-3">Tiền</th><th className="px-4 py-3">Trạng thái</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => {
                const isUpcoming = new Date(b.startTime) > now
                return (
                  <tr key={b.id}>
                    <td className="px-4 py-3">{formatDate(b.startTime)}<br /><span className="text-slate-500">{formatHour(b.startTime)} đến {formatHour(b.endTime)}</span></td>
                    <td className="px-4 py-3">{b.fieldName}</td>
                    <td className="px-4 py-3">{b.userName}<br /><span className="text-slate-500">{b.userPhone}</span></td>
                    <td className="px-4 py-3">{formatVND(b.totalPrice)}</td>
                    <td className="px-4 py-3"><StatusBadge booking={b} upcoming={isUpcoming} /></td>
                    <td className="px-4 py-3 text-right">
                      {b.status === 'CONFIRMED' && isUpcoming && <Button variant="danger" onClick={() => cancel(b)}>Huỷ</Button>}
                    </td>
                  </tr>
                )
              })}
              {bookings.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">Chưa có lượt đặt nào.</td></tr>}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'fields' && (
        <div className="space-y-4">
          {!editing && <Button onClick={() => setEditing({ id: null, form: EMPTY })}>+ Thêm sân</Button>}
          {editing && (
            <Card>
              <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
                <h2 className="text-lg font-semibold sm:col-span-2">{editing.id === null ? 'Thêm sân mới' : 'Sửa sân'}</h2>
                <Input label="Tên sân" required value={editing.form.name} onChange={(e) => setForm('name', e.target.value)} />
                <Input label="Địa chỉ" required value={editing.form.address} onChange={(e) => setForm('address', e.target.value)} />
                <Select label="Quận" value={editing.form.district} onChange={(e) => setForm('district', e.target.value)}>
                  {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                </Select>
                <Select label="Loại sân" value={editing.form.fieldType} onChange={(e) => setForm('fieldType', e.target.value)}>
                  {Object.entries(FIELD_TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
                <Input label="Giá mỗi giờ (đồng)" type="number" min={1000} step={1000} required value={editing.form.pricePerHour} onChange={(e) => setForm('pricePerHour', Number(e.target.value))} />
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Giờ mở cửa" type="number" min={0} max={23} value={editing.form.openHour} onChange={(e) => setForm('openHour', Number(e.target.value))} />
                  <Input label="Giờ đóng cửa" type="number" min={1} max={24} value={editing.form.closeHour} onChange={(e) => setForm('closeHour', Number(e.target.value))} />
                </div>
                <label className="block text-sm sm:col-span-2">
                  <span className="mb-1 block font-medium text-slate-700">Mô tả</span>
                  <textarea rows={3} value={editing.form.description} onChange={(e) => setForm('description', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit">Lưu</Button>
                  <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Huỷ bỏ</Button>
                </div>
              </form>
            </Card>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <Card key={f.id} className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{f.name}</h3>
                  <p className="text-sm text-slate-500">{f.address}, {f.district}</p>
                  <p className="mt-1 text-sm">{FIELD_TYPE_LABEL[f.fieldType]} · {formatVND(f.pricePerHour)}/giờ · {f.openHour}:00 đến {f.closeHour}:00</p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => setEditing({
                    id: f.id,
                    form: {
                      name: f.name, address: f.address, district: f.district, fieldType: f.fieldType,
                      pricePerHour: f.pricePerHour, openHour: f.openHour, closeHour: f.closeHour, description: f.description ?? '',
                    },
                  })}
                >
                  Sửa
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
