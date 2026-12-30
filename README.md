# Dự án #15: Sân Bóng 247 — Hệ thống đặt lịch sân bóng đá trực tuyến

Repository lưu trữ mã nguồn **Dự án #15 (Sân Bóng 247)** và tài liệu phân công của nhóm 3 thành viên (**Minh**, **Hiệp**, **Nghĩa**).

---

## Cấu trúc repository

```text
Nhom-16/
├── project15/          # Mã nguồn ứng dụng Sân Bóng 247 (9 trang HTML + Firebase)
│   ├── assets/pitches/ # Ảnh sân (.webp)
│   ├── css/            # Giao diện chung (style.css)
│   ├── js/             # 6 file JS lõi & 9 file js/pages/*.js
│   └── README.md       # Hướng dẫn kỹ thuật & chạy dự án
├── docs/               # Đề cương, sơ đồ kiến trúc và tài liệu phân công nhóm
└── README.md
```

### Tài liệu chính

- **Hướng dẫn kỹ thuật Dự án #15:** [project15/README.md](project15/README.md)
- **Tổng quan & phân công nhóm (Markdown):** [docs/tong-quan-va-phan-cong-project15.md](docs/tong-quan-va-phan-cong-project15.md)
- **Tổng quan & phân công nhóm (PDF):** [docs/tong-quan-va-phan-cong-project15.pdf](docs/tong-quan-va-phan-cong-project15.pdf)
- **Sơ đồ tổng quan hệ thống:** [docs/so-do-tong-quan-project15.md](docs/so-do-tong-quan-project15.md)

---

## Phân công nhóm (Minh, Hiệp, Nghĩa)

| Thành viên | Nhánh Git | Mảng phụ trách | File chính |
|---|---|---|---|
| **Minh** | `minh` | Giao diện chung & Trang công khai | `css/style.css`, `assets/pitches/*.webp`, `index.html`, `venues.html`, `js/venue-service.js`, `js/pages/index.js`, `js/pages/venues.js` |
| **Hiệp** | `hiep` | Tài khoản, Hồ sơ & Quản trị Admin | `js/firebase.js`, `js/auth-service.js`, `js/seed-data.js`, `login.html`, `register.html`, `profile.html`, `manage-venues.html`, `js/pages/login.js`, `register.js`, `profile.js`, `manage-venues.js` |
| **Nghĩa** | `nghia` | Lịch Realtime, Đặt/Hủy & Rules | `venue-detail.html`, `booking.html`, `my-bookings.html`, `js/booking-service.js`, `firestore.rules`, `js/pages/venue-detail.js`, `booking.js`, `my-bookings.js` |

---

## Quy ước làm việc & Git

1. **Nhánh chung `main` + 3 nhánh riêng `minh`, `hiep`, `nghia`:**
   - Sau khi `git clone`, mỗi thành viên tạo nhánh riêng của mình (`git checkout -b minh` / `hiep` / `nghia`).
   - Code và commit trên nhánh riêng, sau đó tạo **Pull Request** gộp vào `main`.
2. **Không tự ý đổi tên trường Firestore** (`users`, `venues`, `bookings`, `bookingLocks`) vì `project15/firestore.rules` kiểm tra chính xác từng tên.
3. **File dùng chung `project15/js/app.js` và `project15/css/style.css`:** nhắn lên nhóm trước khi sửa để tránh xung đột.
4. **Quy ước commit:** ghi rõ tên thành viên ở đầu commit (ví dụ: `Minh: ...`, `Hiep: ...`, `Nghia: ...`).
