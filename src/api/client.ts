import axios, { AxiosError } from 'axios'
import type { ApiError } from './types'

export const TOKEN_KEY = 'fb_token'

/** Một axios instance dùng chung: tự gắn JWT vào mọi request. */
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? 'http://localhost:8080'}/api`,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/** Lấy câu báo lỗi dễ đọc từ response lỗi của backend. */
export function errorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data as ApiError | undefined
    if (data?.errors && Object.keys(data.errors).length > 0) {
      return Object.values(data.errors).join('. ')
    }
    if (data?.message) return data.message
    if (!err.response) return 'Không kết nối được tới máy chủ'
  }
  return 'Đã có lỗi xảy ra'
}
