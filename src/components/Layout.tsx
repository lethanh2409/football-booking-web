import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { ChatWidget } from './ChatWidget'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:text-slate-900'}`

export function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-4 text-lg font-bold text-brand-700">⚽ Đặt Sân Nhanh</Link>
          <NavLink to="/" end className={navClass}>Tìm sân</NavLink>
          {user && <NavLink to="/my-bookings" className={navClass}>Lịch đặt của tôi</NavLink>}
          {(user?.role === 'OWNER' || user?.role === 'ADMIN') && (
            <NavLink to="/owner" className={navClass}>Quản lý sân</NavLink>
          )}
          <div className="ml-auto flex items-center gap-3 text-sm">
            {user ? (
              <>
                <span className="text-slate-600">Xin chào, <b>{user.fullName}</b></span>
                <button
                  className="text-slate-500 hover:text-slate-900"
                  onClick={() => { logout(); navigate('/') }}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-600 hover:text-slate-900">Đăng nhập</Link>
                <Link to="/register" className="rounded-lg bg-brand-600 px-3 py-1.5 text-white hover:bg-brand-700">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <ChatWidget />
    </div>
  )
}
