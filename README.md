# Dự án #15: Sân Bóng 247 — Hệ thống đặt lịch sân bóng đá trực tuyến

Repository lưu trữ mã nguồn **Dự án #15 (Sân Bóng 247)** của nhóm 3 thành viên (**Minh**, **Hiệp**, **Nghĩa**).

---

## Cấu trúc repository

```text
Nhom-16/
├── project15/          # Mã nguồn ứng dụng Sân Bóng 247 (9 trang HTML + Firebase)
│   ├── assets/pitches/ # Ảnh sân (.webp)
│   ├── css/            # Giao diện chung (style.css)
│   └── js/             # 6 file JS lõi & 9 file js/pages/*.js
└── README.md
```

---

## Chạy nhanh

> Không mở trực tiếp bằng `file://` vì dự án dùng ES Modules.

- **VS Code Live Server:** mở `project15/index.html` → bấm **Go Live**.
- **Hoặc dùng Node.js:** `npx serve project15`
- **Hoặc dùng Python:** `cd project15` → `python -m http.server 5500`

---

## Phân công nhóm (Minh, Hiệp, Nghĩa)

| Thành viên | Nhánh Git | Mảng phụ trách | File chính |
|---|---|---|---|
| **Minh** | `minh` | Giao diện chung & Trang công khai | `css/style.css`, `assets/pitches/*.webp`, `index.html`, `venues.html`, `js/venue-service.js`, `js/pages/index.js`, `js/pages/venues.js` |
| **Hiệp** | `hiep` | Tài khoản, Hồ sơ & Quản trị Admin | `js/firebase.js`, `js/auth-service.js`, `js/seed-data.js`, `login.html`, `register.html`, `profile.html`, `manage-venues.html`, `js/pages/login.js`, `register.js`, `profile.js`, `manage-venues.js` |
| **Nghĩa** | `nghia` | Lịch Realtime, Đặt/Hủy & Rules | `venue-detail.html`, `booking.html`, `my-bookings.html`, `js/booking-service.js`, `firestore.rules`, `js/pages/venue-detail.js`, `booking.js`, `my-bookings.js` |

---

## File dùng chung `project15/js/app.js` & `id` menu

File `project15/js/app.js` đã được rút gọn còn **13 hàm dùng chung** dễ đọc, dễ gọi cho cả nhóm:

- **Menu & đăng nhập:** `khoiTaoMenu`, `kiemTraDangNhap`
- **Hiển thị & thông báo:** `hienThongBao`, `hienLoiO`, `dinhDangTien`, `tenLoaiSan`, `anhTheoLoaiSan`
- **Ngày & giờ:** `gioSangPhut`, `phutSangGio`, `taoDanhSachKhungGio`, `ngayHomNay`
- **Kiểm tra dữ liệu & lỗi:** `kiemTraHoSo`, `layThongBaoLoiAuth`

Lưu ý khi ghép trang mới:
- `khoiTaoMenu()` ẩn/hiện menu theo **6 `id` trực tiếp** (thay cho `data-khach`, `data-dang-nhap`, `data-admin` cũ):
  `#menu-dang-nhap`, `#menu-dang-ky`, `#menu-lich-cua-toi`, `#menu-tai-khoan`, `#menu-quan-ly-san`, `#nut-dang-xuat`.
- `kiemTraDangNhap(chiAdmin, khiHopLe)` dùng **callback** `khiHopLe(user, profile)` thay vì trả về `Promise`.

---

## Quy ước làm việc & Git

1. **Nhánh chung `main` + 3 nhánh riêng `minh`, `hiep`, `nghia`:**
   - Sau khi `git clone`, mỗi thành viên tạo nhánh riêng của mình (`git checkout -b minh` / `hiep` / `nghia`).
   - Code và commit trên nhánh riêng, sau đó tạo **Pull Request** gộp vào `main`.
2. **Không tự ý đổi tên trường Firestore** (`users`, `venues`, `bookings`, `bookingLocks`) vì `project15/firestore.rules` kiểm tra chính xác từng tên.
3. **File dùng chung `project15/js/app.js` và `project15/css/style.css`:** nhắn lên nhóm trước khi sửa để tránh xung đột.
4. **Quy ước commit:** ghi rõ tên thành viên ở đầu commit (ví dụ: `Minh: ...`, `Hiep: ...`, `Nghia: ...`).
