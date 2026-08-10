# 🔍 Analisis Kualitas Kode — SI-BG

> Dokumen ini berisi temuan masalah kualitas kode beserta rekomendasi perbaikannya.
> Tujuannya bukan untuk mengkritik, tapi sebagai panduan improvement ke depannya.

---

## 🔴 Masalah Kritis (High Priority)

### 1. God Controller — `KasirController.php` (854 baris)

**Masalah**: `KasirController` mengandung terlalu banyak tanggung jawab dalam satu class:
- Manajemen member baru
- Perpanjangan keanggotaan
- Transaksi harian visitor
- Statistik & reporting
- Konfirmasi pembayaran

**Dampak**: Sulit dibaca, sulit ditest, sulit di-maintain. Satu perubahan kecil bisa berdampak ke banyak fitur.

**Rekomendasi**:
```
KasirController (854 baris)
    ↓ split menjadi:
├── KasirDashboardController   ← index, stats, overview
├── KasirMemberController      ← pendaftaran & konfirmasi member
├── KasirVisitorController     ← daily visitor transactions
└── KasirTransactionController ← pending transactions, confirm, cancel
```

---

### 2. God Controller Lainnya

| File | Ukuran | Masalah |
|------|--------|---------|
| `PaymentController.php` | 35 KB | Menangani terlalu banyak flow payment |
| `RenewalController.php` | 30 KB | Perlu dipecah ke service lebih lanjut |
| `ReportController.php` | 21 KB | Logika kalkulasi belum semua dipindah ke ReportService |

---

### 3. Fat Model — `Member.php` (548 baris)

**Masalah**: Model `Member` mengandung:
- Banyak business logic (QR code generation, status logic)
- Method yang seharusnya ada di service
- Commented-out code yang menumpuk
- `toInertiaArray()` — transformasi data sebaiknya di Controller atau menggunakan `ApiResource`

**Contoh masalah:**
```php
// ❌ QR code generation di dalam Model
public function getQRCodeImage()
{
    // 40+ baris logika image generation
    // Seharusnya di QRCodeService
}
```

**Rekomendasi**:
```
Member Model (548 baris)
    ↓ extract ke:
├── QRCodeService             ← Logika generate QR code
├── MemberResource (Laravel)  ← Transformasi data (mengganti toInertiaArray)
└── Member Model (hanya relasi, accessor, scope)
```

---

### 4. Debug Routes Terbuka di Production

**Masalah** (`routes/web.php` baris 300-371):
```php
// ⚠️ BAHAYA! Tidak ada middleware auth, bisa diakses siapa saja
Route::get('/debug/midtrans/{transaction}', function ($transactionId) {
    // Expose internal transaction data & Midtrans config
});

Route::get('/test-callback/{transaction}', function ($transactionId) {
    // Simulate payment callback — bisa digunakan untuk fraud!
});
```

**Dampak**: Kebocoran informasi konfigurasi, potensi penipuan pembayaran.

**Rekomendasi**: Hapus atau bungkus dengan middleware `auth` + `role:super-admin` + `app.env == local`.

---

### 5. Report Routes Tanpa Auth Middleware

**Masalah** (`routes/web.php` baris 222-258):
```php
// ❌ Tidak ada middleware auth!
Route::get('/reports/revenue', [ReportController::class, 'revenue']);
Route::get('/reports/members', [ReportController::class, 'members']);
// dll.
```

**Dampak**: Siapapun bisa mengakses data laporan gym tanpa login.

**Rekomendasi**: Bungkus semua route reports dalam middleware grup:
```php
Route::middleware(['auth', 'role_or_permission:admin|super-admin'])->group(function () {
    Route::get('/reports/revenue', [...]);
    // ...
});
```

---

## 🟡 Masalah Sedang (Medium Priority)

### 6. File di Lokasi Salah

