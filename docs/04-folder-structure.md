# 📁 Struktur Folder — SI-BG

## Root Directory

```
si-bg/
├── app/                    ← Kode PHP utama (backend)
├── bootstrap/              ← Bootstrap aplikasi Laravel
├── config/                 ← Konfigurasi aplikasi
├── database/               ← Migrasi, seeder, factory
├── docs/                   ← Dokumentasi project (folder ini)
├── public/                 ← Entry point web (index.php, assets)
├── resources/              ← Views, JS, CSS
├── routes/                 ← Definisi routing
├── storage/                ← File yang di-generate (logs, uploads, cache)
├── tests/                  ← Unit & feature tests
├── vendor/                 ← Composer dependencies
├── node_modules/           ← NPM dependencies
├── .env                    ← Environment variables (tidak di-commit)
├── .env.example            ← Template environment
├── composer.json           ← PHP dependencies
├── package.json            ← JS dependencies
├── vite.config.ts          ← Vite bundler config
├── tsconfig.json           ← TypeScript config
└── artisan                 ← Laravel CLI
```

---

## Backend: `app/`

```
app/
├── Actions/
│   └── Fortify/            ← Fortify auth actions (custom)
│       ├── CreateNewUser.php
│       ├── ResetUserPassword.php
│       └── UpdateUserPassword.php
│
├── Console/                ← Artisan commands (scheduled tasks, dll.)
│
├── Exports/                ← Kelas export Maatwebsite Excel
│   ├── MembersExport.php
│   ├── RenewalsExport.php
│   ├── TransactionsExport.php
│   └── VisitorsExport.php
│
├── Http/
│   ├── Controllers/
│   │   ├── Admin/
│   │   │   ├── ActivityLogController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── EmailTemplateController.php
│   │   │   ├── ExerciseController.php
│   │   │   ├── FcRuleController.php
│   │   │   ├── PaymentHistoryController.php
│   │   │   ├── PermissionController.php
│   │   │   ├── UserManagementController.php
│   │   │   └── WorkoutController.php
│   │   │
│   │   ├── Auth/
│   │   │   └── SocialAuthController.php   ← Google OAuth
│   │   │
│   │   ├── Member/
│   │   │   ├── MemberCheckinController.php
│   │   │   ├── MemberDashboardController.php
│   │   │   ├── MemberMembershipController.php
│   │   │   ├── MemberProfileController.php
│   │   │   ├── MemberRenewalController.php
│   │   │   ├── MemberTransactionController.php
│   │   │   └── WorkoutController.php
│   │   │
│   │   ├── Settings/                      ← Settings user (profile, password, dll.)
│   │   │
│   │   ├── ChatbotController.php          ← Chatbot AI (experimental)
│   │   ├── Controller.php                 ← Base controller
│   │   ├── DailyVisitorController.php
│   │   ├── KasirController.php            ← ⚠️ God class, 854 baris
│   │   ├── MemberCardController.php
│   │   ├── MemberController.php
│   │   ├── MemberRegistrationController.php
│   │   ├── MemberScanController.php
│   │   ├── MembershipPlanController.php
│   │   ├── PaymentController.php          ← ⚠️ Heavy, 35KB
│   │   ├── RenewalController.php          ← ⚠️ Heavy, 30KB
│   │   ├── ReportController.php
│   │   └── TransactionController.php
│   │
│   ├── Middleware/
│   │   ├── HandleAppearance.php
│   │   └── HandleInertiaRequests.php
│   │
│   └── Requests/                          ← Form Request Validation
│
├── Jobs/
│   └── SendRenewalReminderEmail.php
│
├── Listeners/                             ← Event listeners
│
├── Mail/
│   ├── RenewalReminderMail.php
│   ├── TestTemplateMail.php
│   ├── UserCreatedMail.php
│   ├── UserPasswordResetMail.php
│   └── WelcomeMemberMail.php
│
├── Models/
│   ├── ActivityLog.php
│   ├── DailyVisitor.php
│   ├── EmailTemplate.php
│   ├── EmailTemplateVersion.php
│   ├── Exercise.php
│   ├── FcRule.php
│   ├── Invoice.php
│   ├── Member.php                         ← ⚠️ Fat model, 548 baris
│   ├── MemberCheckin.php
│   ├── MemberFitnessProfile.php
│   ├── MembershipPlan.php
│   ├── Notification.php                   ← ⚠️ Empty/placeholder (115 byte)
│   ├── RenewalTransaction.php
│   ├── ScheduleDetail.php
│   ├── Transaction.php
│   ├── TransactionService.php             ← ⚠️ File salah tempat (seharusnya di Services/)
│   ├── User.php
│   ├── WorkoutLog.php
│   └── WorkoutSchedule.php
│
├── Providers/                             ← Service providers
│
└── Services/
    ├── ActivityLogger.php
    ├── ForwardChainingService.php
    ├── MidtransService.php
    ├── ReportService.php
    ├── TransactionService.php
    └── WorkoutScheduleGeneratorService.php
```

