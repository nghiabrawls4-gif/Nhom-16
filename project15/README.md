# Dự án #15: Sân Bóng 247 — Hệ thống đặt lịch sân bóng trực tuyến

Website đặt lịch sân bóng đá **5, 7, 11 người** xây dựng theo mô hình web tĩnh nhiều trang, sử dụng HTML5, CSS3 (phẳng gọn, bo góc `4px`/`6px`, responsive `768px`), **Bootstrap 5.3.3** (CDN), JavaScript (ES Modules) và **Firebase SDK 11.6.1** (CDN: Authentication + Cloud Firestore).

> **Lưu ý quan trọng:** Mở thư mục `project15/` bằng **VS Code Live Server** hoặc HTTP server nội bộ (không mở trực tiếp bằng `file://`) để ES Modules hoạt động.

---

## 1. Tính năng chính & quy tắc nghiệp vụ

- **Xem & lọc sân (`index.html`, `venues.html`):** Tìm nhanh từ trang chủ, hiển thị 3 sân giá tốt nhất dạng hàng ngang; lọc theo loại sân (`5v5`, `7v7`, `11v1`), tên sân, sức chứa, giá tối đa, sắp xếp giá tăng/giảm và xóa bộ lọc.
- **Lịch trống thời gian thực (`venue-detail.html`):** Theo dõi `bookingLocks` bằng `onSnapshot` (tự hủy listener cũ khi đổi ngày hoặc rời trang).
- **Đặt lịch chống trùng giờ (`booking.html`, `js/booking-service.js`):**
  - Bắt buộc đăng nhập.
  - Chọn **1 đến 4 khung giờ liên tiếp** (mỗi khung 1 tiếng), không cho đặt khung giờ đã trôi qua.
  - Ghi đồng thời `bookings` và `bookingLocks` trong cùng `runTransaction` để chống đặt trùng (Race Condition).
- **Lịch đặt & hủy đơn (`my-bookings.html`):**
  - Người dùng xem/lọc trạng thái đơn của mình; `admin` có thêm chế độ xem toàn bộ đơn.
  - Hủy lịch trước giờ đá **ít nhất 2 tiếng** (bắt sự kiện bằng Event Delegation), chuyển `status` sang `"cancelled"` (giữ lịch sử) và xóa toàn bộ `bookingLocks` trong transaction để mở lại khung giờ ngay lập tức.
- **Quản trị sân cho Admin (`manage-venues.html`):** Thêm, sửa, bật/tắt, xóa sân và nạp nhanh **6 sân mẫu** bằng `writeBatch`.
- **Xác thực & bảo mật (`login.html`, `register.html`, `profile.html`, `firestore.rules`):**
  - Kiểm tra form bằng Regex + cờ `ok`: SĐT gồm 10 số bắt đầu bằng `03`, `05`, `07`, `08` hoặc `09` (`^0[35789]\d{8}$`); mật khẩu đăng ký tối thiểu **8 ký tự, gồm cả chữ và số**.
  - Chống XSS khi render HTML bằng hàm `chongXSS`.
  - Mọi tài khoản đăng ký mới luôn nhận `role: "user"`; `firestore.rules` chặn tự nâng quyền `admin` và chỉ cho người dùng sửa `fullName` + `phone` trong hồ sơ.

---

## 2. Cấu trúc thư mục

```text
project15/
├── assets/
│   └── pitches/
│       ├── anh-bia.webp       # Ảnh bìa trang chủ
│       ├── san-5.webp         # Ảnh sân 5 người
│       ├── san-7.webp         # Ảnh sân 7 người
│       └── san-11.webp        # Ảnh sân 11 người
├── css/
│   └── style.css              # CSS chung (:root, phẳng 4px/6px, @media 768px)
├── js/
│   ├── firebase.js            # Khởi tạo Firebase (auth, db) & kiểm tra daCauHinhFirebase
│   ├── app.js                 # 19 hàm dùng chung (điều hướng, auth, giờ, tiền, Regex, XSS)
│   ├── auth-service.js        # dangNhap, dangKyTaiKhoan
│   ├── venue-service.js       # layDanhSachSanHoatDong, layChiTietSan
│   ├── booking-service.js     # taoDonDatSan, huyDonDatSan (runTransaction)
│   ├── seed-data.js           # duLieuSanMau (6 sân), napDuLieuSanMau (writeBatch)
│   └── pages/
│       ├── index.js
│       ├── login.js
│       ├── register.js
│       ├── venues.js
│       ├── venue-detail.js
│       ├── booking.js
│       ├── my-bookings.js
│       ├── manage-venues.js
│       └── profile.js
├── index.html                 # Trang chủ
├── login.html                 # Đăng nhập
├── register.html              # Đăng ký
├── venues.html                # Danh sách & lọc sân
├── venue-detail.html          # Chi tiết sân & lịch trống realtime
├── booking.html               # Đặt sân (1–4 giờ liên tiếp)
├── my-bookings.html           # Lịch đặt & hủy đơn
├── manage-venues.html         # Quản lý sân (chỉ Admin)
├── profile.html               # Hồ sơ cá nhân & thống kê đơn
├── firestore.rules            # Luật bảo mật Firestore
└── README.md
```