**Masalah**: Ada `app/Models/TransactionService.php` yang isinya hanya stub kecil:
```
app/Models/TransactionService.php  ← SALAH (121 byte, seharusnya di Services/)
app/Services/TransactionService.php ← Yang benar, sudah ada di sini
```

**Rekomendasi**: Hapus `app/Models/TransactionService.php` karena menyebabkan kebingungan.

---

### 7. Notification Model Kosong

**Masalah**: `app/Models/Notification.php` hanya 115 byte (hampir kosong):
```php
class Notification extends Model
{
    // Kosong
}
```

Tidak ada di-gunakan secara aktif di codebase. Kemungkinan placeholder yang dilupakan.

**Rekomendasi**: Implementasikan atau hapus jika tidak dipakai.

---

### 8. Inkonsistensi Naming Convention

#### a. Hook Files (Frontend)
```
❌ Inkonsisten:
useAuth.ts          ← camelCase
use-appearance.tsx  ← kebab-case
use-clipboard.ts    ← kebab-case
use-mobile.tsx      ← kebab-case
```

**Rekomendasi**: Pilih satu konvensi (direkomendasikan: `kebab-case` untuk file, sesuai standar React community):
```
✅ Konsisten:
use-auth.ts
use-appearance.tsx
use-clipboard.ts
use-mobile.tsx
```

#### b. PHP Comment Style
Di `Member.php`, komentar menggunakan beragam style:
```php
// DITAMBAHKAN
// ✅ TAMBAH INI
// ✅ PERBAIKI
// 🔥
```
Sebaiknya gunakan standar PHPDoc `/** ... */` untuk public methods.

---

### 9. Commented-Out Code Menumpuk

Banyak ditemukan kode yang di-comment di berbagai file:

**`Member.php`** (~50+ baris commented out):
```php
// public function canCheckIn()
// {
//     return $this->isActive() && !$this->isExpired();
// }

// public function getPhotoUrlAttribute()
// {
//     ...
// }
```

**`routes/web.php`** (banyak route lama yang di-comment):
```php
// Route::get('/admin/dashboard', [DashboardControlle::class, 'index'])
//     ->name('admin.dashboard');
// Route::get('/kasir', [KasirController::class, 'index'])->name('kasir.index'); // duplikat
```

**Rekomendasi**: Hapus commented-out code. Gunakan Git untuk melihat history jika diperlukan.

---

### 10. Dashboard Router yang Terlalu Besar

**Masalah**: `resources/js/Pages/dashboard.tsx` (20KB) berisi logika routing berdasarkan role yang sangat panjang. Sebaiknya logic ini lebih ringkas.

**Rekomendasi**: Pisahkan ke komponen/helper yang lebih kecil:
```tsx
// Sekarang: satu file besar 20KB
// Rekomendasi: pisahkan ke:
// - AdminDashboard.tsx
// - MemberDashboard.tsx
// - DashboardRouter.tsx (hanya routing logic)
```

---

### 11. Duplikasi Logic `canCheckIn()`

**Masalah di `Member.php`**:
```php
// Ada 2 definisi canCheckIn() — satu aktif, satu di-comment:
public function canCheckIn(): bool  // baris 104 (aktif)
{
    return $this->isActive() && !$this->isExpired();
}

// public function canCheckIn()      // baris 256-259 (di-comment)
// {
//     return $this->isActive() && !$this->isExpired();
// }
```

---

### 12. `HandleInertiaRequests` — Shared Props Tidak Terstruktur

**Masalah**: Method `share()` di `HandleInertiaRequests.php` memiliki banyak variabel session yang tidak terstruktur:
```php
return [
    ...parent::share($request),
    'name' => ...,
    'auth' => ...,
    'flash' => [...],
    'sidebarOpen' => ...,
    // Di luar array flash tapi masih session data:
    'receipt_number' => $request->session()->get('receipt_number'),
    'visitor_name' => ...,
    // dll.
];
```

