# 🏋️ Project Overview — SI-BG

## Apa itu SI-BG?

**SI-BG** (Sistem Informasi Bandy Gym) adalah aplikasi manajemen gym berbasis web full-stack yang dibangun menggunakan **Laravel 12** di backend dan **React 19 + Inertia.js** di frontend.

Aplikasi ini dibuat sebagai proyek skripsi dan juga digunakan secara nyata untuk pengelolaan operasional gym.

---

## 🎯 Tujuan Sistem

1. Mengelola data member gym (registrasi, perpanjangan, status keanggotaan)
2. Menyediakan sistem kasir untuk transaksi harian (member & pengunjung harian)
3. Mengotomasi pengingat perpanjangan keanggotaan via email
4. Memberikan rekomendasi jadwal latihan menggunakan **algoritma Forward Chaining** (AI/Expert System)
5. Menyediakan laporan & analitik operasional gym
6. Sistem absensi member via QR Code scan

---

## 👥 Aktor / Pengguna

| Role | Deskripsi |
|------|-----------|
| **Super Admin** | Akses penuh ke seluruh sistem, termasuk manajemen role & permission |
| **Admin** | Kelola member, laporan, jadwal latihan, email template |
| **Kasir** | Transaksi harian, registrasi member baru, perpanjangan, scan absensi |
| **Member** | Portal mandiri: lihat status, riwayat transaksi, absensi, jadwal latihan |

---

## ✅ Fitur Utama

### Manajemen Member
- Registrasi member baru dengan foto & QR code otomatis
- Edit profil & data member
- Status member: `active`, `pending`, `expired`, `suspended`
- Filter & pencarian member
- Bulk delete

### Kasir & Transaksi
- Transaksi pendaftaran member baru
- Perpanjangan keanggotaan
- Penerimaan pengunjung harian (non-member)
- Payment gateway via **Midtrans** (transfer bank, kartu kredit, QRIS, dll.)
- Konfirmasi pembayaran tunai manual
- Pembuatan invoice otomatis
- Retry payment untuk transaksi yang gagal/expire

### Absensi (Check-In)
- Scan QR Code member menggunakan kamera web
- Check-in manual via pencarian nama/kode member
- Riwayat absensi per member
- Statistik kunjungan harian

### Jadwal Latihan (AI-Powered)
- Profil kebugaran member (tujuan, level, hari tersedia)
- Rekomendasi program latihan menggunakan **Forward Chaining**
- Generasi jadwal latihan otomatis per hari
- Log latihan (selesai/skip)
- Admin dapat kelola rule FC dan database exercise

### Laporan & Analitik
- Laporan pendapatan (revenue)
- Laporan data member
- Laporan kunjungan (visitors)
- Laporan perpanjangan (renewals)
- Export ke **Excel** (XLSX) dan **PDF**
- Chart & grafik interaktif

### Email Automation
- Template email yang dapat dikustomisasi (rich editor)
- Email selamat datang untuk member baru
- Pengingat perpanjangan keanggotaan (H-7, H-3, H-1)
- Versioning email template
- Kirim email test

### Keamanan & Autentikasi
- Autentikasi via **Laravel Fortify**
- Login Google (OAuth via Socialite)
- Two-Factor Authentication (2FA)
- Role-Based Access Control via **Spatie Permission**
- Activity log untuk audit trail

---

## 🔧 Technology Stack

| Layer | Teknologi |
|-------|-----------|
| Backend Framework | Laravel 12 (PHP 8.2) |
| Frontend Framework | React 19 + TypeScript |
| SPA Bridge | Inertia.js v2 |
| Styling | Tailwind CSS v4 |
| UI Components | Radix UI + shadcn/ui |
| Autentikasi | Laravel Fortify + Socialite |
| Authorization | Spatie Laravel Permission |
| Payment | Midtrans (Snap API) |
| QR Code | Endroid QR Code |
| PDF | barryvdh/laravel-dompdf |
| Excel | Maatwebsite Excel |
| Queue/Jobs | Laravel Queue (database driver) |
| Charts | Recharts |
| Animation | Framer Motion |
| Icons | Lucide React |
| Route Helper | Laravel Wayfinder + Ziggy |
