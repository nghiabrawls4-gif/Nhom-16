# Tổng quan & Phân công Dự án #15 (Sân Bóng 247)

Tài liệu tổng quan và phân công công việc cho nhóm 3 thành viên (**Minh**, **Hiệp**, **Nghĩa**) thực hiện dự án lớn môn học: Dự án #15 (Sân Bóng 247).

## 1. Tổng quan dự án

- **Tên hệ thống:** Sân Bóng 247 (Đặt lịch sân bóng đá trực tuyến 5, 7, 11 người).
- **Công nghệ:** HTML5, CSS3 (phẳng gọn, bo góc `4px` và `6px`, responsive `768px`), Bootstrap 5.3, JavaScript cơ bản (ES Modules), Firebase Auth và Cloud Firestore.
- **Quy mô:** `9` trang HTML, `1` file CSS chung, `6` file JS lõi, `9` file JS riêng cho từng trang, `4` ảnh `.webp`, `4` collection Firestore (`users`, `venues`, `bookings`, `bookingLocks`) và `1` file `firestore.rules`.
- **Cách chạy:** Mở thư mục `project15/` bằng **Live Server** (VS Code) hoặc HTTP server, không mở trực tiếp bằng `file://`.

## 2. Sơ đồ kiến trúc 4 tầng

```mermaid
flowchart TD
    subgraph T1["Tầng 1: Giao diện HTML & Ảnh (.webp)"]
        H1["index.html"]
        H2["login.html / register.html"]
        H3["venues.html"]
        H4["venue-detail.html"]
        H5["booking.html"]
        H6["my-bookings.html"]
        H7["manage-venues.html"]
        H8["profile.html"]
        IMG["assets/pitches/: anh-bia, san-5, san-7, san-11 (.webp)"]
    end

    subgraph T2["Tầng 2: Giao diện CSS"]
        BS["Bootstrap 5.3 CDN"]
        CSS["css/style.css (:root, phẳng, 4px/6px, @media 768px)"]
    end

    subgraph T3["Tầng 3: Xử lý JavaScript (ES Modules)"]
        PJS["js/pages/*.js (9 file riêng cho từng trang)"]
        APP["js/app.js (19 hàm dùng chung)"]
        AUTH_S["js/auth-service.js"]
        VEN_S["js/venue-service.js"]
        BOOK_S["js/booking-service.js"]
        SEED["js/seed-data.js (6 sân mẫu)"]
        FB["js/firebase.js (auth, db)"]
    end

    subgraph T4["Tầng 4: Backend Firebase"]
        FA["Firebase Auth (Email / Password)"]
        DB1["users/{uid}"]
        DB2["venues/{id}"]
        DB3["bookings/{id}"]
        DB4["bookingLocks/{venueId__date__slot}"]
        RULES["firestore.rules (bảo vệ trên server)"]
    end

    T1 --> T2
    H1 --> PJS
    H2 --> PJS
    H3 --> PJS
    H4 --> PJS
    H5 --> PJS
    H6 --> PJS
    H7 --> PJS
    H8 --> PJS
    IMG -.-> H1
    IMG -.-> H4
    PJS --> APP
    PJS --> AUTH_S
    PJS --> VEN_S
    PJS --> BOOK_S
    PJS --> SEED
    APP --> FB
    AUTH_S --> FB
    VEN_S --> FB
    BOOK_S --> FB
    SEED --> FB
    FB --> FA
    FB --> RULES
    RULES --> DB1
    RULES --> DB2
    RULES --> DB3
    RULES --> DB4
```

## 3. Sơ đồ luồng sử dụng giữa 9 trang

```mermaid
flowchart LR
    IDX["index.html (Trang chủ)"] --> VEN["venues.html (Danh sách & lọc)"]
    VEN --> DET["venue-detail.html (Chi tiết & lịch realtime)"]
    DET --> BOOK["booking.html (Đặt 1 đến 4 giờ)"]
    BOOK --> MYB["my-bookings.html (Lịch đặt & hủy đơn)"]

    LOG["login.html (Đăng nhập)"] --> IDX
    REG["register.html (Đăng ký)"] --> IDX
    LOG --> BOOK
    LOG --> PRO["profile.html (Hồ sơ & thống kê)"]
    LOG --> MNG["manage-venues.html (Admin CRUD sân)"]
    PRO --> MYB
```

