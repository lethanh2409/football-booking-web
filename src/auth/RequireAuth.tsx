import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import type { Role } from '../api/types'
import { useAuth } from './useAuth'

/** Chặn trang cần đăng nhập; nếu truyền roles thì chỉ cho các vai trò đó vào. */
export function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p className="p-8 text-center text-slate-500">Đang tải...</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) {
    return <p className="p-8 text-center text-slate-500">Bạn không có quyền xem trang này.</p>
  }
  return children
}
