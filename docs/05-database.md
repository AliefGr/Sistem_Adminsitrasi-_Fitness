# 🗄️ Database Schema — SI-BG

## Daftar Tabel

| Tabel | Deskripsi |
|-------|-----------|
| `users` | Akun pengguna sistem (admin, kasir, member) |
| `members` | Data member gym |
| `membership_plans` | Paket keanggotaan (bulanan, tahunan, dll.) |
| `transactions` | Transaksi pembayaran utama |
| `renewal_transactions` | Transaksi perpanjangan keanggotaan |
| `invoices` | Invoice transaksi |
| `member_checkins` | Riwayat check-in/absensi member |
| `daily_visitors` | Pengunjung harian (non-member) |
| `member_fitness_profiles` | Profil kebugaran member |
| `fc_rules` | Knowledge base Forward Chaining |
| `exercises` | Database latihan/exercise |
| `workout_schedules` | Jadwal latihan member |
| `schedule_details` | Detail latihan per hari |
| `workout_logs` | Log latihan (selesai/skip) |
| `email_templates` | Template email yang dikustomisasi |
| `email_template_versions` | Riwayat versi template email |
| `activity_logs` | Audit log aktivitas pengguna |
| `notifications` | Notifikasi sistem |
| `roles` | Role (dari Spatie Permission) |
| `permissions` | Permission (dari Spatie Permission) |
| `model_has_roles` | Pivot: user ↔ role |
| `model_has_permissions` | Pivot: user ↔ permission |
| `role_has_permissions` | Pivot: role ↔ permission |
| `sessions` | Session data |
| `cache` | Cache data |
| `jobs` | Queue jobs |
| `failed_jobs` | Failed queue jobs |

---

## ERD (Entity Relationship)

```
users ──────────────────── members
  │                           │
  │ (role: member)            │
  │                           ├── membership_plans
  │                           │
  │                           ├── transactions
  │                           │      └── invoices
  │                           │
  │                           ├── renewal_transactions
  │                           │
  │                           ├── member_checkins
  │                           │
  │                           └── member_fitness_profiles
  │                                       │
  │                                       ▼
  │                           workout_schedules
  │                                   │
  │                                   └── schedule_details
  │                                           │
  │                                   exercises (FK: exercise_id)
  │
  └── activity_logs
```

---

## Detail Schema Per Tabel

### `users`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| name | varchar | Nama lengkap |
| email | varchar unique | |
| password | varchar | bcrypt |
| two_factor_secret | text nullable | 2FA secret |
| two_factor_recovery_codes | text nullable | |
| google_id | varchar nullable | Google OAuth ID |
| google_token | text nullable | |
| google_avatar | varchar nullable | |
| employee_id | varchar nullable | ID karyawan (jika staf) |
| position | varchar nullable | Jabatan |
| phone | varchar nullable | |
| remember_token | varchar nullable | |
| email_verified_at | timestamp nullable | |
| created_at / updated_at | timestamp | |

### `members`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| user_id | bigint FK nullable | Terhubung ke akun user (jika ada) |
| membership_plan_id | bigint FK nullable | |
| registration_transaction_id | bigint FK nullable | Transaksi registrasi awal |
| member_code | varchar unique | BG + tahun + bulan + 4 digit random |
| card_number | varchar unique | BG + tahun + 6 digit random |
| name | varchar | |
| email | varchar | |
| phone | varchar nullable | |
| gender | enum | male/female |
| address | text nullable | |
| birth_date | date nullable | |
| photo | varchar nullable | Path foto di storage |
| qr_code_path | varchar nullable | Path QR code di storage |
| join_date | date | |
| membership_expiry | datetime nullable | |
| status | enum | active/pending/expired/suspended |
| member_type | enum | umum/pelajar |
| payment_status | varchar nullable | |
| emergency_contact | varchar nullable | |
| card_printed_at | datetime nullable | |
| last_checkin | datetime nullable | |
| created_at / updated_at | timestamp | |

### `membership_plans`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| name | varchar | Nama paket |
| type | enum | daily/monthly/quarterly/yearly |
| price | decimal | |
| duration_days | int | Durasi dalam hari |
| features | json nullable | List fitur |
| description | text nullable | |
| is_active | boolean | |