## 4. Sơ đồ đặt sân chống trùng giờ & hủy đơn mở khóa

```mermaid
sequenceDiagram
    participant U as Người dùng (Trình duyệt)
    participant B as booking-service.js
    participant R as firestore.rules
    participant DB as Firestore

    Note over U,DB: Luồng đặt sân (taoDonDatSan)
    U->>B: Chọn sân, ngày và 1 đến 4 khung giờ liên tiếp
    B->>DB: runTransaction: Đọc venues/{id} và toàn bộ bookingLocks
    DB-->>B: Trả trạng thái sân và các lock hiện tại
    B->>B: Kiểm tra còn trống, đang mở cửa và tính totalPrice
    B->>R: Gửi yêu cầu ghi bookings + bookingLocks cùng lúc
    R->>DB: Xác thực owner, giá đúng và lock chưa tồn tại
    DB-->>U: Commit thành công (hoặc rollback toàn bộ nếu trùng giờ)

    Note over U,DB: Luồng hủy đơn (huyDonDatSan)
    U->>B: Bấm nút Hủy lịch (Event Delegation)
    B->>DB: runTransaction: Đọc bookings/{id} và lockIds
    B->>B: Kiểm tra quyền chủ đơn/admin và trước giờ đá >= 2 tiếng
    B->>R: Đổi status sang cancelled và xóa toàn bộ lock
    R->>DB: Kiểm tra get() và getAfter() khớp nhau
    DB-->>U: Mở lại khung giờ cho người khác đặt
```

## 5. Bảng tra cứu kỹ thuật

### Bảng 9 trang (HTML, CSS, JS, Firebase)

| # | Trang HTML | Class CSS chính | File JS riêng | Module lõi & Firebase dùng tới | Chức năng chính |
|---|---|---|---|---|---|
| 1 | `index.html` | `.dau-trang`, `.dau-trang-chu`, `.the-san-ngang`, `.anh-san-lon` | `js/pages/index.js` | `app.js`, `firebase.js`, `onSnapshot` (`venues`) | Tìm sân nhanh, đếm số sân đang mở và hiển thị 3 sân giá tốt nhất dạng hàng ngang. |
| 2 | `login.html` | `.khung-trang`, `.khung-form-giua`, `.loi-nhap`, `.o-loi` | `js/pages/login.js` | `app.js`, `auth-service.js` (`dangNhap`) | Đăng nhập Firebase Auth, kiểm tra email và mật khẩu bằng Regex + cờ `ok`. |
| 3 | `register.html` | `.khung-trang`, `.khung-form-giua`, `.loi-nhap`, `.o-loi` | `js/pages/register.js` | `app.js`, `auth-service.js` (`dangKyTaiKhoan`) | Đăng ký tài khoản mới và tạo hồ sơ `users/{uid}` với quyền mặc định `user`. |
| 4 | `venues.html` | `.khung-trang`, `.the-san`, `.anh-san`, `.gia-san` | `js/pages/venues.js` | `app.js`, `venue-service.js` (`layDanhSachSanHoatDong`) | Lọc theo loại sân (`5v5`/`7v7`/`11v1`), tên, sức chứa, giá tối đa và sắp xếp giá. |
| 5 | `venue-detail.html` | `.anh-san-lon`, `.luoi-khung-gio`, `.o-gio`, `.phieu-dat-san` | `js/pages/venue-detail.js` | `app.js`, `venue-service.js`, `onSnapshot` (`bookingLocks`) | Xem chi tiết cơ sở vật chất và theo dõi lịch trống theo thời gian thực. |
| 6 | `booking.html` | `.luoi-khung-gio`, `.o-gio-chon`, `.phieu-dat-san`, `.tong-tien-phieu` | `js/pages/booking.js` | `app.js`, `venue-service.js`, `booking-service.js` (`taoDonDatSan`) | Yêu cầu đăng nhập, chọn 1 đến 4 giờ liên tiếp, tính tổng tiền bằng `reduce()` và đặt bằng transaction. |
| 7 | `my-bookings.html` | `.the-don`, `.nhan-trang-thai`, `.btn-do` | `js/pages/my-bookings.js` | `app.js`, `booking-service.js` (`huyDonDatSan`) | Xem lịch đã đặt (admin xem được tất cả đơn), lọc trạng thái và hủy lịch bằng Event Delegation. |
| 8 | `manage-venues.html` | `.khung-trang`, `.the-don`, `.nhan-trang-thai`, `.btn-do` | `js/pages/manage-venues.js` | `app.js`, `seed-data.js` (`napDuLieuSanMau`), `onSnapshot` | Chỉ dành cho `admin`: thêm, sửa, bật/tắt, xóa sân và nạp nhanh 6 sân mẫu. |
| 9 | `profile.html` | `.khung-trang`, `.dong-phieu`, `.loi-nhap`, `.o-loi` | `js/pages/profile.js` | `app.js`, `firebase.js` (`updateDoc`, `getDocs`) | Sửa họ tên và số điện thoại (Regex + cờ `ok`), hiển thị thống kê đơn bằng `reduce()`. |

