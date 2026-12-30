// Lấy ô hiển thị số
const manHinh = document.getElementById("display");
const phepTinhHienThi = document.getElementById("phep-tinh");

// Chuỗi phép tính người dùng đang nhập
let phepTinh = "";
let daTinhKetQua = false;

// Hiển thị nội dung lên màn hình
function hienThi() {
    manHinh.textContent = phepTinh || "0";
    phepTinhHienThi.textContent = phepTinh
        .replace(/\*/g, "×")
        .replace(/\//g, "÷")
        .replace(/-/g, "−");
}

// Khi bấm số hoặc dấu chấm
function bamSo(value) {
    if (daTinhKetQua) {
        phepTinh = "";
        daTinhKetQua = false;
    }
    phepTinh += value;
    hienThi();
}

// Khi bấm dấu cộng, trừ, nhân, chia
function bamPhepTinh(value) {
    if (phepTinh === "") return;
    daTinhKetQua = false;

    const kyTuCuoi = phepTinh.slice(-1);
    if (["+", "-", "*", "/"].includes(kyTuCuoi)) {
        phepTinh = phepTinh.slice(0, -1) + value;
    } else {
        phepTinh += value;
    }
    hienThi();
}

// Khi bấm nút =
function tinhKetQua() {
    if (phepTinh === "") return;

    try {
        // Chỉ cho phép số và 4 phép tính để tránh nhập mã lệnh
        if (!/^[0-9+\-*/.]+$/.test(phepTinh)) {
            manHinh.textContent = "Lỗi";
            phepTinh = "";
            return;
        }

        const ketQua = Function('"use strict"; return (' + phepTinh + ")")();
        if (!Number.isFinite(ketQua)) {
            manHinh.textContent = "Lỗi";
            phepTinh = "";
            return;
        }

        const ketQuaText = String(Number(ketQua.toFixed(10)));
        phepTinhHienThi.textContent = phepTinh
            .replace(/\*/g, "×")
            .replace(/\//g, "÷")
            .replace(/-/g, "−") + "=";
        manHinh.textContent = ketQuaText;
        phepTinh = ketQuaText;
        daTinhKetQua = true;
    } catch (loi) {
        manHinh.textContent = "Lỗi";
        phepTinh = "";
    }
}

// Khi bấm nút C
function xoaHet() {
    phepTinh = "";
    daTinhKetQua = false;
    hienThi();
}

// Khi bấm nút CE
function xoaMotLan() {
    const viTriPhepTinh = phepTinh.search(/[+\-*\/][^+\-*\/]*$/);
    phepTinh = viTriPhepTinh >= 0 ? phepTinh.slice(0, viTriPhepTinh + 1) : "";
    daTinhKetQua = false;
    hienThi();
}

// Khi bấm nút xóa ký tự cuối
function xoaKyTuCuoi() {
    phepTinh = phepTinh.slice(0, -1);
    daTinhKetQua = false;
    hienThi();
}

// Gắn chức năng cho tất cả nút máy tính
document.querySelectorAll(".calculator-button").forEach(function (nut) {
    nut.addEventListener("click", function () {
        const chuSoHoacLenh = nut.textContent.trim();

        if (/^[0-9.]$/.test(chuSoHoacLenh)) {
            bamSo(chuSoHoacLenh);
        } else if (chuSoHoacLenh === "+") {
            bamPhepTinh("+");
        } else if (chuSoHoacLenh === "−") {
            bamPhepTinh("-");
        } else if (chuSoHoacLenh === "×") {
            bamPhepTinh("*");
        } else if (chuSoHoacLenh === "÷") {
            bamPhepTinh("/");
        } else if (chuSoHoacLenh === "C") {
            xoaHet();
        } else if (chuSoHoacLenh === "CE") {
            xoaMotLan();
        } else if (chuSoHoacLenh === "⌫") {
            xoaKyTuCuoi();
        }
    });
});

// Gắn chức năng cho nút =
document.querySelector(".equals-button").addEventListener("click", tinhKetQua);

hienThi();
