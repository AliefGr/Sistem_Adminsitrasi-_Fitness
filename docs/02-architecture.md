# 🏗️ Arsitektur Sistem — SI-BG

## Pola Arsitektur

SI-BG menggunakan pendekatan **Monolithic Fullstack** dengan pola **MVC (Model-View-Controller)** yang diperluas:

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser / Client                         │
│              (React 19 + TypeScript + Inertia)              │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP / Inertia Protocol
┌───────────────────────▼─────────────────────────────────────┐
│                  Laravel 12 Application                     │
│  ┌──────────┐  ┌────────────┐  ┌──────────────────────────┐ │
│  │  Routes  │→ │ Middleware │→ │      Controllers          │ │
│  └──────────┘  └────────────┘  └────────┬─────────────────┘ │
│                                         │                   │
│  ┌──────────────────────────────────────▼─────────────────┐ │
│  │                    Services Layer                       │ │
│  │  TransactionService │ ForwardChainingService           │ │
│  │  WorkoutScheduleGeneratorService │ ActivityLogger       │ │
│  └──────────────────────────────────────┬─────────────────┘ │
│                                         │                   │
│  ┌──────────────────────────────────────▼─────────────────┐ │
│  │                    Models (Eloquent ORM)                │ │
│  │  Member │ Transaction │ MemberCheckin │ WorkoutSchedule │ │
│  │  FcRule │ Exercise │ EmailTemplate │ ActivityLog        │ │
│  └──────────────────────────────────────┬─────────────────┘ │
│                                         │                   │
│  ┌──────────────────────────────────────▼─────────────────┐ │
│  │               Database (SQLite / MySQL)                 │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## Layer-by-Layer

### 1. Routing Layer (`routes/web.php`)
Semua route terdefinisi di satu file `web.php`. Penggunaan:
- `Route::middleware(['auth', 'role_or_permission:admin|super-admin'])` untuk proteksi berbasis role
- `Route::prefix('admin')->name('admin.')` untuk pengelompokan route admin
- `Route::prefix('member')->name('member.')` untuk portal member
- Route chatbot menggunakan `throttle:15,1` untuk rate limiting

### 2. Middleware Layer
| Middleware | Fungsi |
|-----------|--------|
| `auth` | Memastikan user sudah login |
| `verified` | Memastikan email sudah diverifikasi |
| `role_or_permission` | RBAC dari Spatie Permission |
| `HandleInertiaRequests` | Share global props ke frontend (auth user, flash, dll) |
| `HandleAppearance` | Mengelola tema (dark/light mode) |

### 3. Controller Layer

Controllers diorganisir berdasarkan aktor:

```
app/Http/Controllers/
├── Admin/              ← Khusus fitur admin & super-admin
│   ├── DashboardController
│   ├── UserManagementController
│   ├── EmailTemplateController
│   ├── PaymentHistoryController
│   ├── WorkoutController
│   ├── ExerciseController
│   ├── FcRuleController
│   ├── PermissionController
│   └── ActivityLogController
│
├── Member/             ← Khusus portal member
│   ├── MemberDashboardController
│   ├── MemberProfileController
│   ├── MemberRenewalController
│   ├── MemberTransactionController
│   ├── MemberCheckinController
│   └── WorkoutController
│
├── Auth/
│   └── SocialAuthController  ← Google OAuth
│
├── KasirController       ← Operasional kasir (heavy controller ~854 baris!)
├── MemberController      ← CRUD member
├── MemberRegistrationController
├── PaymentController     ← Midtrans integration
├── RenewalController
├── ReportController
├── MemberScanController  ← QR code scan
├── MemberCardController  ← Print kartu member
└── MembershipPlanController
```

### 4. Service Layer
Service layer digunakan untuk logika bisnis yang kompleks:

| Service | Tanggung Jawab |
|---------|---------------|
| `TransactionService` | Pembuatan & pengelolaan transaksi |
| `ForwardChainingService` | Algoritma inferensi AI untuk rekomendasi program latihan |
| `WorkoutScheduleGeneratorService` | Generasi jadwal latihan otomatis dari hasil FC |
| `ActivityLogger` | Pencatatan activity log pengguna |
| `MidtransService` | (Wrapper tipis) konfigurasi Midtrans |
| `ReportService` | Kalkulasi data untuk laporan |

### 5. Model Layer (Eloquent ORM)
Setiap entitas bisnis memiliki model Eloquent dengan:
- Relasi (`hasMany`, `belongsTo`, `hasOne`)
- Accessor (`getPhotoUrlAttribute`, `getQrCodeUrlAttribute`)
- Scopes (`scopeActive`, `scopeExpired`, `scopeNeedsRenewal`)
- Boot events (auto-generate member code, card number)
- Helper methods (`isActive()`, `isExpired()`, `daysUntilExpiry()`)

### 6. Frontend Layer (Inertia + React)

```
resources/js/
├── Pages/              ← Halaman utama (1 file = 1 route)
│   ├── Admin/          ← Halaman admin
│   ├── Member/         ← Portal member
│   ├── Kasir/          ← Halaman kasir
│   ├── Payment/        ← Halaman checkout & status
│   ├── Reports/        ← Laporan
│   └── ...
│
├── components/         ← Komponen reusable
│   ├── ui/             ← shadcn/ui base components
│   ├── kasir/          ← Komponen spesifik kasir
│   └── landing/        ← Komponen landing page
│
├── layouts/            ← Layout wrapper
├── hooks/              ← Custom React hooks
├── types/              ← TypeScript type definitions
├── lib/                ← Utility functions (cn, dll)
└── utils/              ← Helper functions
```

---

## Alur Komunikasi Frontend ↔ Backend (Inertia.js)

```
User Action (klik, submit form)
        ↓
Inertia.js (intercept request)
        ↓
HTTP Request ke Laravel Route
        ↓
Controller → Service → Model → DB
        ↓
Controller return Inertia::render('Page', $data)
        ↓
Inertia.js (update React component props)
        ↓
React re-render dengan data baru (tanpa full page reload)
```

---

## Background Jobs & Queue

Aplikasi menggunakan Laravel Queue untuk proses asinkron:

| Job | Trigger | Fungsi |
|-----|---------|--------|
| `SendRenewalReminderEmail` | Scheduled command | Kirim email pengingat H-7, H-3, H-1 |

Queue driver: `database` (default di development).

---

## External Services

| Service | Integrasi | Kegunaan |
|---------|-----------|---------|
| **Midtrans** | REST API + Webhook | Payment gateway |
| **Google OAuth** | Laravel Socialite | Login dengan Google |
| **Groq/xAI** | HTTP (test file) | Chatbot (experimental, belum production-ready) |
| **SMTP/Mailer** | Laravel Mail | Pengiriman email notifikasi |

---

## Deployment Architecture

Saat ini berjalan di environment **local development** (Laravel Herd di Windows).

```
Browser → http://localhost → Laravel Herd (PHP 8.2 + Nginx)
                          → Vite Dev Server (npm run dev)
                          → SQLite Database (database/database.sqlite)
```