---

## 3. Hướng dẫn chạy dự án

### Cách mở HTTP server nội bộ (chọn 1 trong 3)

- **VS Code Live Server (khuyên dùng):** mở file `project15/index.html` → bấm **Go Live** (hoặc chuột phải → **Open with Live Server**).
- **Dùng Node.js (`npx`):** chạy từ thư mục gốc repo:
  ```bash
  npx serve project15
  ```
- **Dùng Python:** chuyển đúng vào thư mục `project15` rồi chạy:
  ```bash
  cd project15
  python -m http.server 5500
  ```
  Sau đó mở trình duyệt tại `http://localhost:5500`.

### Chế độ 1: Xem mẫu (không cần cấu hình Firebase)

Khi `project15/js/firebase.js` vẫn còn giá trị mặc định `YOUR_...` (`daCauHinhFirebase === false`), ứng dụng tự động hiển thị thanh cảnh báo và dùng **6 sân mẫu** (`duLieuSanMau`) để xem trước giao diện tại:
- `index.html` (số sân & 3 sân giá tốt)
- `venues.html` (lọc và sắp xếp)
- `venue-detail.html` (chi tiết sân & khung giờ mẫu)

> Các trang cần xác thực/ghi dữ liệu (`login.html`, `register.html`, `booking.html`, `my-bookings.html`, `manage-venues.html`, `profile.html`) yêu cầu cấu hình Firebase thật.

### Chế độ 2: Chạy đầy đủ với Firebase thật

1. Tạo project trên **Firebase Console** và đăng ký một **Web App**.
2. Bật **Authentication → Sign-in method → Email/Password** và tạo **Firestore Database**.
3. Sao chép đối tượng `firebaseConfig` dán vào [js/firebase.js](js/firebase.js) (thay toàn bộ các giá trị `YOUR_...`).
4. Dán toàn bộ nội dung [firestore.rules](firestore.rules) vào mục **Firestore Database → Rules** rồi bấm **Publish**.
5. Mở dự án bằng HTTP server như hướng dẫn ở trên.
6. Đăng ký một tài khoản thường tại `register.html`. Để cấp quyền **Admin**, vào **Firestore Console → collection `users` → chọn document UID tương ứng → đổi `role` từ `"user"` thành `"admin"`**.
7. Đăng nhập bằng tài khoản Admin, vào `manage-venues.html` và bấm **Nạp 6 sân mẫu**.

---

## 4. Danh sách 9 trang & 6 file JS lõi

### 9 trang HTML

| Trang HTML | File JS riêng | Chức năng chính |
|---|---|---|
| `index.html` | `js/pages/index.js` | Tìm sân nhanh, đếm số sân đang mở và hiển thị 3 sân giá tốt dạng hàng ngang (`onSnapshot`). |
| `login.html` | `js/pages/login.js` | Đăng nhập Firebase Auth, kiểm tra email và mật khẩu bằng Regex + cờ `ok`. |
| `register.html` | `js/pages/register.js` | Đăng ký tài khoản mới và tạo `users/{uid}` với quyền mặc định `role: "user"`. |
| `venues.html` | `js/pages/venues.js` | Lọc theo loại sân (`5v5`/`7v7`/`11v1`), tên, sức chứa, giá tối đa và sắp xếp giá. |
| `venue-detail.html` | `js/pages/venue-detail.js` | Xem chi tiết cơ sở vật chất và theo dõi lịch trống theo thời gian thực (`onSnapshot`). |
| `booking.html` | `js/pages/booking.js` | Yêu cầu đăng nhập, chọn 1–4 giờ liên tiếp, tính tổng tiền bằng `reduce()` và đặt bằng `runTransaction`. |
| `my-bookings.html` | `js/pages/my-bookings.js` | Xem/lọc lịch đặt (Admin xem được tất cả đơn) và hủy lịch bằng Event Delegation. |
| `manage-venues.html` | `js/pages/manage-venues.js` | Chỉ dành cho `admin`: thêm, sửa, bật/tắt, xóa sân và nạp 6 sân mẫu. |
| `profile.html` | `js/pages/profile.js` | Sửa họ tên, số điện thoại (Regex + cờ `ok`) và thống kê số đơn bằng `reduce()`. |

### 6 file JS lõi trong `js/`

