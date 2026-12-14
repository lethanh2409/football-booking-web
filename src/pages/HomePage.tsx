import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { errorMessage } from '../api/client'
import { fieldApi } from '../api/endpoints'
import type { Field, FieldType, Page } from '../api/types'
import { Alert, Button, Card, Select, Stars } from '../components/ui'
import { DISTRICTS, FIELD_TYPE_LABEL, formatVND } from '../utils/format'

export function HomePage() {
  // Bộ lọc nằm trên URL (?district=...&type=...) để có thể chia sẻ link và bấm Back.
  const [params, setParams] = useSearchParams()
  const district = params.get('district') ?? ''
  const type = (params.get('type') ?? '') as FieldType | ''
  const page = Number(params.get('page') ?? 0)

  const [data, setData] = useState<Page<Field> | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false // bỏ qua kết quả cũ nếu người dùng đổi bộ lọc nhanh
    fieldApi
      .search({ district, type, page })
      .then((res) => { if (!ignore) { setData(res); setError('') } })
      .catch((err) => { if (!ignore) setError(errorMessage(err)) })
    return () => { ignore = true }
  }, [district, type, page])

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 px-8 py-10 text-white">
        <h1 className="text-3xl font-bold">Tìm sân bóng trống, đặt trong 30 giây</h1>
        <p className="mt-2 text-brand-50">Xem khung giờ còn trống theo thời gian thực, không cần gọi điện hỏi chủ sân.</p>
      </section>

      <Card className="grid gap-4 sm:grid-cols-3">
        <Select label="Quận" value={district} onChange={(e) => update('district', e.target.value)}>
          <option value="">Tất cả quận</option>
          {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </Select>
        <Select label="Loại sân" value={type} onChange={(e) => update('type', e.target.value)}>
          <option value="">Tất cả loại sân</option>
          {Object.entries(FIELD_TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
        <div className="flex items-end text-sm text-slate-500">
          {data && `Tìm thấy ${data.totalElements} sân`}
        </div>
      </Card>

      {error && <Alert>{error}</Alert>}
      {!data && !error && <p className="text-slate-500">Đang tải...</p>}
      {data?.content.length === 0 && <p className="text-slate-500">Không có sân nào phù hợp.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.content.map((f) => (
          <Link key={f.id} to={`/fields/${f.id}`}>
            <Card className="h-full transition hover:border-brand-600 hover:shadow-md">
              <div className="mb-3 flex h-28 items-center justify-center rounded-lg bg-brand-50 text-5xl">⚽</div>
              <h2 className="font-semibold">{f.name}</h2>
              <p className="text-sm text-slate-500">{f.address}, {f.district}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="rounded-full bg-slate-100 px-2 py-0.5">{FIELD_TYPE_LABEL[f.fieldType]}</span>
                <span className="font-semibold text-brand-700">{formatVND(f.pricePerHour)}/giờ</span>
              </div>
              <div className="mt-2 text-sm text-slate-500">
                {f.reviewCount > 0
                  ? <><Stars value={f.averageRating ?? 0} /> {f.averageRating?.toFixed(1)} ({f.reviewCount})</>
                  : 'Chưa có đánh giá'}
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="secondary" disabled={page === 0} onClick={() => update('page', String(page - 1))}>Trước</Button>
          <span className="px-3 py-2 text-sm">Trang {page + 1}/{data.totalPages}</span>
          <Button variant="secondary" disabled={page + 1 >= data.totalPages} onClick={() => update('page', String(page + 1))}>Sau</Button>
        </div>
      )}
    </div>
  )
}
