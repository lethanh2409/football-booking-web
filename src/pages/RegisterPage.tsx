import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { errorMessage } from '../api/client'
import { authApi } from '../api/endpoints'
import type { Role } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { Alert, Button, Card, Input, Select } from '../components/ui'

export function RegisterPage() {
  const { saveLogin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', role: 'PLAYER' as Role })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      saveLogin(await authApi.register({ ...form, phone: form.phone || undefined }))
      navigate(form.role === 'OWNER' ? '/owner' : '/')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Tạo tài khoản</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Input label="Họ tên" required value={form.fullName} onChange={set('fullName')} />
        <Input label="Email" type="email" required value={form.email} onChange={set('email')} />
        <Input label="Số điện thoại" value={form.phone} onChange={set('phone')} placeholder="0912345678" />
        <Input label="Mật khẩu" type="password" required minLength={6} value={form.password} onChange={set('password')} />
        <Select label="Bạn là" value={form.role} onChange={set('role')}>
          <option value="PLAYER">Người chơi, muốn đặt sân</option>
          <option value="OWNER">Chủ sân, muốn cho thuê sân</option>
        </Select>
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Đang tạo...' : 'Đăng ký'}
        </Button>
      </form>
      <p className="mt-4 text-sm text-slate-500">
        Đã có tài khoản? <Link to="/login" className="text-brand-700 hover:underline">Đăng nhập</Link>
      </p>
    </Card>
  )
}
