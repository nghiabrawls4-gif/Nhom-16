// Các hàm dùng chung cho toàn bộ trang web Sân Bóng 247
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { auth, db, daCauHinhFirebase } from "./firebase.js";

// Danh sách trang hợp lệ khi chuyển hướng sau đăng nhập
const cacTrangHopLe = [
  "index.html",
  "venues.html",
  "venue-detail.html",
  "booking.html",
  "my-bookings.html",
  "manage-venues.html",
  "profile.html"
];

// Hiển thị thông báo trạng thái (loai: "" | "thanh-cong" | "that-bai")
export function hienThongBao(phanTu, noiDung, loai = "") {
  if (!phanTu) return;
  phanTu.textContent = noiDung;
  phanTu.classList.remove("thanh-cong", "that-bai");
  if (loai === "thanh-cong" || loai === "that-bai") {
    phanTu.classList.add(loai);
  }
}

// Hiển thị hoặc xóa thông báo lỗi ngay dưới ô nhập
export function hienLoiO(oNhap, theLoi, noiDung) {
  if (theLoi) {
    theLoi.textContent = noiDung;
  }
  if (oNhap) {
    if (noiDung) {
      oNhap.classList.add("o-loi");
    } else {
      oNhap.classList.remove("o-loi");
    }
  }
}

// Làm sạch chuỗi trước khi chèn vào innerHTML để tránh lỗi XSS
export function chongXSS(giaTri) {
  let chuoi = "";
  if (giaTri !== null && giaTri !== undefined) {
    chuoi = String(giaTri);
  }
  return chuoi
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Định dạng tiền Việt Nam (ví dụ: 350.000 ₫)
export function dinhDangTien(soTien) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(soTien) || 0);
}

// Đổi mã loại sân sang tên tiếng Việt dễ đọc
export function tenLoaiSan(loai) {
  if (loai === "5v5") return "Sân 5 người";
  if (loai === "7v7") return "Sân 7 người";
  if (loai === "11v1" || loai === "11v11") return "Sân 11 người";
  return "Sân bóng";
}

// Chọn ảnh sân bóng tương ứng với loại sân
export function anhTheoLoaiSan(loai) {
  if (loai === "5v5") return "./assets/pitches/san-5.webp";
  if (loai === "7v7") return "./assets/pitches/san-7.webp";
  if (loai === "11v1" || loai === "11v11") return "./assets/pitches/san-11.webp";
  return "./assets/pitches/anh-bia.webp";
}

// Chuyển chuỗi giờ "HH:MM" (hoặc "24:00") sang số phút tính từ 00:00
export function gioSangPhut(chuoiGio) {
  if (chuoiGio === "24:00") return 1440;
  const khop = /^(0?\d|1\d|2[0-3]):([0-5]\d)$/.exec(chuoiGio);
  if (!khop) throw new Error("Giờ không hợp lệ. Ví dụ đúng: 06:00");
  return Number(khop[1]) * 60 + Number(khop[2]);
}

// Chuyển mã slot "HHMM" (ví dụ "0900") sang số phút
export function slotSangPhut(slot) {
  if (!/^\d{4}$/.test(slot)) throw new Error("Mã khung giờ phải có dạng HHMM.");
  const gio = slot.slice(0, 2);
  const phut = slot.slice(2);
  return gioSangPhut(gio + ":" + phut);
}

// Chuyển số phút sang mã slot "HHMM"
export function phutSangSlot(phut) {
  const gio = String(Math.floor(phut / 60)).padStart(2, "0");
  const le = String(phut % 60).padStart(2, "0");
  return gio + le;
}

// Chuyển số phút sang chuỗi giờ "HH:MM" (1440 -> "24:00")
export function phutSangGio(phut) {
  if (phut === 1440) return "24:00";
  const gio = String(Math.floor(phut / 60)).padStart(2, "0");
  const le = String(phut % 60).padStart(2, "0");
  return gio + ":" + le;
}

