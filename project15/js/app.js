import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { auth, db, daCauHinhFirebase } from "./firebase.js";

const cacTrangHopLe = [
  "index.html",
  "venues.html",
  "venue-detail.html",
  "booking.html",
  "my-bookings.html",
  "manage-venues.html",
  "profile.html"
];

export function hienThongBao(phanTu, noiDung, loai = "") {
  if (!phanTu) return;
  phanTu.textContent = noiDung;
  phanTu.classList.remove("thanh-cong", "that-bai");
  if (loai === "thanh-cong" || loai === "that-bai") {
    phanTu.classList.add(loai);
  }
}

export function hienLoiO(oNhap, theLoi, noiDung) {
  if (theLoi) theLoi.textContent = noiDung;
  if (!oNhap) return;
  if (noiDung) {
    oNhap.classList.add("o-loi");
  } else {
    oNhap.classList.remove("o-loi");
  }
}

// Tránh lỗi chèn thẻ HTML khi dùng innerHTML
export function chongXSS(giaTri) {
  if (giaTri === null || giaTri === undefined) return "";
  return String(giaTri)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function dinhDangTien(soTien) {
  return Number(soTien || 0).toLocaleString("vi-VN") + " ₫";
}

export function tenLoaiSan(loai) {
  if (loai === "5v5") return "Sân 5 người";
  if (loai === "7v7") return "Sân 7 người";
  if (loai === "11v1" || loai === "11v11") return "Sân 11 người";
  return "Sân bóng";
}

export function anhTheoLoaiSan(loai) {
  if (loai === "5v5") return "./assets/pitches/san-5.webp";
  if (loai === "7v7") return "./assets/pitches/san-7.webp";
  if (loai === "11v1" || loai === "11v11") return "./assets/pitches/san-11.webp";
  return "./assets/pitches/anh-bia.webp";
}

// Đổi "08:30" -> 510 phút
export function gioSangPhut(chuoiGio) {
  if (chuoiGio === "24:00") return 1440;
  const tach = String(chuoiGio || "").split(":");
  const gio = Number(tach[0]);
  const phut = Number(tach[1]);
  if (tach.length !== 2 || isNaN(gio) || isNaN(phut) || gio < 0 || gio > 23 || phut < 0 || phut > 59) {
    throw new Error("Giờ không hợp lệ. Ví dụ đúng: 06:00");
  }
  return gio * 60 + phut;
}

// Đổi "0900" -> 540 phút
export function slotSangPhut(slot) {
  const s = String(slot || "");
  if (s.length !== 4 || isNaN(Number(s))) {
    throw new Error("Mã khung giờ phải có dạng HHMM.");
  }
  return gioSangPhut(s.slice(0, 2) + ":" + s.slice(2));
}

export function phutSangSlot(phut) {
  const gio = String(Math.floor(phut / 60)).padStart(2, "0");
  const le = String(phut % 60).padStart(2, "0");
  return gio + le;
}

export function phutSangGio(phut) {
  if (phut === 1440) return "24:00";
  const gio = String(Math.floor(phut / 60)).padStart(2, "0");
  const le = String(phut % 60).padStart(2, "0");
  return gio + ":" + le;
}

export function coTrungGio(batDauA, ketThucA, batDauB, ketThucB) {
  return batDauA < ketThucB && batDauB < ketThucA;
}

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
  const maLoi = loi && loi.code ? loi.code : "";
  return bangLoi[maLoi] || "Có lỗi xảy ra. Vui lòng thử lại.";
}

// Kiểm tra họ tên (2-60 ký tự) và SĐT Việt Nam 10 số
export function kiemTraHoSo(hoTen, soDienThoai) {
  let ok = true;
  let loiHoTen = "";
  let loiSoDienThoai = "";

  const tenSach = String(hoTen || "").trim();
  const sdtSach = String(soDienThoai || "").trim();

  if (tenSach.length < 2 || tenSach.length > 60) {
    loiHoTen = "Họ tên cần từ 2 đến 60 ký tự.";
    ok = false;
  }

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

// Lấy trang cần quay lại sau khi đăng nhập (?next=...)
export function layTrangTiepTheo(macDinh = "index.html") {
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next) return macDinh;
  const tenTrang = next.split("?")[0];
  if (cacTrangHopLe.includes(tenTrang)) {
    return next;
  }
  return macDinh;
}

export function kiemTraNgayHopLe(chuoiNgay) {
  if (!chuoiNgay) return null;
  const tach = String(chuoiNgay).split("-");
  if (tach.length !== 3) return null;

  const nam = Number(tach[0]);
  const thang = Number(tach[1]);
  const ngaySo = Number(tach[2]);
  const ngay = new Date(nam, thang - 1, ngaySo);

  if (
    isNaN(ngay.getTime()) ||
    ngay.getFullYear() !== nam ||
    ngay.getMonth() + 1 !== thang ||
    ngay.getDate() !== ngaySo
  ) {
    return null;
  }
  return ngay;
}

export function ngayHomNay() {
  const homNay = new Date();
  const nam = homNay.getFullYear();
  const thang = String(homNay.getMonth() + 1).padStart(2, "0");
  const ngay = String(homNay.getDate()).padStart(2, "0");
  return nam + "-" + thang + "-" + ngay;
}

// Khởi tạo menu, nút đăng xuất và ẩn/hiện mục theo trạng thái đăng nhập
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

// Kiểm tra đã đăng nhập chưa (nếu chưa thì chuyển sang login.html)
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