### Bảng 6 file JS lõi trong `project15/js/`

| File | Hàm / Biến xuất (`export`) | Nhiệm vụ |
|---|---|---|
| `js/firebase.js` | `firebaseConfig`, `daCauHinhFirebase`, `app`, `auth`, `db` | Khởi tạo kết nối Firebase và kiểm tra xem đã điền cấu hình thật chưa. |
| `js/app.js` | 19 hàm (`khoiTaoGiaoDien`, `yeuCauDangNhap`, `chongXSS`, `dinhDangTien`, `anhTheoLoaiSan`, `gioSangPhut`, `coTrungGio`, `taoDanhSachKhungGio`, `kiemTraHoSo`, ...) | Chứa toàn bộ hàm dùng chung về điều hướng, phân quyền, đổi giờ, định dạng tiền, Regex và chống XSS. |
| `js/auth-service.js` | `dangNhap`, `dangKyTaiKhoan` | Gọi Firebase Auth đăng nhập/đăng ký và tạo document `users/{uid}` với `role: "user"`. |
| `js/venue-service.js` | `layDanhSachSanHoatDong`, `layChiTietSan` | Đọc danh sách sân đang mở hoặc chi tiết 1 sân từ collection `venues`. |
| `js/booking-service.js` | `taoDonDatSan`, `huyDonDatSan` | Xử lý đặt sân và hủy sân nguyên tử bằng `runTransaction` kết hợp `bookingLocks`. |
| `js/seed-data.js` | `duLieuSanMau`, `napDuLieuSanMau` | Dữ liệu 6 sân bóng mẫu và hàm ghi hàng loạt bằng `writeBatch`. |

### Bảng 4 collection Firestore

| Collection | Document ID | Trường dữ liệu chính | Quyền trong `firestore.rules` |
|---|---|---|---|
| `users` | `{uid}` (trùng Auth UID) | `fullName`, `phone`, `email`, `role`, `createdAt` | Tạo mới luôn là `user`; sửa chỉ được đổi `fullName` và `phone`. |
| `venues` | `{venueId}` | `name`, `pitchType` (`5v5`/`7v7`/`11v1`), `capacity`, `pricePerHour`, `openTime`, `closeTime`, `surface`, `lighting` (`Có`/`Không`), `amenities[]`, `isActive` | Mọi người đọc sân đang hoạt động; chỉ `admin` được thêm, sửa, xóa. |
| `bookings` | `{bookingId}` | `userId`, `venueId`, `venueName`, `date`, `slots[]`, `startMin`, `endMin`, `totalPrice`, `status`, `lockIds[]`, `createdAt`, `cancelledAt` | Chỉ chủ đơn hoặc `admin` được đọc/hủy; cấm xóa để giữ lịch sử. |
| `bookingLocks` | `{venueId}__{date}__{slot}` | `venueId`, `date`, `slot`, `bookingId` | Công khai đọc để hiện lịch trống; chỉ tạo/xóa kèm giao dịch đặt/hủy hợp lệ. |

## 6. Phân công công việc cho nhóm (Minh, Hiệp, Nghĩa)

