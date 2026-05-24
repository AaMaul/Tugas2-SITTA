// ============================================================
//  dataBahanAjar.js — Dummy Data SITTA UT
//  Digunakan bersama oleh stok-app.js & tracking-app.js
// ============================================================

var upbjjList = ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"];

var kategoriList = ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"];

var pengirimanList = [
  { kode: "REG", nama: "Reguler (3-5 hari)" },
  { kode: "EXP", nama: "Ekspres (1-2 hari)" }
];

var paketList = [
  { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
  { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
];

var stokAwal = [
  {
    kode: "EKMA4116",
    judul: "Pengantar Manajemen",
    kategori: "MK Wajib",
    upbjj: "Jakarta",
    lokasiRak: "R1-A3",
    harga: 65000,
    qty: 28,
    safety: 20,
    catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
  },
  {
    kode: "EKMA4115",
    judul: "Pengantar Akuntansi",
    kategori: "MK Wajib",
    upbjj: "Jakarta",
    lokasiRak: "R1-A4",
    harga: 60000,
    qty: 7,
    safety: 15,
    catatanHTML: "<strong>Cover baru</strong>"
  },
  {
    kode: "BIOL4201",
    judul: "Biologi Umum (Praktikum)",
    kategori: "Praktikum",
    upbjj: "Surabaya",
    lokasiRak: "R3-B2",
    harga: 80000,
    qty: 12,
    safety: 10,
    catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
  },
  {
    kode: "FISIP4001",
    judul: "Dasar-Dasar Sosiologi",
    kategori: "MK Pilihan",
    upbjj: "Makassar",
    lokasiRak: "R2-C1",
    harga: 55000,
    qty: 2,
    safety: 8,
    catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
  }
];

// Data tracking carry-over dari Tugas Praktik 1 (vanilla JS) — kini dikelola Vue.js
var trackingAwal = {
  // ── Data lama dari Tugas 1 (vanilla JS) ─────────────────
  "DO2023-0001": {
    nim: "123456789",
    nama: "Rina Wulandari",
    status: "Dalam Perjalanan",
    ekspedisi: "JNE",
    jenisPengiriman: "REG",
    tanggalKirim: "2023-10-15",
    paket: "PAKET-UT-001",
    total: 180000,
    perjalanan: [
      { waktu: "2023-10-15 10:12:20", keterangan: "Penerimaan di Loket: TANGERANG SELATAN. Pengirim: Universitas Terbuka" },
      { waktu: "2023-10-15 14:07:56", keterangan: "Tiba di Hub: TANGERANG SELATAN" },
      { waktu: "2023-10-15 16:30:00", keterangan: "Diteruskan ke Kantor Jakarta Selatan" }
    ]
  },
  "DO2023-0002": {
    nim: "987654321",
    nama: "Agus Pranoto",
    status: "Terkirim",
    ekspedisi: "Pos Indonesia",
    jenisPengiriman: "EXP",
    tanggalKirim: "2023-10-14",
    paket: "PAKET-UT-002",
    total: 220000,
    perjalanan: [
      { waktu: "2023-10-14 10:12:20", keterangan: "Penerimaan di Loket: TANGERANG SELATAN. Pengirim: Universitas Terbuka" },
      { waktu: "2023-10-14 14:07:56", keterangan: "Tiba di Hub: TANGERANG SELATAN" },
      { waktu: "2023-10-14 16:30:10", keterangan: "Diteruskan ke Kantor Kota Bandung" },
      { waktu: "2023-10-15 12:15:33", keterangan: "Tiba di Hub: Kota BANDUNG" },
      { waktu: "2023-10-15 15:06:12", keterangan: "Proses antar ke Cimahi" },
      { waktu: "2023-10-15 20:00:00", keterangan: "Selesai Antar. Penerima: Agus Pranoto" }
    ]
  },
  // ── Data baru Tugas 2 ────────────────────────────────────
  "DO2025-0001": {
    nim: "123456789",
    nama: "Rina Wulandari",
    status: "Dalam Perjalanan",
    ekspedisi: "JNE",
    jenisPengiriman: "REG",
    tanggalKirim: "2025-08-25",
    paket: "PAKET-UT-001",
    total: 120000,
    perjalanan: [
      { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
      { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
      { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
    ]
  }
};