**Rekomendasi**: Pindahkan semua session flash ke dalam array `flash`:
```php
'flash' => [
    'success' => ...,
    'error' => ...,
    'receipt' => [
        'receipt_number' => ...,
        'visitor_name' => ...,
    ],
    'scan' => [
        'success' => ...,
        'error' => ...,
    ],
],
```

---

## 🟢 Masalah Kecil (Low Priority)

### 13. Tidak Ada TypeScript Interface yang Lengkap

**Masalah**: `resources/js/types/index.d.ts` hanya 1744 byte — terlalu sedikit untuk aplikasi sebesar ini. Banyak props di halaman-halaman tidak memiliki tipe yang proper (kemungkinan menggunakan `any` atau tidak ada typing sama sekali).

**Rekomendasi**: Buat tipe untuk setiap entitas utama:
```ts
// types/member.ts
interface Member {
    id: number;
    name: string;
    member_code: string;
    status: 'active' | 'pending' | 'expired' | 'suspended';
    // ...
}
```

---

### 14. Banyak File Markdown Skripsi di Root

File-file ini seharusnya tidak ada di root project:
```
bab3_final.md
bab4_final.md
bab4_implementasi.md
bab4_skripsi.md
bab5_penutup.md
design.md
kebutuhan_sistem_skripsi.md
skripsi.md
tasks.md
requirements.md
```

**Rekomendasi**: Pindahkan ke folder `docs/skripsi/` atau `docs/research/` agar root lebih bersih.

---

### 15. File Sisa Testing di Root

```
test_email.php      ← Script test email
test_groq.php       ← Script test Groq AI
test_xai.php        ← Script test xAI
tes.txt             ← File teks tidak jelas
only(['status'      ← File dengan nama aneh
toArray())          ← File dengan nama aneh
```

**Rekomendasi**: Hapus file-file ini dari root project.

---

### 16. Chatbot Controller Masih Experimental

`ChatbotController.php` (5.6KB) mengintegrasikan AI chatbot tapi:
- Belum production-ready
- Menggunakan Groq/xAI API (test files di root)
- Tidak ada error handling yang baik

**Rekomendasi**: Tandai sebagai experimental atau pindahkan ke branch terpisah.

---

## ✅ Yang Sudah Bagus

| Aspek | Keterangan |
|-------|------------|
| **Service Layer** | ForwardChainingService & WorkoutScheduleGeneratorService well-structured |
| **RBAC** | Penggunaan Spatie Permission sudah baik |
| **Model Boot Events** | Auto-generate member code & card number di boot() sudah clean |
| **Model Scopes** | `scopeActive()`, `scopeExpired()`, `scopeNeedsRenewal()` reusable |
| **Inertia Props** | Sharing auth user, flash, roles ke frontend sudah benar |
| **Payment Integration** | Webhook Midtrans + signature verification ada |
| **Export System** | Dedicated Export classes menggunakan Maatwebsite Excel |
| **Email Template Versioning** | Bisa restore ke versi lama |
| **Activity Logging** | Ada audit trail untuk setiap aksi penting |
| **Two-Factor Auth** | Sudah diimplementasikan |

---

## 📋 Prioritas Perbaikan

| Prioritas | Item | Estimasi |
|-----------|------|----------|
| 🔴 Kritis | Hapus debug routes di production | 30 menit |
| 🔴 Kritis | Tambah middleware auth ke report routes | 30 menit |
| 🔴 Kritis | Pecah KasirController ke beberapa controller | 2-3 hari |
| 🟡 Medium | Hapus commented-out code di Member.php | 1 jam |
| 🟡 Medium | Perbaiki naming convention hooks frontend | 1 jam |
| 🟡 Medium | Hapus `app/Models/TransactionService.php` | 15 menit |
| 🟡 Medium | Perbaiki struktur shared props Inertia | 1-2 jam |
| 🟢 Rendah | Buat TypeScript interfaces lengkap | 2-3 hari |
| 🟢 Rendah | Pindahkan file skripsi ke subfolder | 30 menit |
| 🟢 Rendah | Hapus file testing dari root | 15 menit |