### `transactions`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| member_id | bigint FK nullable | |
| transaction_code | varchar unique | Kode unik transaksi |
| type | enum | registration/renewal/daily_visit |
| status | enum | pending/paid/settlement/cancel/expire |
| total_amount | decimal | |
| payment_method | varchar nullable | cash/midtrans |
| snap_token | text nullable | Token Midtrans Snap |
| gateway_order_id | varchar nullable | |
| midtrans_transaction_id | varchar nullable | |
| plan_name | varchar nullable | |
| customer_name | varchar nullable | Nama pelanggan (non-member) |
| customer_email | varchar nullable | |
| customer_phone | varchar nullable | |
| notes | text nullable | |
| paid_at | timestamp nullable | |
| created_at / updated_at | timestamp | |

### `member_checkins`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| member_id | bigint FK | |
| workout_schedule_id | bigint FK nullable | |
| check_in_time | datetime | |
| check_out_time | datetime nullable | |
| notes | text nullable | |

### `member_fitness_profiles`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| member_id | bigint FK unique | |
| tujuan | enum | turun_bb/naik_otot/jaga_kebugaran |
| level | enum | pemula/menengah/mahir |
| hari_tersedia | int | Jumlah hari latihan per minggu (2–5) |
| tinggi_badan | decimal nullable | cm |
| berat_badan | decimal nullable | kg |
| catatan | text nullable | |

### `fc_rules`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| kode_rule | varchar unique | R01, R02, dst. |
| tujuan | enum | turun_bb/naik_otot/jaga_kebugaran |
| level | enum | pemula/menengah/mahir/semua |
| hari_min | int | Min hari latihan |
| hari_max | int | Max hari latihan |
| nama_program | varchar | Nama program yang direkomendasikan |
| kode_program | varchar | Kode untuk mapping ke generator |
| deskripsi | text nullable | |
| is_active | boolean | |

### `exercises`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| nama | varchar | Nama latihan |
| kategori | varchar | Chest/Back/Legs/Shoulders/Arms/Core/Cardio |
| deskripsi | text nullable | |
| set_default | int nullable | Default jumlah set |
| rep_default | int nullable | Default jumlah rep |
| durasi_menit | int nullable | Untuk latihan berbasis waktu |
| video_path | varchar nullable | |
| video_path_side | varchar nullable | |

### `workout_schedules`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| member_id | bigint FK | |
| fc_rule_id | bigint FK | Rule yang digunakan |
| nama_jadwal | varchar | |
| status | enum | aktif/selesai/dibatalkan |
| mulai_tanggal | date | |
| selesai_tanggal | date nullable | |

### `schedule_details`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| workout_schedule_id | bigint FK | |
| exercise_id | bigint FK | |
| hari | varchar | senin/selasa/.../minggu |
| urutan | int | Urutan latihan dalam hari |
| jumlah_set | int | |
| jumlah_rep | int nullable | Nullable (untuk latihan berbasis waktu) |
| durasi_menit | int nullable | |
| catatan | text nullable | |

### `activity_logs`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| user_id | bigint FK nullable | |
| action | varchar | Jenis aksi (member_created, dll.) |
| description | text | Detail deskripsi |
| ip_address | varchar nullable | |
| user_agent | text nullable | |
| created_at | timestamp | |

### `email_templates`
| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | bigint PK | |
| name | varchar | Nama template |
| slug | varchar unique | Identifier unik (welcome_member, dll.) |
| subject | varchar | |
| body | longtext | HTML/konten email |
| variables | json nullable | Daftar variabel yang tersedia |
| is_active | boolean | |
| description | text nullable | |

---

## Relasi Penting

```php
// Member
Member::membershipPlan()       → belongsTo(MembershipPlan)
Member::user()                 → belongsTo(User)
Member::transactions()         → hasMany(Transaction)
Member::checkins()             → hasMany(MemberCheckin)
Member::fitnessProfile()       → hasOne(MemberFitnessProfile)
Member::workoutSchedules()     → hasMany(WorkoutSchedule)
Member::workoutLogs()          → hasMany(WorkoutLog)

// WorkoutSchedule
WorkoutSchedule::scheduleDetails() → hasMany(ScheduleDetail)
WorkoutSchedule::member()          → belongsTo(Member)
WorkoutSchedule::fcRule()          → belongsTo(FcRule)

// ScheduleDetail
ScheduleDetail::exercise()     → belongsTo(Exercise)

// Transaction
Transaction::member()          → belongsTo(Member)
```