---

## Frontend: `resources/js/`

```
resources/js/
├── app.tsx                 ← Entry point Inertia React
├── ssr.tsx                 ← Server-side rendering entry
│
├── Pages/
│   ├── Admin/
│   │   ├── ActivityLog/
│   │   │   └── Index.tsx
│   │   ├── Dashboard/
│   │   │   └── Index.tsx
│   │   ├── EmailTemplates/
│   │   ├── Exercise/
│   │   ├── FcRule/
│   │   ├── PaymentHistory/
│   │   ├── Permissions/
│   │   ├── UserManagement/
│   │   └── Workout/
│   │
│   ├── Kasir/
│   │   └── Index.tsx       ← ⚠️ Sangat besar: 23KB, semua logika kasir dalam 1 file
│   │
│   ├── Member/             ← Portal member
│   │   ├── Checkins.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Member.tsx
│   │   ├── MemberCardPreview.tsx
│   │   ├── Renew.tsx
│   │   ├── Transactions.tsx
│   │   └── Workout/
│   │
│   ├── Members/            ← CRUD member oleh admin
│   │
│   ├── MembershipPlans/
│   │
│   ├── Payment/
│   │   └── Pending.tsx
│   │
│   ├── Reports/
│   │   └── Renewals.tsx
│   │
│   ├── Layouts/            ← Layout khusus per page (jika ada)
│   │
│   ├── auth/               ← Halaman login, register, dll.
│   ├── scan/               ← Halaman QR scan
│   ├── settings/           ← Pengaturan akun
│   │
│   ├── dashboard.tsx       ← ⚠️ Router dashboard (20KB) — menentukan redirect per role
│   └── welcome.tsx         ← Landing page
│
├── components/
│   ├── ui/                 ← shadcn/ui base components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── table.tsx
│   │   └── ... (banyak lagi)
│   │
│   ├── kasir/              ← Komponen spesifik halaman kasir
│   ├── landing/            ← Komponen landing page
│   │
│   ├── app-header.tsx      ← Header aplikasi
│   ├── app-sidebar.tsx     ← Sidebar navigasi
│   ├── nav-main.tsx        ← Menu navigasi utama (⚠️ 17KB)
│   ├── form-login.tsx
│   └── ... (komponen shared lainnya)
│
├── layouts/                ← Layout wrapper (app layout, auth layout)
│
├── hooks/
│   ├── use-appearance.tsx  ← Dark/light mode
│   ├── use-clipboard.ts
│   ├── use-initials.tsx
│   ├── use-mobile.tsx
│   ├── use-mobile-navigation.ts
│   ├── use-two-factor-auth.ts
│   └── useAuth.ts          ← ⚠️ Inkonsistensi naming (camelCase vs kebab-case)
│
├── types/
│   └── index.d.ts          ← Global TypeScript types
│
├── lib/
│   └── utils.ts            ← cn() helper, dll.
│
├── utils/                  ← Utility functions lainnya
│
├── actions/                ← Client-side action helpers
│
└── wayfinder/              ← Auto-generated Laravel Wayfinder routes
```

---

## Database: `database/`

```
database/
├── migrations/             ← 43 file migrasi (incremental)
├── seeders/                ← Database seeders
├── factories/              ← Model factories untuk testing
└── database.sqlite         ← SQLite database (dev environment)
```

---

## Routes: `routes/`

```
routes/
├── web.php                 ← Semua route web (418 baris, monolithic)
├── settings.php            ← Route settings user (profile, password, 2FA)
└── console.php             ← Scheduled commands
```

> ⚠️ **Catatan**: Tidak ada `api.php`. Semua endpoint menggunakan web routes dengan Inertia.

---

## Config: `config/`

```
config/
├── app.php
├── auth.php
├── fortify.php
├── services.php            ← Konfigurasi Midtrans, Google OAuth, SMTP
└── ... (laravel default configs)
```
