# 🛣️ Routes & Endpoints — SI-BG

> Semua route menggunakan web routes (bukan REST API). Frontend berkomunikasi via Inertia.js.

---

## Public Routes (Tanpa Auth)

| Method | URL | Controller | Nama |
|--------|-----|------------|------|
| GET | `/` | Closure (Inertia render) | `home` |
| GET | `/auth/google` | SocialAuthController | `auth.google` |
| GET | `/auth/google/callback` | SocialAuthController | `auth.google.callback` |
| GET | `/auth/callback` | SocialAuthController | `auth.callback` |
| POST | `/chatbot/chat` | ChatbotController | `chatbot.chat` |
| POST | `/payment/callback` | PaymentController | `payment.callback` |

---

## Auth Routes (middleware: `auth`, `verified`)

| Method | URL | Controller | Nama |
|--------|-----|------------|------|
| GET | `/dashboard` | Admin\DashboardController | `dashboard` |
| GET | `/payment/{transaction}/success` | PaymentController | `payment.success` |
| GET | `/payment/{transaction}/error` | PaymentController | `payment.error` |
| GET | `/payment/{transaction}/pending` | PaymentController | `payment.pending` |
| GET | `/payment/checkout/{transaction}` | Closure | `payment.checkout` |
| GET | `/payment/{transaction}/status` | PaymentController | `payment.status` |
| GET | `/payment/finish` | PaymentController | `payment.finish` |
| POST | `/payments/{transaction}/retry` | PaymentController | `payments.retry` |
| GET | `/payment/{transaction}/verify` | PaymentController | `payment.verify` |

---

## Admin Routes (middleware: `auth`, `role_or_permission:admin|super-admin`)

### Membership Plans
| Method | URL | Nama |
|--------|-----|------|
| GET | `/membership-plans` | `membership-plans.index` |
| GET | `/membership-plans/create` | `membership-plans.create` |
| POST | `/membership-plans` | `membership-plans.store` |
| GET | `/membership-plans/{id}/edit` | `membership-plans.edit` |
| PUT | `/membership-plans/{id}` | `membership-plans.update` |
| DELETE | `/membership-plans/{id}` | `membership-plans.destroy` |
| PATCH | `/membership-plans/{id}/toggle` | `membership-plans.toggle` |

### Members
| Method | URL | Nama |
|--------|-----|------|
| GET | `/members` | `members.index` |
| POST | `/members/bulk-delete` | `members.bulk-delete` |
| GET | `/members/create` | `members.create` |
| POST | `/members` | `members.store` |
| GET | `/members/{id}` | `members.show` |
| GET | `/members/{id}/edit` | `members.edit` |
| PUT | `/members/{id}` | `members.update` |
| DELETE | `/members/{id}` | `members.destroy` |
| GET | `/members/{id}/print-card` | `members.print-card` |

### Kasir
| Method | URL | Nama |
|--------|-----|------|
| GET | `/kasir` | `kasir.index` |
| GET | `/kasir/stats` | `kasir.stats` |
| GET | `/kasir/pending-members` | `kasir.pending-members` |
| POST | `/kasir/pending/{member}/confirm-cash` | `kasir.confirm-pending-cash` |
| POST | `/kasir/pending/{member}/cancel` | `kasir.cancel-pending` |
| POST | `/kasir/pending/{member}/regenerate-token` | `kasir.regenerate-token` |
| GET | `/kasir/pending-transactions` | `kasir.pending-transactions` |
| POST | `/kasir/transactions/{id}/cancel` | `kasir.cancel-transaction` |
| POST | `/kasir/transactions/{id}/confirm-cash` | `kasir.confirm-transaction-cash` |

### Scan & Absensi
| Method | URL | Nama |
|--------|-----|------|
| GET | `/scan` | `scan.index` |
| POST | `/scan/validate` | `scan.validate` |
| GET | `/scan/search-members` | `scan.search-members` |
| POST | `/scan/checkin` | `scan.checkin` |
| POST | `/scan/clear` | `scan.clear` |

### Renewal (Admin)
| Method | URL | Nama |
|--------|-----|------|
| POST | `/renewal/search` | `renewal.search` |
| POST | `/renewal/calculate` | `renewal.calculate` |
| POST | `/renewal/process` | `renewal.process` |
| GET | `/renewal/recent` | `renewal.recent` |
| GET | `/renewal/stats` | `renewal.stats` |
| GET | `/renewal/expired-members` | `renewal.expired-members` |

### Payment (Admin)
| Method | URL | Nama |
|--------|-----|------|
| POST | `/payment/create` | `payment.create` |
| GET | `/admin/payments` | `admin.payments.index` |
| GET | `/admin/payments/create` | `admin.payments.create` |
| POST | `/admin/payments` | `admin.payments.store` |
| GET | `/admin/payments/{id}` | `admin.payments.show` |
| PUT | `/admin/payments/{id}/status` | `admin.payments.update-status` |
| DELETE | `/admin/payments/{id}` | `admin.payments.destroy` |