// Kiểm tra hai khoảng thời gian có bị trùng nhau không
export function coTrungGio(batDauA, ketThucA, batDauB, ketThucB) {
  return batDauA < ketThucB && batDauB < ketThucA;
}

// Tạo danh sách các khung giờ 1 tiếng từ giờ mở cửa đến giờ đóng cửa
export function taoDanhSachKhungGio(gioMo, gioDong, tapSlotDaDat = new Set()) {
  const batDau = gioSangPhut(gioMo);
  const ketThuc = gioSangPhut(gioDong);
  const danhSach = [];

  for (let phut = batDau; phut + 60 <= ketThuc; phut += 60) {
    const slot = phutSangSlot(phut);
    danhSach.push({
      slot: slot,
      startMin: phut,
      endMin: phut + 60,
      conTrong: !tapSlotDaDat.has(slot)
    });
  }
  return danhSach;
}

// Đổi mã lỗi Firebase Auth sang câu tiếng Việt dễ hiểu
export function layThongBaoLoiAuth(loi) {
  const bangLoi = {
    "auth/invalid-email": "Email không đúng định dạng.",
    "auth/invalid-credential": "Email hoặc mật khẩu chưa đúng.",
    "auth/user-not-found": "Không tìm thấy tài khoản với email này.",
    "auth/wrong-password": "Mật khẩu chưa đúng.",
    "auth/email-already-in-use": "Email này đã được đăng ký.",
    "auth/weak-password": "Mật khẩu quá yếu, hãy dùng mật khẩu mạnh hơn.",
    "auth/too-many-requests": "Bạn thử quá nhiều lần. Vui lòng đợi một lát.",
    "auth/network-request-failed": "Lỗi kết nối mạng. Vui lòng kiểm tra internet."
  };
  let maLoi = "";
  if (loi && loi.code) {
    maLoi = loi.code;
  }
  if (bangLoi[maLoi]) {
    return bangLoi[maLoi];
  }
  return "Có lỗi xảy ra. Vui lòng thử lại.";
}

// Kiểm tra họ tên và số điện thoại bằng Regex + cờ ok
export function kiemTraHoSo(hoTen, soDienThoai) {
  let ok = true;
  let loiHoTen = "";
  let loiSoDienThoai = "";

  let tenGoc = "";
  if (hoTen !== null && hoTen !== undefined) {
    tenGoc = String(hoTen);
  }
  let sdtGoc = "";
  if (soDienThoai !== null && soDienThoai !== undefined) {
    sdtGoc = String(soDienThoai);
  }
  const tenSach = tenGoc.trim();
  const sdtSach = sdtGoc.trim();

  if (!/^[\p{L}][\p{L}\s'-]{1,59}$/u.test(tenSach)) {
    loiHoTen = "Họ tên cần từ 2 đến 60 ký tự hợp lệ.";
    ok = false;
  }

  // Khớp với validPhone() trong firestore.rules
  if (!/^0[35789]\d{8}$/.test(sdtSach)) {
    loiSoDienThoai = "Số điện thoại gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.";
    ok = false;
  }

  return {
    ok: ok,
    loiHoTen: loiHoTen,
    loiSoDienThoai: loiSoDienThoai,
    hoTen: tenSach,
    soDienThoai: sdtSach
  };
}

// Kiểm tra đường dẫn ?next=... hợp lệ trước khi chuyển trang sau đăng nhập
export function layTrangTiepTheo(macDinh = "index.html") {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next) return macDinh;
  try {
    const url = new URL(next, window.location.origin);
    const tenTrang = url.pathname.split("/").pop();
    if (url.origin === window.location.origin && cacTrangHopLe.includes(tenTrang)) {
      return next;
    }
  } catch {
    return macDinh;
  }
  return macDinh;
}

