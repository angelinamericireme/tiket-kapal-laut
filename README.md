# Tiket Kapal Laut

Sistem modular untuk manajemen dan pemesanan tiket kapal laut.  
Repository ini mengorganisir aplikasi dalam beberapa layanan (microservices) untuk memisahkan tanggung jawab seperti tiket, pengguna, pembayaran, pemberitahuan, jadwal, dan gateway API.

## Ringkasan
- Bahasa utama: JavaScript (kemungkinan Node.js untuk backend dan JavaScript/React untuk front-end)
- Arsitektur: Modular / microservices
- Folder tingkat atas: APPLIKASI, GERBANG API, JADWAL SERVICE, LAYANAN PEMBAYARAN, LAYANAN PEMBERITAHUAN, LAYANAN PENGGUNA, LAYANAN TIKET

> Catatan: Di folder `APPLIKASI` sudah ada README khusus front-end (template React + Vite). README ini berfungsi sebagai dokumentasi tingkat root proyek.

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
- LAYANAN PEMBAYARAN — integrasi gateway pembayaran & verifikasi
- LAYANAN PEMBERITAHUAN — pengiriman notifikasi
- LAYANAN PENGGUNA — otentikasi & manajemen user
- LAYANAN TIKET — operasi pemesanan tiket & manajemen kursi

## Prasyarat
- Node.js (versi LTS direkomendasikan)
- npm atau yarn
- (Opsional) Docker & docker-compose untuk menjalankan beberapa layanan sekaligus
- Basis data (mis. PostgreSQL / MongoDB) sesuai konfigurasi tiap service
- Kunci/secret untuk gateway pembayaran, mailer, dll.

## Contoh langkah setup (per service)
1. Masuk ke folder service, mis. `cd LAYANAN_PENGGUNA`  
2. Instal dependensi:
   - `npm install` atau `yarn install`
3. Siapkan file environment:
   - `cp .env.example .env` lalu edit `.env`
4. Jalankan service:
   - `npm run start` atau `npm run dev` (tergantung skrip di package.json)
5. Ulangi untuk service lainnya (gateway, tiket, payment, dsb.)

Jika tersedia `docker-compose.yml` (direkomendasikan), cukup:
- `docker-compose up --build`

> Catatan: Periksa `package.json` di tiap folder untuk skrip yang tepat dan dependensi.

## Environment variables (contoh umum)
- PORT=3000
- NODE_ENV=development
- DATABASE_URL=postgres://user:pass@host:port/dbname
- JWT_SECRET=secret_key
- PAYMENT_API_KEY=...
- MAILER_API_KEY=...

Sesuaikan dengan file `.env.example` tiap service jika tersedia.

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

## Dokumentasi & API
- Jika belum ada, tambahkan OpenAPI/Swagger untuk setiap service.
- Dokumentasikan endpoint penting: auth, booking, payment callback, notifikasi.

## Kontribusi
1. Fork repository
2. Buat branch fitur: `git checkout -b feature/nama-fitur`
3. Tambah test dan dokumentasi
4. Buat PR dengan deskripsi perubahan

Tambahkan file `CONTRIBUTING.md` untuk panduan kontribusi yang lebih rinci.

## Lisensi
Proyek ini dilisensikan dengan MIT License — lihat file `LICENSE` untuk detail.

## Rekomendasi segera
- Tambahkan README di root (file ini) — sudah dibuat
- Kustomisasi `APPLIKASI/README.md` agar sesuai jalan proyek
- Tambah `.env.example` di tiap service jika belum ada
- Tambah `LICENSE` (MIT atau sesuai preferensi)
- Tambahkan `CONTRIBUTING.md` dan `CODE_OF_CONDUCT.md`

## Kontak
Pemilik repo: @angelinamericireme  
Untuk bantuan membuat commit/push file README & LICENSE, beri tahu saya agar saya buatkan perubahan di repo.