| File | Export chính | Vai trò |
|---|---|---|
| `js/firebase.js` | `firebaseConfig`, `daCauHinhFirebase`, `app`, `auth`, `db` | Khởi tạo Firebase SDK `11.6.1` và kiểm tra đã điền cấu hình thật chưa. |
| `js/app.js` | 19 hàm (`khoiTaoGiaoDien`, `yeuCauDangNhap`, `chongXSS`, `dinhDangTien`, `gioSangPhut`, `taoDanhSachKhungGio`, `kiemTraHoSo`, ...) | Điều hướng, phân quyền, đổi giờ, định dạng tiền, Regex và chống XSS. |
| `js/auth-service.js` | `dangNhap`, `dangKyTaiKhoan` | Gọi Firebase Auth và tạo document `users/{uid}` với `role: "user"`. |
| `js/venue-service.js` | `layDanhSachSanHoatDong`, `layChiTietSan` | Đọc danh sách sân đang mở hoặc chi tiết 1 sân từ `venues`. |
| `js/booking-service.js` | `taoDonDatSan`, `huyDonDatSan` | Đặt sân và hủy sân nguyên tử bằng `runTransaction` + `bookingLocks`. |
| `js/seed-data.js` | `duLieuSanMau`, `napDuLieuSanMau` | 6 sân bóng mẫu và hàm ghi hàng loạt bằng `writeBatch`. |

---

## 5. Cấu trúc Firestore & ràng buộc `firestore.rules`

> Không tự ý đổi tên trường vì `firestore.rules` kiểm tra chính xác từng khóa bằng `hasAll` và `hasOnly`.

| Collection | Document ID | Trường dữ liệu | Ràng buộc chính trong `firestore.rules` |
|---|---|---|---|
| `users` | `{uid}` (trùng Auth UID) | `fullName`, `phone`, `email`, `role`, `createdAt` | Tạo mới luôn là `role: "user"`; sửa chỉ được đổi `fullName` (2–60 ký tự) và `phone` (`^0[35789][0-9]{8}$`); cấm xóa. |
| `venues` | `{venueId}` | `name`, `pitchType` (`5v5`/`7v7`/`11v1`), `capacity`, `pricePerHour`, `openTime`, `closeTime`, `surface`, `lighting` (`Có`/`Không`), `amenities[]`, `isActive` | Mọi người đọc sân `isActive == true`; chỉ `admin` được thêm/sửa/xóa. `openTime` tròn giờ `00:00`–`23:00`, `closeTime` tối đa `24:00`. |
| `bookings` | `{bookingId}` | Khi tạo (11 trường): `userId`, `venueId`, `venueName`, `date`, `slots[]`, `startMin`, `endMin`, `totalPrice`, `status`, `lockIds[]`, `createdAt`.<br>Khi hủy: thêm `cancelledAt`, đổi `status` thành `"cancelled"`. | Chỉ chủ đơn hoặc `admin` được đọc/hủy; cấm xóa để giữ lịch sử; `totalPrice` phải khớp `pricePerHour * slots.size()`. |
| `bookingLocks` | `{venueId}__{date}__{slot}` | `venueId`, `date`, `slot`, `bookingId` | Công khai đọc để hiện lịch trống; chỉ được tạo/xóa kèm transaction đặt/hủy đơn hợp lệ; cấm cập nhật trực tiếp. |

---

## 6. 6 kịch bản kiểm thử nhanh

1. **Đăng ký & phân quyền:** Đăng ký tài khoản mới, kiểm tra trên Firestore `role` là `"user"` (không thể tự đổi thành `"admin"`).
2. **Quản trị Admin:** Đăng nhập bằng tài khoản `admin`, vào `manage-venues.html` nạp 6 sân mẫu và thử sửa/tắt/bật 1 sân.
3. **Tìm kiếm & lọc:** Từ `index.html` tìm nhanh sang `venues.html`, lọc theo loại sân (`5v5`, `7v7`, `11v1`), sức chứa, giá tối đa và sắp xếp giá.
4. **Chống trùng giờ (2 tab):** Mở 2 tab cùng chọn 1 sân, 1 ngày, 1 khung giờ ở `booking.html` và bấm đặt gần như cùng lúc: chỉ 1 đơn thành công, tab còn lại báo khung giờ đã có người đặt.
5. **Hủy đơn mở khóa:** Vào `my-bookings.html` hủy 1 đơn còn cách giờ đá trên 2 tiếng (`status` đổi sang `"cancelled"`, khung giờ ở `venue-detail.html` mở lại màu xanh). Thử đơn dưới 2 tiếng: nút hủy bị khóa.
6. **Responsive `768px`:** Thu nhỏ cửa sổ `<= 768px`, kiểm tra nút `Menu` đóng/mở gọn, ảnh không méo, lưới khung giờ xếp 2 cột và không tràn ngang.

---

## 7. Nhóm thực hiện

Dự án được thực hiện bởi nhóm 3 thành viên (**Minh**, **Hiệp**, **Nghĩa**). Xem chi tiết sơ đồ kiến trúc, phân công file và quy trình Git tại [../docs/tong-quan-va-phan-cong-project15.md](../docs/tong-quan-va-phan-cong-project15.md) (bản in: [PDF](../docs/tong-quan-va-phan-cong-project15.pdf)).