| Thành viên | Mảng phụ trách | File chính | Việc trọng tâm |
|---|---|---|---|
| **Minh** | Giao diện chung & Trang công khai | `css/style.css`, ảnh `.webp`, `index.html`, `venues.html`, `venue-service.js` | Chốt giao diện phẳng gọn, responsive `768px`, tìm nhanh và lọc/sắp xếp sân. |
| **Hiệp** | Tài khoản, Hồ sơ & Quản trị Admin | `firebase.js`, `auth-service.js`, `login.html`, `register.html`, `profile.html`, `manage-venues.html`, `seed-data.js` | Cài Firebase, đăng ký/đăng nhập, sửa hồ sơ Regex, quản lý sân Admin và nạp 6 sân mẫu. |
| **Nghĩa** | Lịch Realtime, Đặt/Hủy & Rules | `venue-detail.html`, `booking.html`, `my-bookings.html`, `booking-service.js`, `firestore.rules` | Lịch trống realtime `onSnapshot`, đặt sân chống trùng `runTransaction`, hủy đơn và publish Rules. |

Chia theo 3 mảng nghiệp vụ tách biệt để **ít sửa trùng file nhất**:

```mermaid
flowchart TD
    ROOT["Dự án #15: Sân Bóng 247 (9 trang HTML)"]

    subgraph MINH["Minh: Giao diện chung & Trang công khai"]
        A1["css/style.css & assets/pitches/*.webp"]
        A2["index.html + js/pages/index.js"]
        A3["venues.html + js/pages/venues.js"]
        A4["js/venue-service.js"]
    end

    subgraph HIEP["Hiệp: Tài khoản, Hồ sơ & Quản trị Admin"]
        B1["js/firebase.js & js/auth-service.js"]
        B2["login.html + register.html + JS"]
        B3["profile.html + js/pages/profile.js"]
        B4["manage-venues.html + JS + js/seed-data.js"]
    end

    subgraph NGHIA["Nghĩa: Lịch Realtime, Đặt/Hủy & Rules"]
        C1["venue-detail.html + js/pages/venue-detail.js"]
        C2["booking.html + js/pages/booking.js"]
        C3["my-bookings.html + js/pages/my-bookings.js"]
        C4["js/booking-service.js & firestore.rules"]
    end

    APP["File dùng chung: js/app.js (chia 3 nhóm hàm)"]

    ROOT --> MINH
    ROOT --> HIEP
    ROOT --> NGHIA
    MINH --> APP
    HIEP --> APP
    NGHIA --> APP
```

### Minh: Giao diện chung & Trang công khai (Trang chủ, Danh sách sân)
- **File sở hữu:**
  - `project15/css/style.css`, `project15/assets/pitches/` (`anh-bia.webp`, `san-5.webp`, `san-7.webp`, `san-11.webp`)
  - `project15/index.html` và `project15/js/pages/index.js`
  - `project15/venues.html` và `project15/js/pages/venues.js`
  - `project15/js/venue-service.js`
  - Nhóm hàm hiển thị trong `js/app.js`: `chongXSS`, `dinhDangTien`, `tenLoaiSan`, `anhTheoLoaiSan`, `hienThongBao`
- **Việc cần làm:**
  - [ ] Kiểm tra dung lượng ảnh sân bóng và căn chỉnh hiển thị trên máy tính, điện thoại (`768px`).
  - [ ] Chốt thanh điều hướng `<header class="dau-trang">`, màu sắc `:root` và footer chung cho cả nhóm dùng đồng bộ.
  - [ ] Hoàn thiện `index.html`: tìm sân nhanh chuyển sang `venues.html`, đếm số sân đang hoạt động và hiển thị 3 sân nổi bật dạng hàng ngang (`.the-san-ngang`).
  - [ ] Hoàn thiện `venues.html`: lọc theo loại sân (`5v5`, `7v7`, `11v1`), tên sân, sức chứa, giá tối đa, sắp xếp giá và nút xóa bộ lọc.
- **Xong khi:** ảnh hiển thị rõ nét không méo, lọc và sắp xếp đúng trên mọi điều kiện, giao diện không tràn ngang trên điện thoại.