### Daily Visitors
| Method | URL | Nama |
|--------|-----|------|
| POST | `/daily-visitors/store` | `daily-visitors.store` |
| GET | `/daily-visitors/statistics` | `daily-visitors.statistics` |

### Email Templates
| Method | URL | Nama |
|--------|-----|------|
| RESOURCE | `/email-templates` | `email-templates.*` |
| GET | `/email-templates/{id}/preview` | `admin.email-templates.preview` |
| POST | `/email-templates/{id}/send-test` | `admin.email-templates.send-test` |
| GET | `/email-templates/variables` | `admin.email-templates.variables` |
| POST | `/email-templates/{id}/restore/{versionId}` | `admin.email-templates.restore` |

---

## Reports (Tanpa middleware auth — perlu diperbaiki!)

| Method | URL | Nama |
|--------|-----|------|
| GET | `/reports/revenue` | `reports.revenue` |
| GET | `/reports/members` | `reports.members` |
| GET | `/reports/visitors` | `reports.visitors` |
| GET | `/reports/renewals` | `reports.renewals` |
| GET | `/reports/export/excel` | `reports.export.excel` |
| GET | `/reports/export/pdf` | `reports.export.pdf` |
| GET | `/reports/members/export/excel` | `reports.members.export.excel` |
| GET | `/reports/members/export/pdf` | `reports.members.export.pdf` |
| GET | `/reports/visitors/export/excel` | `reports.visitors.export.excel` |
| GET | `/reports/visitors/export/pdf` | `reports.visitors.export.pdf` |
| GET | `/reports/renewals/export/excel` | `reports.renewals.export.excel` |
| GET | `/reports/renewals/export/pdf` | `reports.renewals.export.pdf` |

> ⚠️ **Bug/Security**: Route reports di atas tidak dilindungi middleware `auth`!

---

## User Management (middleware: `super-admin|view users`)

| Method | URL | Nama |
|--------|-----|------|
| GET | `/users` | `users.index` |
| GET | `/users/create` | `users.create` |
| POST | `/users` | `users.store` |
| GET | `/users/{id}` | `users.show` |
| GET | `/users/{id}/edit` | `users.edit` |
| PUT | `/users/{id}` | `users.update` |
| POST | `/users/{id}/reset-password` | `users.reset-password` |
| DELETE | `/users/{id}` | `users.destroy` |
| POST | `/users/bulk-action` | `users.bulk-action` |

---

## Admin Workout Routes (middleware: `role:super-admin|admin`)

| Method | URL | Nama |
|--------|-----|------|
| GET | `/admin/workout` | `admin.workout.index` |
| GET | `/admin/workout/{member}` | `admin.workout.show` |
| RESOURCE | `/admin/fc-rules` | `admin.fc-rules.*` |
| RESOURCE | `/admin/exercises` | `admin.exercises.*` |

---

## Super Admin Routes

| Method | URL | Nama |
|--------|-----|------|
| GET | `/permissions` | `permissions.index` |
| PUT | `/permissions/{role}` | `permissions.update` |

---

## Activity Log

| Method | URL | Nama |
|--------|-----|------|
| GET | `/activity-logs` | `activity-logs.index` |

---

## Member Portal (middleware: `role:member`)

| Method | URL | Nama |
|--------|-----|------|
| GET | `/member/dashboard` | `member.dashboard` |
| GET | `/member/renew` | `member.renew` |
| POST | `/member/renew/calculate` | `member.renew.calculate` |
| POST | `/member/renew/process` | `member.renew.process` |
| GET | `/member/renew/finish` | `member.renew.finish` |
| GET | `/member/transactions` | `member.transactions` |
| GET | `/member/transactions/{id}` | `member.transactions.show` |
| POST | `/member/transactions/{id}/cancel` | `member.transactions.cancel` |
| GET | `/member/transactions/{id}/download` | `member.transactions.download` |
| DELETE | `/member/transactions/bulk-delete` | `member.transactions.bulk-delete` |
| GET | `/member/checkins` | `member.checkins` |
| GET | `/member/checkins/{id}` | `member.checkins.show` |
| GET | `/member/workout` | `member.workout.index` |
| GET | `/member/workout/create` | `member.workout.create` |
| POST | `/member/workout` | `member.workout.store` |
| POST | `/member/workout/mark-done` | `member.workout.mark-done` |
| POST | `/member/workout/skip` | `member.workout.skip` |

---

## Settings Routes (dari `routes/settings.php`)

| Method | URL | Nama |
|--------|-----|------|
| GET | `/settings/download-card` | `settings.download-card` |
| GET/POST | `/settings/profile` | `settings.profile.*` |
| GET/PUT | `/settings/password` | `settings.password.*` |
| GET/POST | `/settings/appearance` | `settings.appearance.*` |
| POST | `/settings/two-factor/*` | (Fortify 2FA routes) |

---

## Debug Routes (⚠️ Production Hazard!)

| Method | URL | Keterangan |
|--------|-----|------------|
| GET | `/debug/midtrans/{transaction}` | Debug Midtrans token — **harus dihapus di production!** |
| GET | `/test-callback/{transaction}` | Simulate Midtrans callback — **harus dihapus di production!** |
