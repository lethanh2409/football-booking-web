import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { TOKEN_KEY } from '../api/client'
import { authApi } from '../api/endpoints'
import type { AuthResponse, User } from '../api/types'
import { AuthContext } from './useAuth'

/**
 * Giữ thông tin người đăng nhập cho cả app.
 * Token lưu ở localStorage; khi tải lại trang thì gọi /users/me để lấy lại user.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null)

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return
    authApi
      .me()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY)) // token hết hạn hoặc sai
      .finally(() => setLoading(false))
  }, [])

  const saveLogin = useCallback((res: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, res.accessToken)
    setUser(res.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, saveLogin, logout }), [user, loading, saveLogin, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