### Hiệp: Tài khoản, Hồ sơ & Quản trị Admin
- **File sở hữu:**
  - `project15/js/firebase.js`, `project15/js/auth-service.js`, `project15/js/seed-data.js`
  - `project15/login.html` và `project15/js/pages/login.js`
  - `project15/register.html` và `project15/js/pages/register.js`
  - `project15/profile.html` và `project15/js/pages/profile.js`
  - `project15/manage-venues.html` và `project15/js/pages/manage-venues.js`
  - Nhóm hàm Auth & kiểm tra form trong `js/app.js`: `khoiTaoGiaoDien`, `yeuCauDangNhap`, `hienLoiO`, `kiemTraHoSo`, `layThongBaoLoiAuth`, `layTrangTiepTheo`
- **Việc cần làm:**
  - [ ] Tạo Firebase project, bật **Authentication (Email/Password)** và **Firestore Database**, dán `firebaseConfig` thật vào `js/firebase.js`.
  - [ ] Kiểm thử đăng ký (`role` luôn là `"user"`), đăng nhập, đăng xuất và chặn truy cập trang cần đăng nhập/admin.
  - [ ] Kiểm thử sửa họ tên và số điện thoại ở `profile.html` (Regex 10 số, không cho sửa `email`/`role`) và thống kê số đơn bằng `reduce()`.
  - [ ] Nâng quyền 1 tài khoản thành `"admin"` trên Firebase Console, vào `manage-venues.html` bấm **Nạp 6 sân mẫu**, test thêm/sửa/bật-tắt/xóa sân.
- **Xong khi:** cả nhóm có thể đăng ký tài khoản thường, có 1 tài khoản admin, và Firestore đã có sẵn 6 sân mẫu.

### Nghĩa: Lịch trống Realtime, Đặt sân Transaction, Hủy đơn & Rules
- **File sở hữu:**
  - `project15/venue-detail.html` và `project15/js/pages/venue-detail.js`
  - `project15/booking.html` và `project15/js/pages/booking.js`
  - `project15/my-bookings.html` và `project15/js/pages/my-bookings.js`
  - `project15/js/booking-service.js`
  - `project15/firestore.rules`
  - Nhóm hàm xử lý giờ trong `js/app.js`: `gioSangPhut`, `slotSangPhut`, `phutSangSlot`, `phutSangGio`, `coTrungGio`, `taoDanhSachKhungGio`, `kiemTraNgayHopLe`, `ngayHomNay`
- **Việc cần làm:**
  - [ ] Dán nội dung `project15/firestore.rules` vào mục **Firestore Rules** trên Firebase Console rồi bấm **Publish**.
  - [ ] Hoàn thiện `venue-detail.html`: hiển thị thông tin sân và theo dõi `bookingLocks` realtime bằng `onSnapshot` (hủy listener cũ khi đổi ngày).
  - [ ] Hoàn thiện `booking.html`: chỉ cho chọn tối đa 4 giờ liên tiếp, tính tổng tiền bằng `reduce()` và tạo `bookings` + `bookingLocks` bằng `runTransaction`.
  - [ ] Hoàn thiện `my-bookings.html`: lọc trạng thái đơn, chế độ xem tất cả đơn cho admin, hủy lịch trước giờ đá ít nhất 2 tiếng bằng Event Delegation (`closest` + `data-id`) và xóa lock trong transaction.
- **Xong khi:** đặt 1 giờ ở tab A thì tab B tự đổi sang "Đã đặt"; 2 tab bấm đặt cùng 1 giờ chỉ 1 tab thành công; hủy đơn thì khung giờ mở lại ngay.

## 7. Lộ trình 4 chặng, 6 kịch bản test & Phân vai trình bày

### 4 chặng thực hiện
1. **Chặng 1 (Khởi động):** Hiệp tạo Firebase + dán config vào `js/firebase.js`, Nghĩa publish `firestore.rules`, Minh chốt giao diện `css/style.css` và thanh điều hướng chung.
2. **Chặng 2 (Làm song song):** Minh, Hiệp, Nghĩa làm và tự kiểm tra riêng các trang thuộc mảng của mình theo checklist mục 6.
3. **Chặng 3 (Ghép nối & Kiểm thử chung):** Chạy đủ 6 kịch bản kiểm thử bên dưới.
4. **Chặng 4 (Chuẩn bị báo cáo dự án lớn):** Mỗi thành viên nắm chắc phần code mình phụ trách và chạy thử lại luồng demo của mình trước khi thuyết trình.

