# 📚 Dokumentasi SI-BG (Sistem Informasi Bandy Gym)

Selamat datang di dokumentasi proyek **SI-BG** — Sistem Informasi Manajemen Gym berbasis web.

---

## 📂 Daftar Dokumen

| File | Deskripsi |
|------|-----------|
| [01-overview.md](./01-overview.md) | Gambaran umum project, tujuan, dan fitur |
| [02-architecture.md](./02-architecture.md) | Arsitektur sistem dan technology stack |
| [03-system-design.md](./03-system-design.md) | System design: data flow, role, payment, AI |
| [04-folder-structure.md](./04-folder-structure.md) | Struktur folder lengkap backend & frontend |
| [05-database.md](./05-database.md) | Skema database dan relasi antar entitas |
| [06-api-routes.md](./06-api-routes.md) | Daftar route dan endpoint aplikasi |
| [07-code-quality.md](./07-code-quality.md) | Analisis kualitas kode: masalah & rekomendasi |

---

## 🚀 Quick Start

```bash
# Clone repo & install dependencies
composer install
npm install

# Setup environment
cp .env.example .env
php artisan key:generate

# Migrasi database
php artisan migrate --seed

# Jalankan development server
composer dev
# atau manual:
php artisan serve
npm run dev
```

---

> Dibuat untuk keperluan dokumentasi internal dan skripsi.
