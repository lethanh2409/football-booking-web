import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { errorMessage } from '../api/client'
import { authApi } from '../api/endpoints'
import { useAuth } from '../auth/useAuth'
import { Alert, Button, Card, Input } from '../components/ui'

export function LoginPage() {
  const { saveLogin } = useAuth()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      saveLogin(await authApi.login(email, password))
      navigate(from, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Đăng nhập</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Mật khẩu" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Button>
      </form>
      <p className="mt-4 text-sm text-slate-500">
        Chưa có tài khoản? <Link to="/register" className="text-brand-700 hover:underline">Đăng ký</Link>
      </p>
      <p className="mt-2 text-xs text-slate-400">Tài khoản demo: player@demo.vn hoặc owner@demo.vn, mật khẩu 123456</p>
    </Card>
  )
}
