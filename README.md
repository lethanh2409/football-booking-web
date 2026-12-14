# Football Booking Web

Giao diện React cho web đặt sân bóng đá. Backend ở repo `football-booking-api`.

## Công nghệ

- React 19, TypeScript, Vite
- React Router (điều hướng), axios (gọi API, tự gắn JWT)
- Tailwind CSS 4

## Chạy local

Cần Node 20 trở lên và backend đang chạy ở `http://localhost:8080`.

```bash
cp .env.example .env   # sửa VITE_API_URL nếu backend chạy chỗ khác
npm install
npm run dev            # mở http://localhost:5173
```

Tài khoản demo, mật khẩu `123456`: `player@demo.vn` (người chơi), `owner@demo.vn` (chủ sân).

## Chức năng

| Trang | Đường dẫn | Ai dùng |
|---|---|---|
| Tìm sân theo quận, loại sân | `/` | Mọi người |
| Chi tiết sân: khung giờ trống, đặt sân, đánh giá | `/fields/:id` | Mọi người (đặt và đánh giá cần đăng nhập) |
| Đăng nhập, đăng ký | `/login`, `/register` | Khách |
| Lịch đặt của tôi, huỷ đặt | `/my-bookings` | Đã đăng nhập |
| Quản lý sân: thống kê, lượt đặt, thêm và sửa sân | `/owner` | Chủ sân |
| Chatbot đặt sân (nút 💬 góc phải) | mọi trang | Đã đăng nhập |

## Cấu trúc

```
src/
  api/          client.ts (axios + JWT), endpoints.ts (hàm gọi API), types.ts (kiểu khớp DTO backend)
  auth/         AuthContext.tsx (giữ user đăng nhập), useAuth.ts, RequireAuth.tsx (chặn trang cần đăng nhập)
  components/   Layout, ChatWidget (khung chat AI), StatusBadge, ui.tsx (Button, Input, Card...)
  pages/        mỗi trang một file
  utils/        format tiền, ngày giờ
```

## Một vài điểm đáng chú ý

- **JWT**: lưu ở `localStorage`, interceptor của axios tự gắn header `Authorization`. Tải lại trang thì gọi `/users/me` để lấy lại thông tin người dùng.
- **Bộ lọc nằm trên URL** (`?district=...&type=...`) nên chia sẻ link và nút Back hoạt động đúng.
- **Chọn nhiều giờ liên tiếp**: chỉ cho chọn số giờ đến trước khung đầu tiên đã có người đặt. Nếu người khác vừa đặt mất, backend trả 409 và trang tự tải lại khung giờ.
- **Tránh race khi lọc nhanh**: effect dùng cờ `ignore` để bỏ kết quả của request cũ.

- **Chatbot chỉ đề xuất**: câu trả lời có thể kèm thẻ đề xuất đặt sân; người dùng bấm Xác nhận thì mới gọi `POST /api/bookings`.
- **AI tóm tắt đánh giá** hiện ở trang chi tiết sân khi sân có từ 2 đánh giá.

## Lệnh khác

```bash
npm run build   # kiểm tra kiểu TypeScript và build ra dist/
npm run lint    # oxlint
```
