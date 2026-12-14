import { useEffect, useRef, useState, type FormEvent } from 'react'
import { errorMessage } from '../api/client'
import { bookingApi, chatApi } from '../api/endpoints'
import type { BookingProposal } from '../api/types'
import { useAuth } from '../auth/useAuth'
import { formatDate, formatHour, formatVND } from '../utils/format'

interface UiMessage {
  role: 'USER' | 'ASSISTANT'
  content: string
  proposals?: BookingProposal[]
}

const SUGGESTIONS = ['Tối mai có sân 5 người nào trống ở Cầu Giấy không?', 'Lịch đặt sân của tôi']

/**
 * Khung chat nổi ở góc phải. Chatbot chỉ ĐỀ XUẤT lượt đặt; người dùng tự bấm Xác nhận,
 * khi đó frontend gọi API đặt sân thông thường (POST /api/bookings).
 */
export function ChatWidget() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [conversationId, setConversationId] = useState<number | null>(null)
  const [messages, setMessages] = useState<UiMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open || loaded || !user) return
    chatApi
      .latest()
      .then((h) => {
        setConversationId(h.conversationId)
        setMessages(h.messages.map((m) => ({ role: m.role, content: m.content })))
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [open, loaded, user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  if (!user) return null

  async function send(text: string) {
    if (!text.trim() || sending) return
    setInput('')
    setMessages((m) => [...m, { role: 'USER', content: text }])
    setSending(true)
    try {
      const res = await chatApi.send(text, conversationId)
      setConversationId(res.conversationId)
      setMessages((m) => [...m, { role: 'ASSISTANT', content: res.reply, proposals: res.proposals }])
    } catch (err) {
      setMessages((m) => [...m, { role: 'ASSISTANT', content: `⚠️ ${errorMessage(err)}` }])
    } finally {
      setSending(false)
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    send(input)
  }

  return (
    <>
      {open && (
        <div className="fixed right-4 bottom-20 z-50 flex h-[32rem] w-[22rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-brand-700 px-4 py-3 text-white">
            <div>
              <p className="font-semibold">Trợ lý đặt sân</p>
              <p className="text-xs text-brand-100">Hỏi bằng tiếng Việt, ví dụ "tối mai 7h có sân không"</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Đóng" className="text-xl">×</button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-slate-500">Chào {user.fullName}! Mình giúp bạn tìm và đặt sân nhé.</p>
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="block w-full rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-brand-600">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'USER' ? 'flex justify-end' : ''}>
                <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 ${m.role === 'USER' ? 'bg-brand-600 text-white' : 'bg-slate-100'}`}>
                  {m.content}
                </div>
                {m.proposals?.map((p) => <ProposalCard key={`${p.fieldId}-${p.startTime}`} proposal={p} />)}
              </div>
            ))}
            {sending && <div className="w-fit rounded-2xl bg-slate-100 px-3 py-2 text-slate-400">Đang trả lời...</div>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-200 p-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi..."
              maxLength={1000}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-600"
            />
            <button type="submit" disabled={sending || !input.trim()} className="rounded-lg bg-brand-600 px-3 text-sm text-white disabled:bg-slate-300">
              Gửi
            </button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed right-4 bottom-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl text-white shadow-lg hover:bg-brand-700"
        aria-label="Mở trợ lý đặt sân"
      >
        {open ? '×' : '💬'}
      </button>
    </>
  )
}

function ProposalCard({ proposal: p }: { proposal: BookingProposal }) {
  const [state, setState] = useState<'idle' | 'booking' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  async function confirm() {
    setState('booking')
    try {
      await bookingApi.create({ fieldId: p.fieldId, startTime: p.startTime, hours: p.hours })
      setState('done')
    } catch (err) {
      setError(errorMessage(err))
      setState('error')
    }
  }

  return (
    <div className="mt-2 max-w-[85%] rounded-xl border border-brand-100 bg-brand-50 p-3">
      <p className="font-semibold">{p.fieldName}</p>
      <p className="text-xs text-slate-500">{p.address}</p>
      <p className="mt-1">
        {formatDate(p.startTime)}, {formatHour(p.startTime)} · {p.hours} giờ · <b>{formatVND(p.totalPrice)}</b>
      </p>
      {state === 'done' ? (
        <p className="mt-2 font-medium text-brand-700">✓ Đã đặt sân. Xem trong Lịch đặt của tôi.</p>
      ) : (
        <button
          onClick={confirm}
          disabled={state === 'booking'}
          className="mt-2 w-full rounded-lg bg-brand-600 py-1.5 text-white hover:bg-brand-700 disabled:bg-slate-300"
        >
          {state === 'booking' ? 'Đang đặt...' : 'Xác nhận đặt sân'}
        </button>
      )}
      {state === 'error' && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
