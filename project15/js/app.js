// Các hàm dùng chung cho toàn bộ website Sân Bóng 247
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { auth, db, daCauHinhFirebase } from "./firebase.js";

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
  oNhap.classList.toggle("o-loi", Boolean(noiDung));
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

export function gioSangPhut(chuoiGio) {
  const [gio, phut] = String(chuoiGio).split(":").map(Number);
  return gio * 60 + phut;
}

export function phutSangGio(soPhut) {
  const gio = String(Math.floor(soPhut / 60)).padStart(2, "0");
  const phut = String(soPhut % 60).padStart(2, "0");
  return `${gio}:${phut}`;
}

export function taoDanhSachKhungGio(gioMo, gioDong) {
  const batDau = gioSangPhut(gioMo);
  const ketThuc = gioSangPhut(gioDong);
  const danhSach = [];

  for (let phut = batDau; phut + 60 <= ketThuc; phut += 60) {
    const tuGio = phutSangGio(phut);
    const denGio = phutSangGio(phut + 60);
    danhSach.push({
      slot: tuGio.replace(":", ""),
      nhan: `${tuGio} - ${denGio}`,
      startMin: phut,
      endMin: phut + 60
    });
  }

  return danhSach;
}

export function ngayHomNay() {
  const homNay = new Date();
  const nam = homNay.getFullYear();
  const thang = String(homNay.getMonth() + 1).padStart(2, "0");
  const ngay = String(homNay.getDate()).padStart(2, "0");
  return `${nam}-${thang}-${ngay}`;
}

export function kiemTraHoSo(hoTen, soDienThoai) {
  const tenSach = String(hoTen || "").trim();
  const sdtSach = String(soDienThoai || "").trim();
  let ok = true;
  let loiHoTen = "";
  let loiSoDienThoai = "";

  if (tenSach.length < 2 || tenSach.length > 60) {
    loiHoTen = "Họ tên cần từ 2 đến 60 ký tự.";
    ok = false;
  }

  // SĐT Việt Nam gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09
  if (!/^0[35789]\d{8}$/.test(sdtSach)) {
    loiSoDienThoai = "Số điện thoại gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.";
    ok = false;
  }

  return {
    ok,
    loiHoTen,
    loiSoDienThoai,
    hoTen: tenSach,
    soDienThoai: sdtSach
  };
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
  return bangLoi[loi?.code] || "Có lỗi xảy ra. Vui lòng thử lại.";
}

function anHien(id, hien) {
  const el = document.getElementById(id);
  if (el) el.hidden = !hien;
}

// Khởi tạo menu, nút đăng xuất và kiểm tra cấu hình Firebase
export function khoiTaoMenu() {
  const nutDangXuat = document.getElementById("nut-dang-xuat");
  if (nutDangXuat) {
    nutDangXuat.addEventListener("click", async () => {
      try {
        await signOut(auth);
        window.location.href = "index.html";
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

  onAuthStateChanged(auth, async (user) => {
    const daDangNhap = Boolean(user);
    anHien("menu-dang-nhap", !daDangNhap);
    anHien("menu-dang-ky", !daDangNhap);
    anHien("menu-lich-cua-toi", daDangNhap);
    anHien("menu-tai-khoan", daDangNhap);
    anHien("nut-dang-xuat", daDangNhap);

    if (!user) {
      anHien("menu-quan-ly-san", false);
      return;
    }

    try {
      const hoSoSnap = await getDoc(doc(db, "users", user.uid));
      const laAdmin = hoSoSnap.exists() && hoSoSnap.data().role === "admin";
      anHien("menu-quan-ly-san", laAdmin);
    } catch (loi) {
      console.error("Không thể đọc vai trò tài khoản:", loi);
      anHien("menu-quan-ly-san", false);
    }
  });

  return true;
}

// Chặn trang yêu cầu đăng nhập (hoặc quyền admin) rồi gọi callback khi hợp lệ
export function kiemTraDangNhap(chiAdmin, khiHopLe) {
  let daKiemTra = false;

  onAuthStateChanged(auth, async (user) => {
    if (daKiemTra) return;
    daKiemTra = true;

    if (!user) {
      window.location.href = "login.html";
      return;
    }

    try {
      const hoSoSnap = await getDoc(doc(db, "users", user.uid));
      if (!hoSoSnap.exists()) {
        alert("Không tìm thấy hồ sơ người dùng. Vui lòng đăng xuất và đăng ký lại.");
        return;
      }

      const profile = hoSoSnap.data();
      if (chiAdmin && profile.role !== "admin") {
        alert("Bạn không có quyền truy cập trang quản lý sân.");
        window.location.href = "index.html";
        return;
      }

      khiHopLe(user, profile);
    } catch (loi) {
      console.error("Lỗi kiểm tra quyền truy cập:", loi);
    }
  });
}
