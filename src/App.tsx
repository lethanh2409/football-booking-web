import { Route, Routes } from 'react-router'
import { RequireAuth } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import { FieldDetailPage } from './pages/FieldDetailPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MyBookingsPage } from './pages/MyBookingsPage'
import { OwnerPage } from './pages/OwnerPage'
import { RegisterPage } from './pages/RegisterPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="fields/:id" element={<FieldDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="my-bookings" element={<RequireAuth><MyBookingsPage /></RequireAuth>} />
        <Route path="owner" element={<RequireAuth roles={['OWNER', 'ADMIN']}><OwnerPage /></RequireAuth>} />
        <Route path="*" element={<p className="text-center text-slate-500">Không tìm thấy trang.</p>} />
      </Route>
    </Routes>
  )
}
