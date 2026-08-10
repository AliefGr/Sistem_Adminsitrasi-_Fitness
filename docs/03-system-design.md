# ⚙️ System Design — SI-BG

## 1. Role & Permission System

Sistem menggunakan **Spatie Laravel Permission** dengan role hierarkis:

```
super-admin
    ├── Semua akses (termasuk kelola role & permission)
    └── Bisa melihat activity log

admin
    ├── Kelola member, laporan, email template
    ├── Kelola FC rules & exercises
    ├── Kelola workout jadwal semua member
    └── Tidak bisa kelola permission

kasir (role: admin|super-admin bisa akses kasir juga)
    ├── Kasir page (transaksi, scan, daily visitor)
    ├── Registrasi member baru
    └── Perpanjangan keanggotaan

member
    ├── Portal member: dashboard, profil, transaksi
    ├── Riwayat absensi
    ├── Jadwal latihan (workout)
    └── Self-renewal keanggotaan
```

---

## 2. Member Lifecycle (Status Flow)

```
[Registrasi]
     ↓
 status: pending
     ↓
 [Pembayaran]
  /          \
Lunas       Gagal/Cancel
  ↓              ↓
status: active  status: tetap pending / dihapus
  ↓
[Keanggotaan berjalan]
  ↓
[Mendekati expired (H-7, H-3, H-1)]
  → Email pengingat otomatis dikirim
  ↓
[Expired date tercapai]
  ↓
status: expired (auto-detect, bukan auto-update)
  ↓
[Perpanjangan]
  ↓
status: active (diperpanjang)

[Pemblokiran manual oleh admin]
  ↓
status: suspended
```

---

## 3. Transaction & Payment Flow

### Alur Pembayaran Member Baru

```
Admin/Kasir isi form registrasi
        ↓
MemberRegistrationController::register()
        ↓
Member dibuat (status: pending)
Transaction dibuat (status: pending)
        ↓
Pilih metode bayar:
  ┌──────────┬──────────────┐
  │   Tunai  │  Non-tunai   │
  │          │  (Midtrans)  │
  └────┬─────┴──────┬───────┘
       ↓            ↓
  Admin konfirmasi  Snap Token dibuat
  manual di kasir   → Redirect ke checkout
       ↓                   ↓
  Transaction settled  User bayar via Midtrans
       ↓                   ↓
  Member: active      Webhook callback diterima
  Email welcome dikirim  → Transaction settled
                         → Member: active
                         → Email welcome dikirim
```

### Webhook Midtrans

```
POST /payment/callback
        ↓
PaymentController::handleCallback()
        ↓
Verifikasi signature key Midtrans
        ↓
Update transaction status (settlement/expire/cancel)
        ↓
Jika settlement:
  - Member status → active
  - Perpanjang membership_expiry
  - Generate QR code member
  - Kirim email welcome/konfirmasi
```

---

## 4. QR Code Check-in System

```
Member datang ke gym
        ↓
Admin/Kasir buka halaman /scan
        ↓
Scan QR code member via webcam
  (menggunakan @zxing/library atau html5-qrcode)
        ↓
POST /scan/validate
  → Validasi QR code data (member_id, member_code)
        ↓
Cek status member (harus active & belum expired)
        ↓
POST /scan/checkin
  → Buat record MemberCheckin
  → Update last_checkin di tabel members
  → Update daily_visitors statistik
        ↓
Tampilkan info member (nama, foto, status)
```

---

## 5. Forward Chaining AI System

### Alur Rekomendasi Jadwal Latihan