### 6 kịch bản kiểm thử bắt buộc trước khi nộp
1. Đăng ký tài khoản mới và kiểm tra trên Firestore chắc chắn `role` là `"user"` (không thể tự đổi thành `"admin"`).
2. Đăng nhập bằng tài khoản `admin`, vào `manage-venues.html` nạp 6 sân mẫu và thử sửa/tắt/bật 1 sân.
3. Vào `index.html` tìm nhanh sang `venues.html`, lọc theo loại sân (`5v5`, `7v7`, `11v1`), sức chứa, giá tối đa và sắp xếp giá.
4. Mở 2 tab trình duyệt cùng chọn 1 sân, 1 ngày, 1 khung giờ ở `booking.html` và bấm xác nhận gần như cùng lúc: chỉ 1 đơn thành công, tab còn lại báo khung giờ đã có người đặt.
5. Vào `my-bookings.html` hủy 1 đơn còn cách giờ đá trên 2 tiếng: đơn đổi sang `cancelled`, khung giờ ở `venue-detail.html` tự mở lại màu xanh. Thử đơn dưới 2 tiếng: nút hủy bị khóa.
6. Thu nhỏ cửa sổ trình duyệt xuống `<= 768px`: kiểm tra nút `Menu` đóng/mở gọn, ảnh không méo, lưới khung giờ xếp 2 cột và không bị thanh cuộn ngang.

### Phân vai demo khi báo cáo dự án lớn
- **Minh:** Demo `index.html`, `venues.html` (lọc/sắp xếp/responsive `768px`, `object-fit: cover`, `chongXSS`).
- **Hiệp:** Demo `register.html`, `login.html`, `profile.html` (Regex + cờ `ok`), `manage-venues.html` (phân quyền `admin`, nạp 6 sân mẫu).
- **Nghĩa:** Demo `venue-detail.html` (`onSnapshot` realtime), `booking.html` (test 2 tab chống trùng giờ bằng `runTransaction` + `bookingLocks`), `my-bookings.html` (Event Delegation hủy đơn), giải thích `firestore.rules`.

## 8. Quy ước làm việc chung tránh xung đột code

- **Không tự ý đổi tên trường Firestore** (`fullName`, `phone`, `email`, `role`, `pitchType`, `capacity`, `pricePerHour`, `openTime`, `closeTime`, `surface`, `lighting`, `amenities`, `isActive`, `userId`, `venueId`, `venueName`, `date`, `slots`, `startMin`, `endMin`, `totalPrice`, `status`, `lockIds`, `createdAt`, `cancelledAt`, `slot`, `bookingId`) vì `firestore.rules` kiểm tra chính xác từng tên này.
- **Giữ phong cách code đồng nhất:** HTML cơ bản, CSS phẳng bo góc `4px` và `6px`, JS dùng `function`, `if/else`, vòng lặp `for`, `document.getElementById`, comment 1 dòng tiếng Việt giải thích khối.
- **File dùng chung `js/app.js`:** chỉ sửa đúng nhóm hàm của mình và nhắn lên nhóm trước khi lưu/gửi code để 2 bạn còn lại không bị ghi đè.

## 9. Quy trình làm việc với Git (nhánh chung `main` và 3 nhánh riêng)

Cả nhóm dùng 1 nhánh chung `main` (chỉ chứa code đã chạy ổn định) và 3 nhánh riêng `minh`, `hiep`, `nghia` để làm việc song song không bị chặn khi đẩy code.

```mermaid
flowchart LR
    M1["main (bản gốc ban đầu)"] --> BM["nhánh minh"]
    M1 --> BH["nhánh hiep"]
    M1 --> BN["nhánh nghia"]

    BM --> PR1["Pull Request"]
    BH --> PR2["Pull Request"]
    BN --> PR3["Pull Request"]

    PR1 --> M2["main (bản gộp hoàn chỉnh)"]
    PR2 --> M2
    PR3 --> M2
```

### Bước 1: Tải dự án và tạo nhánh riêng (chỉ làm 1 lần đầu)

1. Tải repo của nhóm về máy:
   ```bash
   git clone <link-repo-github-cua-nhom>
   cd <ten-thu-muc-repo>
   ```
