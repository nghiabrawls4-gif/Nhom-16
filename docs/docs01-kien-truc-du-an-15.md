# ĐẶC TẢ DỰ ÁN #15 - ĐẶT LỊCH SÂN THỂ THAO / PHÒNG HỌC NHÓM (MỤC TIÊU 10.0)

- Chủ đề: Thương mại điện tử & Cộng đồng
- Công nghệ: HTML5, CSS3 (:root, responsive 768px), Bootstrap 5.3, Vanilla JS (ES Modules), Firebase Auth + Firestore.
- Quy mô: 9 trang HTML (tối thiểu 2/3 trang có xử lý JS/Firebase):
  1. index.html (Trang chủ giới thiệu hệ thống)
  2. login.html (Đăng nhập)
  3. register.html (Đăng ký)
  4. venues.html (Danh sách sân/phòng & Lọc sức chứa)
  5. venue-detail.html (Chi tiết cơ sở vật chất & Lịch trống realtime bằng onSnapshot)
  6. booking.html (Form chọn ngày/khung giờ đặt lịch & chống trùng giờ bằng runTransaction)
  7. my-bookings.html (Quản lý & Hủy lịch đã đặt bằng Event Delegation)
  8. manage-venues.html (Thêm/Sửa thông tin sân/phòng — chỉ role === 'admin')
  9. profile.html (Thông tin người đặt & Validate bằng Regex)

- CSDL Firestore (4 collection):
  - users/{uid}: fullName, phone, email, role ('user' | 'admin'), createdAt
  - venues/{id}: name, type ('sport' | 'study_room'), capacity, pricePerHour, openTime, closeTime, amenities[], isActive
  - bookings/{id}: userId, venueId, venueName, date ('YYYY-MM-DD'), slots[], startMin, endMin, totalPrice, status ('confirmed' | 'cancelled'), lockIds[], createdAt, cancelledAt
  - bookingLocks/{venueId}__{date}__{startHHMM}: venueId, date, slot, bookingId (chống Race Condition tuyệt đối)

- Lưu ý quan trọng cho Web Ôn Tập:
  - Người học ĐÃ vững Chương 1–4 nên KHÔNG giảng lại lý thuyết Chương 1–4, chỉ áp dụng thẳng (DOM, Event Delegation e.target.closest/data-id, filter/find/reduce, Regex + cờ ok, CSS :root/responsive) vào code Chương 5–9 và Dự án #15.