// Kiểu dữ liệu khớp với DTO của backend (football-booking-api)

export type Role = 'PLAYER' | 'OWNER' | 'ADMIN'
export type FieldType = 'FIVE_A_SIDE' | 'SEVEN_A_SIDE' | 'ELEVEN_A_SIDE'
export type BookingStatus = 'CONFIRMED' | 'CANCELLED'

export interface User {
  id: number
  email: string
  fullName: string
  phone: string | null
  role: Role
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}

export interface Field {
  id: number
  name: string
  address: string
  district: string
  fieldType: FieldType
  pricePerHour: number
  openHour: number
  closeHour: number
  description: string | null
  ownerId: number
  ownerName: string
  averageRating: number | null
  reviewCount: number
}

export interface FieldRequest {
  name: string
  address: string
  district: string
  fieldType: FieldType
  pricePerHour: number
  openHour: number
  closeHour: number
  description: string
}

export interface TimeSlot {
  start: string // "2026-12-20T18:00:00"
  end: string
  available: boolean
}

export interface Booking {
  id: number
  fieldId: number
  fieldName: string
  fieldAddress: string
  userId: number
  userName: string
  userPhone: string | null
  startTime: string
  endTime: string
  totalPrice: number
  status: BookingStatus
  note: string | null
  createdAt: string
}

export interface Review {
  id: number
  userId: number
  userName: string
  rating: number
  comment: string | null
  createdAt: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface ApiError {
  status: number
  message: string
  errors: Record<string, string>
}

export interface BookingProposal {
  fieldId: number
  fieldName: string
  address: string
  startTime: string
  hours: number
  totalPrice: number
}

export interface ChatResponse {
  conversationId: number
  reply: string
  proposals: BookingProposal[]
}

export interface ChatHistory {
  conversationId: number | null
  messages: { role: 'USER' | 'ASSISTANT'; content: string; createdAt: string }[]
}

export interface ReviewSummary {
  summary: string | null
  reviewCount: number
}