2. Tạo và chuyển sang nhánh riêng của từng thành viên:
   - Minh chạy:
     ```bash
     git checkout -b minh
     git push -u origin minh
     ```
   - Hiệp chạy:
     ```bash
     git checkout -b hiep
     git push -u origin hiep
     ```
   - Nghĩa chạy:
     ```bash
     git checkout -b nghia
     git push -u origin nghia
     ```

### Bước 2: Quy trình lưu và đẩy code hằng ngày trên nhánh riêng

Trước khi code, kiểm tra chắc chắn đang đứng đúng nhánh của mình (dấu `*` nằm trước tên nhánh):

```bash
git branch
```

Nếu đang ở nhánh khác (ví dụ `main`), chuyển về nhánh riêng (thay `<ten-nhanh>` bằng `minh`, `hiep` hoặc `nghia`):

```bash
git checkout <ten-nhanh>
```

Sau khi sửa xong file thuộc phần mình phụ trách, chạy lần lượt 3 lệnh sau:

```bash
# 1. Xem các file vừa thay đổi
git status

# 2. Đưa file dự án vào vùng chuẩn bị lưu
git add project15/ docs/

# 3. Lưu lại phiên bản kèm tên người làm và nội dung sửa
git commit -m "Nghia: cap nhat trang dat san va huy lich"

# 4. Đẩy lên nhánh riêng trên GitHub
git push
```

### Bước 3: Lấy code mới nhất từ nhánh chung `main` về nhánh riêng

Mỗi khi có thành viên vừa gộp code mới vào `main` (ví dụ Hiệp vừa cập nhật `firebaseConfig` hoặc Minh vừa sửa `css/style.css`), kéo về nhánh riêng của mình bằng 4 lệnh:

```bash
# 1. Chuyển sang nhánh main và kéo bản mới nhất về
git checkout main
git pull origin main

# 2. Quay lại nhánh riêng và gộp phần mới từ main vào
git checkout <ten-nhanh>
git merge main
```

### Bước 4: Gộp code từ nhánh riêng vào `main` (Pull Request trên GitHub)

1. Đẩy hết code mới nhất lên nhánh riêng (`git push`).
2. Mở trang repo trên GitHub → chọn tab **Pull requests** → bấm **New pull request**.
3. Chọn **base: `main`** ← **compare: `<ten-nhanh>`** (ví dụ `minh`, `hiep` hoặc `nghia`).
4. Kiểm tra danh sách file thay đổi, đặt tiêu đề ngắn gọn rồi bấm **Create pull request** → **Merge pull request** → **Confirm merge**.
5. Nhắn lên nhóm báo đã gộp vào `main` để 2 thành viên còn lại chạy **Bước 3** cập nhật về máy.

### Cách xử lý nhanh nếu lỡ bị xung đột (conflict)

Xung đột chỉ xảy ra khi 2 người sửa cùng một dòng trong cùng 1 file (thường là `js/app.js` hoặc `css/style.css`). Khi lệnh `git merge main` báo conflict:

1. Mở file báo đỏ trong VS Code, phía trên đoạn trùng sẽ có các nút:
   - **Accept Current Change:** giữ đoạn code trên nhánh của mình.
   - **Accept Incoming Change:** lấy đoạn code mới từ `main`.
   - **Accept Both Changes:** giữ cả hai đoạn (thường dùng khi 2 người thêm 2 hàm khác nhau vào `js/app.js`).
2. Bấm chọn phương án đúng, kiểm tra code chạy bình thường rồi lưu file.
3. Hoàn tất gộp và đẩy lên:
   ```bash
   git add project15/
   git commit -m "Gop code moi tu main"
   git push
   ```

### 3 nguyên tắc Git chung của nhóm

- Không code trực tiếp trên nhánh `main`; luôn làm trên nhánh riêng (`minh`, `hiep`, `nghia`) rồi gộp qua Pull Request.
- Chỉ sửa các file nằm trong danh sách phụ trách ở mục 6; trước khi sửa `js/app.js` hoặc `css/style.css` thì báo 1 câu trên nhóm.
- Ghi rõ tên mình ở đầu nội dung commit (ví dụ `Minh: ...`, `Hiep: ...`, `Nghia: ...`) để dễ tra lịch sử.