```
Member isi profil kebugaran:
  - Tujuan: turun_bb | naik_otot | jaga_kebugaran
  - Level: pemula | menengah | mahir
  - Hari tersedia: 2–5 hari/minggu
        ↓
ForwardChainingService::recommend($profile)
        ↓
Load semua FcRule yang active dari database
  (diurutkan berdasarkan kode_rule untuk determinisme)
        ↓
Forward Chaining Inference Loop:
  FOR each rule:
    IF tujuan == rule.tujuan
    AND level == rule.level (atau 'semua')
    AND hari_min <= hari_tersedia <= hari_max
    THEN FIRE rule → return FcRule
        ↓
WorkoutScheduleGeneratorService::generate($member, $rule)
        ↓
Generasi jadwal per hari berdasarkan:
  - Program dari FcRule (misal: ppl_3hari, fullbody_4hari)
  - PROGRAM_KATEGORI_MAP: mapping program → kategori exercise
  - Database exercise yang sesuai kategori
        ↓
Simpan ke:
  - workout_schedules (jadwal keseluruhan)
  - schedule_details (detail per hari, per exercise)
        ↓
Member bisa mulai log latihan (mark-done / skip)
```

### Struktur Knowledge Base (FcRule)

| Field | Deskripsi |
|-------|-----------|
| `kode_rule` | ID unik rule (R01, R02, dst.) |
| `tujuan` | turun_bb / naik_otot / jaga_kebugaran |
| `level` | pemula / menengah / mahir / semua |
| `hari_min` | Minimum hari latihan per minggu |
| `hari_max` | Maksimum hari latihan per minggu |
| `nama_program` | Nama program latihan yang direkomendasikan |
| `kode_program` | Kode program (untuk mapping ke generator) |
| `is_active` | Apakah rule aktif |

---

## 6. Email Notification System

### Trigger Email

| Event | Template | Penerima |
|-------|----------|---------|
| Registrasi member selesai | `welcome_member` | Member |
| H-7 sebelum expired | `renewal_reminder` | Member |
| H-3 sebelum expired | `renewal_reminder` | Member |
| H-1 sebelum expired | `renewal_reminder` | Member |
| User baru dibuat oleh admin | `user_created` | User baru |
| Reset password oleh admin | `user_password_reset` | User |
| Kirim email test template | Custom template | Admin |

### Template System

EmailTemplate mendukung variabel dinamis seperti:
- `{{member_name}}` → Nama member
- `{{expiry_date}}` → Tanggal expired
- `{{membership_plan}}` → Nama plan
- `{{renewal_url}}` → Link perpanjangan

Template disimpan di database dengan versioning (riwayat perubahan).

---

## 7. Report System

### Data Sources

```
ReportService
    ├── getRevenueData()      → transactions table
    ├── getMemberData()       → members table
    ├── getVisitorData()      → daily_visitors table
    └── getRenewalData()      → renewal_transactions table
```

### Export Flow

```
User klik "Export Excel/PDF"
        ↓
GET /reports/export/excel?type=revenue&from=...&to=...
        ↓
ReportController::exportExcel()
        ↓
Maatwebsite Excel → TransactionsExport class
        ↓
Download file .xlsx
```

---

## 8. Activity Log System

Setiap aksi penting dicatat melalui `ActivityLogger`:

```php
ActivityLogger::log('member_created', 'Membuat member baru: ' . $member->name);
```

Record disimpan di tabel `activity_logs` dengan:
- `user_id` → siapa yang melakukan aksi
- `action` → jenis aksi
- `description` → deskripsi detail
- `ip_address`, `user_agent` → untuk audit

---

## 9. Data Flow Diagram

```
┌─────────┐    ┌────────────┐    ┌─────────────┐
│  Admin  │───▶│  Members   │───▶│ Transactions│
└─────────┘    └────────────┘    └─────────────┘
                    │                    │
                    ▼                    ▼
              ┌──────────┐      ┌─────────────────┐
              │ Checkins │      │ Midtrans Gateway │
              └──────────┘      └─────────────────┘
                    │
                    ▼
           ┌──────────────────┐
           │ WorkoutSchedules │
           │  (via FC AI)     │
           └──────────────────┘
                    │
                    ▼
            ┌─────────────┐
            │ WorkoutLogs  │
            └─────────────┘
```
