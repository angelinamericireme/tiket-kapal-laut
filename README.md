# Tiket Kapal Laut

- Bahasa utama: JavaScript (kemungkinan Node.js untuk backend dan JavaScript/React untuk front-end)
- Arsitektur: Modular / microservices
- Folder tingkat atas: APPLIKASI, GERBANG API, JADWAL SERVICE, LAYANAN PEMBAYARAN, LAYANAN PEMBERITAHUAN, LAYANAN PENGGUNA, LAYANAN TIKET


## Fitur utama (indikatif)
- Pencarian rute dan jadwal kapal
- Pemesanan dan pembatalan tiket
- Manajemen pengguna (registrasi, login, profil)
- Integrasi layanan pembayaran
- Pengiriman notifikasi (email/SMS/push)
- API Gateway untuk orkestrasi antar-layanan

## Struktur folder (tingkat atas)
- APPLIKASI — Front-end (React + Vite) — lihat `APPLIKASI/README.md`
- GERBANG API — API Gateway / routing / otorisasi pusat
- JADWAL SERVICE — manajemen jadwal keberangkatan/ketibaan
- LAYANAN PENGGUNA — otentikasi & manajemen user
- LAYANAN TIKET — operasi pemesanan tiket & manajemen kursi
- LAYANAN PEMBAYARAN — integrasi gateway pembayaran & verifikasi
- LAYANAN PEMBERITAHUAN — pengiriman notifikasi

## Prasyarat
- Node.js (versi LTS direkomendasikan)
- npm atau yarn
- (Opsional) Docker & docker-compose untuk menjalankan beberapa layanan sekaligus
- Basis data (mis. PostgreSQL / MongoDB) sesuai konfigurasi tiap service
- Kunci/secret untuk gateway pembayaran, mailer, dll.


## Cara kerja singkat (alur)
1. Klien mengakses UI di `APPLIKASI` → meminta data lewat `GERBANG API`.
2. `GERBANG API` meneruskan request ke layanan terkait (mis. LAYANAN_TIKET / LAYANAN_PENGGUNA).
3. Saat pemesanan, LAYANAN_TIKET memvalidasi ketersediaan kursi, membuat transaksi, memanggil LAYANAN_PEMBAYARAN.
4. Setelah pembayaran terkonfirmasi, LAYANAN_PEMBERITAHUAN mengirim notifikasi ke pengguna.

## Testing & kualitas code
- Periksa apakah ada folder `tests/` atau skrip test di `package.json`.
- Jalankan `npm test` jika tersedia.
- Jalankan `npm audit` untuk memeriksa kerentanan dependency.
- Pertimbangkan menambahkan CI (GitHub Actions) untuk test & lint otomatis.