// Kiểm tra chuỗi ngày "YYYY-MM-DD" có hợp lệ không
export function kiemTraNgayHopLe(chuoiNgay) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(chuoiNgay || "")) return null;
  const ngay = new Date(chuoiNgay + "T00:00:00");
  const tach = chuoiNgay.split("-").map(Number);
  if (
    Number.isNaN(ngay.getTime()) ||
    ngay.getFullYear() !== tach[0] ||
    ngay.getMonth() + 1 !== tach[1] ||
    ngay.getDate() !== tach[2]
  ) {
    return null;
  }
  return ngay;
}

// Lấy chuỗi ngày hôm nay theo giờ máy ("YYYY-MM-DD")
export function ngayHomNay() {
  const bayGio = new Date();
  const nam = bayGio.getFullYear();
  const thang = String(bayGio.getMonth() + 1).padStart(2, "0");
  const ngay = String(bayGio.getDate()).padStart(2, "0");
  return nam + "-" + thang + "-" + ngay;
}

// Khởi tạo thanh điều hướng, nút đăng xuất và kiểm tra cấu hình Firebase
export function khoiTaoGiaoDien() {
  const nutDangXuat = document.getElementById("nut-dang-xuat");
  if (nutDangXuat) {
    nutDangXuat.addEventListener("click", async function () {
      try {
        await signOut(auth);
        window.location.assign("index.html");
      } catch (loi) {
        console.error("Không thể đăng xuất:", loi);
      }
    });
  }

  if (!daCauHinhFirebase) {
    const main = document.querySelector("main");
    if (main) {
      const hopCanhBao = document.createElement("div");
      hopCanhBao.className = "container";
      hopCanhBao.innerHTML =
        '<div class="canh-bao-cau-hinh">Đang chạy chế độ xem mẫu vì chưa cấu hình Firebase. Mở <strong>js/firebase.js</strong> và điền <code>firebaseConfig</code> của bạn để kết nối dữ liệu thật.</div>';
      main.prepend(hopCanhBao);
    }
    return false;
  }

  onAuthStateChanged(auth, async function (user) {
    const phanTuKhach = document.querySelectorAll("[data-khach]");
    const phanTuDangNhap = document.querySelectorAll("[data-dang-nhap]");
    const phanTuAdmin = document.querySelectorAll("[data-admin]");

    phanTuKhach.forEach(function (el) { el.hidden = Boolean(user); });
    phanTuDangNhap.forEach(function (el) { el.hidden = !user; });
    if (nutDangXuat) nutDangXuat.hidden = !user;

    if (!user) {
      phanTuAdmin.forEach(function (el) { el.hidden = true; });
      return;
    }

    try {
      const hoSoSnap = await getDoc(doc(db, "users", user.uid));
      const laAdmin = hoSoSnap.exists() && hoSoSnap.data().role === "admin";
      phanTuAdmin.forEach(function (el) { el.hidden = !laAdmin; });
    } catch (loi) {
      console.error("Không thể đọc vai trò tài khoản:", loi);
      phanTuAdmin.forEach(function (el) { el.hidden = true; });
    }
  });

  return true;
}

// Bắt buộc đăng nhập (và kiểm tra quyền admin nếu chiAdmin = true)
export function yeuCauDangNhap(chiAdmin = false) {
  return new Promise(function (resolve) {
    const huyTheoDoi = onAuthStateChanged(auth, async function (user) {
      huyTheoDoi();

      if (!user) {
        const trangHienTai = window.location.pathname.split("/").pop() + window.location.search;
        window.location.replace("login.html?next=" + encodeURIComponent(trangHienTai));
        resolve(null);
        return;
      }

      try {
        const hoSoSnap = await getDoc(doc(db, "users", user.uid));
        if (!hoSoSnap.exists()) {
          alert("Không tìm thấy hồ sơ người dùng. Vui lòng đăng xuất và đăng ký lại.");
          resolve(null);
          return;
        }
        const profile = hoSoSnap.data();
        if (chiAdmin && profile.role !== "admin") {
          window.location.replace("index.html");
          resolve(null);
          return;
        }
        resolve({ user: user, profile: profile });
      } catch (loi) {
        console.error("Lỗi kiểm tra quyền truy cập:", loi);
        resolve(null);
      }
    });
  });
}
