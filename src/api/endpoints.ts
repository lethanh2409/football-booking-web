import { api } from './client'
import type {
  AuthResponse, Booking, ChatHistory, ChatResponse, Field, FieldRequest, FieldType, Page, Review, ReviewSummary, Role, TimeSlot, User,
} from './types'

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),
  register: (body: { email: string; password: string; fullName: string; phone?: string; role: Role }) =>
    api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  me: () => api.get<User>('/users/me').then((r) => r.data),
}

export const fieldApi = {
  search: (params: { district?: string; type?: FieldType | ''; page?: number }) =>
    api
      .get<Page<Field>>('/fields', {
        params: { district: params.district || undefined, type: params.type || undefined, page: params.page ?? 0 },
      })
      .then((r) => r.data),
  get: (id: number) => api.get<Field>(`/fields/${id}`).then((r) => r.data),
  availability: (id: number, date: string) =>
    api.get<TimeSlot[]>(`/fields/${id}/availability`, { params: { date } }).then((r) => r.data),
  mine: () => api.get<Field[]>('/fields/mine').then((r) => r.data),
  create: (body: FieldRequest) => api.post<Field>('/fields', body).then((r) => r.data),
  update: (id: number, body: FieldRequest) => api.put<Field>(`/fields/${id}`, body).then((r) => r.data),
}

export const bookingApi = {
  create: (body: { fieldId: number; startTime: string; hours: number; note?: string }) =>
    api.post<Booking>('/bookings', body).then((r) => r.data),
  mine: () => api.get<Booking[]>('/bookings/me').then((r) => r.data),
  ofMyFields: () => api.get<Booking[]>('/bookings/owner').then((r) => r.data),
  cancel: (id: number) => api.patch<Booking>(`/bookings/${id}/cancel`).then((r) => r.data),
}

export const reviewApi = {
  list: (fieldId: number) => api.get<Review[]>(`/fields/${fieldId}/reviews`).then((r) => r.data),
  create: (fieldId: number, body: { rating: number; comment: string }) =>
    api.post<Review>(`/fields/${fieldId}/reviews`, body).then((r) => r.data),
  summary: (fieldId: number) => api.get<ReviewSummary>(`/fields/${fieldId}/reviews/summary`).then((r) => r.data),
}

export const chatApi = {
  send: (message: string, conversationId: number | null) =>
    api.post<ChatResponse>('/chat', { message, conversationId }).then((r) => r.data),
  latest: () => api.get<ChatHistory>('/chat/latest').then((r) => r.data),
}
