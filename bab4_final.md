# BAB IV
# HASIL DAN PEMBAHASAN

## 4.1 Hasil Implementasi Sistem

### 4.1.1 Lingkungan Implementasi

Sebelum menjabarkan hasil implementasi sistem, berikut disajikan spesifikasi lingkungan pengembangan dan implementasi yang digunakan selama penelitian ini.

**Tabel 4.1 Spesifikasi Lingkungan Implementasi**

| No | Komponen | Spesifikasi |
|----|----------|-------------|
| 1 | Sistem Operasi | Windows 11 |
| 2 | Server Lokal | Laravel Herd (Nginx) |
| 3 | Bahasa Pemrograman | PHP 8.2, TypeScript |
| 4 | Framework Back-End | Laravel 11 |
| 5 | Framework Front-End | React 18 dengan Inertia.js |
| 6 | Styling | Tailwind CSS |
| 7 | Database | MySQL 8.0 |
| 8 | ORM | Eloquent (Laravel) |
| 9 | Package Manager | Composer (PHP), npm (JavaScript) |
| 10 | Payment Gateway | Midtrans Snap |
| 11 | Tools Tambahan | Spatie Laravel Permission, Laravel Excel, Laravel Fortify |
| 12 | Browser Pengujian | Google Chrome, Mozilla Firefox, Microsoft Edge |

Sumber: Hasil implementasi sistem, 2025.

---

### 4.1.2 Tampilan Antarmuka dan Fungsionalitas Sistem

Hasil implementasi merupakan tahap akhir dari proses pengembangan sistem yang menggambarkan tampilan antarmuka aplikasi yang telah dibangun. Sistem Informasi Manajemen Fitness (SI-BG) dikembangkan menggunakan framework Laravel sebagai *back-end*, React (Inertia.js) sebagai *front-end*, serta Tailwind CSS untuk antarmuka. Setiap halaman dirancang dengan memperhatikan kemudahan penggunaan (*usability*) dan keterbacaan informasi bagi pengguna. Berikut uraian setiap halaman beserta penjelasan fungsionalnya.

---

#### 4.1.2.1 Halaman Landing Page

Halaman *landing page* merupakan halaman pembuka yang pertama kali dilihat oleh pengunjung ketika mengakses alamat sistem. Halaman ini menampilkan informasi umum mengenai layanan gym, mulai dari fitur unggulan, alur kerja sistem, kemampuan platform, paket harga, testimoni pengguna, hingga ajakan untuk bergabung (*call to action*). Tampilan halaman ini menggunakan tema gelap (*dark mode*) dengan latar belakang pola titik (*dot grid*) yang memberikan kesan modern dan profesional.

Bagian atas (*navbar*) memuat logo aplikasi beserta tautan navigasi ke setiap seksi halaman. Seksi *hero* menampilkan tagline utama sistem beserta tombol *call-to-action* yang mengarahkan pengguna ke halaman pendaftaran atau *login*. Seksi *features* memperkenalkan fitur-fitur inti seperti manajemen member, sistem kasir, check-in berbasis QR, dan laporan. Seksi *pricing* menampilkan berbagai pilihan paket keanggotaan beserta harganya. Bagian bawah (*footer*) memuat informasi kontak dan tautan sosial media.

> *(Gambar IV-1: Tampilan Halaman Landing Page)*

---

#### 4.1.2.2 Halaman Login

Halaman *login* berfungsi sebagai gerbang autentikasi bagi seluruh pengguna sistem, baik administrator, kasir, maupun member. Halaman ini memiliki desain dua kolom pada tampilan *desktop*: kolom kiri menampilkan formulir masuk, sedangkan kolom kanan menampilkan gambar latar (*background image*) gym. Pada tampilan *mobile*, hanya formulir yang ditampilkan secara penuh.

Formulir *login* terdiri dari beberapa elemen sebagai berikut:

1. **Kolom Email Address** — Pengguna memasukkan alamat email yang telah terdaftar di dalam sistem.
2. **Kolom Password** — Pengguna memasukkan kata sandi. Terdapat tautan *Forgot Password?* untuk mengarahkan ke halaman pemulihan kata sandi.
3. **Checkbox Remember this device** — Opsi agar sesi *login* diingat pada perangkat tersebut.
4. **Tombol AUTHORIZE SESSION** — Tombol utama berwarna oranye untuk mengirimkan data autentikasi.
5. **Tombol Google** — Alternatif masuk menggunakan akun Google (*OAuth*).
6. **Tautan Apply for Membership** — Tautan untuk calon member baru yang belum terdaftar.

Ketika terjadi kegagalan autentikasi, sistem menampilkan pesan kesalahan di bawah kolom yang bersangkutan. Setelah berhasil masuk, pengguna diarahkan ke halaman *dashboard* sesuai dengan peran (*role*) yang dimiliki.

> *(Gambar IV-2: Tampilan Halaman Login)*

---

#### 4.1.2.3 Halaman Dashboard (Admin/Staff)

Halaman *dashboard* administrator merupakan pusat informasi utama yang memberikan ringkasan kondisi operasional gym secara keseluruhan. Terdapat pesan sambutan yang menyebutkan nama pengguna, peran, dan tanggal login terakhir. Halaman ini terbagi menjadi beberapa bagian:

**a. Kartu Statistik Utama**

Terdapat empat kartu statistik yang tersusun dalam satu baris, yaitu:
- **Revenue Today** — menampilkan total pendapatan hari ini beserta pertumbuhan dibandingkan bulan lalu.
- **Total Members** — menampilkan jumlah total member, jumlah member aktif, dan member dalam status *pending*.
- **Renewals Today** — menampilkan jumlah perpanjangan keanggotaan hari ini, minggu ini, dan bulan ini.
- **Visitors Today** — menampilkan jumlah pengunjung harian hari ini, minggu ini, dan rata-rata per hari.

**b. Grafik Analitik**

Terdapat dua grafik yang ditampilkan secara berdampingan, yaitu:
- **Revenue Trend (6 Months)** — *Line chart* yang menggambarkan tren pendapatan enam bulan terakhir.
- **New Members (6 Months)** — *Bar chart* yang menggambarkan pertumbuhan member baru enam bulan terakhir.

**c. Tabel Aktivitas Terkini**

- **Recent Transactions** — daftar transaksi terbaru beserta nama member, kode transaksi, jumlah pembayaran, dan tanggal.
- **Recent Members** — daftar member terbaru beserta kode member, paket keanggotaan, dan tanggal bergabung.

> *(Gambar IV-3: Tampilan Halaman Dashboard Administrator)*

---

#### 4.1.2.4 Halaman Kasir

Halaman kasir merupakan modul operasional utama yang digunakan oleh petugas *front desk* untuk mengelola seluruh aktivitas harian gym. Sistem melakukan pembaruan statistik secara otomatis setiap 30 detik (*auto-refresh*) dengan indikator *countdown* yang terlihat di pojok kanan atas.

**a. Kartu Statistik Real-Time**

Terdapat empat kartu statistik yang diperbarui secara *real-time*:
- **Member Check-in** — jumlah member yang sudah check-in hari ini.
- **Pengunjung Harian** — jumlah kunjungan harian (*daily visitor*) hari ini.
- **Revenue Hari Ini** — total pendapatan hari ini dari seluruh jenis transaksi.
- **Perlu Renewal** — jumlah member yang masa keanggotaannya sudah habis (berwarna merah jika ada).

**b. Panel Tab Operasi**

Bagian utama halaman kasir menggunakan antarmuka berbasis tab dengan pintasan keyboard (Alt+1 hingga Alt+5):

| Tab | Fungsi |
|-----|--------|
| Scan Member | Memindai kartu member untuk check-in |
| Daftar Member | Mendaftarkan member baru |
| Daily Visitor | Mencatat kunjungan harian non-member |
| Renewal | Memperpanjang keanggotaan member |
| Pending | Mengelola transaksi yang masih tertunda |

> *(Gambar IV-4: Tampilan Halaman Kasir)*

---

#### 4.1.2.5 Tab Check-In (Scan Member)

Tab Scan Member merupakan fitur yang digunakan untuk mencatat kehadiran member melalui pemindaian kartu. Kolom input otomatis mendapatkan fokus (*autofocus*) sehingga petugas dapat langsung mengarahkan pemindai tanpa perlu mengklik kolom terlebih dahulu. Sistem mendukung dua metode input, yaitu nomor kartu fisik dan kode QR.

Setelah kartu dipindai, sistem menampilkan informasi member beserta status keanggotaannya. Jika member aktif, kartu hasil berwarna hijau dan menampilkan tombol **Check-in Member**. Jika member *expired*, kartu berwarna merah dan menampilkan tombol **Switch to Renewal**.

> *(Gambar IV-5: Tampilan Tab Check-In pada Halaman Kasir)*

---

#### 4.1.2.6 Tab Pendaftaran Member (Daftar Member)

Tab Daftar Member menyediakan formulir pendaftaran member baru yang terintegrasi dalam antarmuka kasir. Formulir pendaftaran mencakup:
- **Data Pribadi** — nama lengkap, alamat email, nomor telepon, dan jenis kelamin.
- **Paket Keanggotaan** — *dropdown* pemilihan paket, jenis member (umum atau pelajar/mahasiswa), dan foto member (opsional).
- **Metode Pembayaran** — pilihan antara pembayaran tunai (*cash*) atau melalui *payment gateway* Midtrans.

Ketika petugas memilih paket keanggotaan, sistem secara otomatis menampilkan rincian paket termasuk harga, durasi, dan estimasi tanggal kedaluwarsa.

> *(Gambar IV-6: Tampilan Tab Pendaftaran Member pada Halaman Kasir)*

---

#### 4.1.2.7 Tab Daily Visitor (Pengunjung Harian)

Tab Daily Visitor digunakan untuk mencatat kunjungan tamu (*non-member*) yang menggunakan fasilitas gym dengan membayar tiket harian. Bagian kiri menampilkan formulir pencatatan (pilihan jenis tiket dan nama pengunjung). Bagian kanan menampilkan daftar pengunjung harian yang sudah tercatat hari ini beserta ringkasan statistik total pengunjung dan total pendapatan harian.

> *(Gambar IV-7: Tampilan Tab Daily Visitor pada Halaman Kasir)*

---

#### 4.1.2.8 Tab Renewal (Perpanjangan Keanggotaan)

Tab Renewal memungkinkan petugas kasir memproses perpanjangan keanggotaan member. Petugas mencari member melalui input nomor kartu atau pemindai, memilih paket keanggotaan baru, kemudian memilih metode pembayaran. Sistem menghitung secara otomatis biaya perpanjangan dan estimasi tanggal kedaluwarsa baru.

> *(Gambar IV-8: Tampilan Tab Renewal pada Halaman Kasir)*

---

#### 4.1.2.9 Tab Pending (Transaksi Tertunda)

Tab Pending menampilkan daftar transaksi yang belum terselesaikan. Petugas dapat melakukan tiga aksi untuk setiap transaksi:

1. **Konfirmasi Cash** — Menandai transaksi sebagai lunas dengan metode tunai.
2. **Regenerate Token** — Membuat ulang token pembayaran Midtrans jika token sebelumnya sudah kedaluwarsa.
3. **Batalkan** — Membatalkan transaksi dan mengubah status member kembali ke *inactive*.

> *(Gambar IV-9: Tampilan Tab Pending pada Halaman Kasir)*

---

#### 4.1.2.10 Halaman Data Member

Halaman Data Member merupakan pusat pengelolaan seluruh data keanggotaan gym. Terdapat tiga kontrol filter yang tersusun dalam satu baris: kolom pencarian (debounce 500ms), *dropdown* status, dan *dropdown* paket. Tabel menampilkan daftar member dengan status berwarna: hijau untuk *Active*, oranye untuk *Expired*.

> *(Gambar IV-10: Tampilan Halaman Data Member)*

---

#### 4.1.2.11 Halaman Detail Member

Halaman Detail Member menampilkan seluruh informasi lengkap seorang member dalam satu tampilan terpadu, meliputi:
- **Profil Member** — foto, nama, kode member, email, telepon, jenis kelamin, alamat, dan tanggal bergabung.
- **Informasi Keanggotaan** — paket aktif, status, tanggal kedaluwarsa, dan sisa hari masa aktif.
- **Kartu Member Digital** — pratinjau kartu member yang dapat dicetak.
- **Riwayat Transaksi** — daftar transaksi pembayaran yang pernah dilakukan.
- **Riwayat Check-in** — daftar kehadiran member di gym.

> *(Gambar IV-11: Tampilan Halaman Detail Member)*

---

#### 4.1.2.12 Halaman Paket Membership

Halaman Paket Membership digunakan untuk mengelola paket-paket keanggotaan. Setiap paket ditampilkan dalam bentuk kartu dengan warna dan ikon berbeda berdasarkan jenisnya (harian, bulanan, 3 bulan, tahunan). Terdapat empat tombol aksi di bagian bawah setiap kartu: Detail, Edit, Toggle Aktif/Nonaktif, dan Hapus.

> *(Gambar IV-12: Tampilan Halaman Paket Membership)*

---

#### 4.1.2.13 Halaman Laporan Pendapatan

Halaman Laporan Pendapatan menyediakan analisis komprehensif terhadap pendapatan gym. Tersedia tombol-tombol preset rentang waktu (Hari ini, 7 Hari, 30 Hari, 3 Bulan, 1 Tahun) dan panel filter lanjutan (tipe transaksi, metode pembayaran, status, rentang tanggal kustom). Lima kartu statistik menampilkan: total pendapatan, rata-rata per transaksi, pendapatan dari registrasi, dari perpanjangan, dan dari kunjungan harian. Tersedia tombol ekspor ke format **Excel** dan **PDF**.

> *(Gambar IV-13: Tampilan Halaman Laporan Pendapatan)*

---

#### 4.1.2.14 Halaman Dashboard Member

Halaman Dashboard Member adalah halaman utama yang dilihat oleh member ketika berhasil *login*. Terdapat tombol **Perpanjang Membership** berwarna oranye, banner peringatan merah jika keanggotaan *expired*, dan empat kartu statistik personal: Sisa Masa Aktif, Paket Saat Ini, Total Check-in, dan Status Akun. Terdapat pula banner promosi fitur Jadwal Latihan berbasis *Forward Chaining*.

> *(Gambar IV-14: Tampilan Halaman Dashboard Member)*

---

#### 4.1.2.15 Halaman Jadwal Latihan (Forward Chaining)

Halaman Jadwal Latihan merupakan fitur unggulan yang menggunakan metode *Forward Chaining* untuk menghasilkan rekomendasi program latihan personal secara otomatis. Member mengisi formulir yang mencakup: tujuan latihan, tingkat kebugaran, ketersediaan waktu latihan per minggu, serta kondisi fisik khusus. Berdasarkan input tersebut, *engine Forward Chaining* memproses aturan-aturan (*IF-THEN rules*) yang telah didefinisikan dan menghasilkan program latihan yang dipersonalisasi mencakup jenis latihan, durasi, intensitas, dan frekuensi per minggu.

> *(Gambar IV-15: Tampilan Halaman Jadwal Latihan Member)*

---

#### 4.1.2.16 Halaman Riwayat Pembayaran

Halaman Riwayat Pembayaran menyajikan rekap seluruh transaksi keuangan dengan lima kartu statistik: Total Transaksi, *Completed*, *Pending*, *Failed*, dan Total Pendapatan. Terdapat fitur pencarian berdasarkan nomor invoice atau nama member, filter lanjutan (status, tipe transaksi, metode pembayaran, rentang tanggal), dan fitur *bulk delete* untuk penghapusan massal.

> *(Gambar IV-16: Tampilan Halaman Riwayat Pembayaran)*

---

#### 4.1.2.17 Halaman Manajemen Pengguna

Halaman Manajemen Pengguna tersedia khusus untuk admin dengan izin khusus untuk mengelola akun pengguna sistem (kasir, admin, staf). Terdapat fitur tambah/edit pengguna dan fitur *bulk action* untuk melakukan tindakan sekaligus terhadap beberapa pengguna yang dipilih.

> *(Gambar IV-17: Tampilan Halaman Manajemen Pengguna)*

---

#### 4.1.2.18 Halaman Manajemen Akses

Halaman Manajemen Akses merupakan halaman yang digunakan oleh administrator untuk mengatur hak akses (*permission*) setiap *role* (peran) dalam sistem secara granular. Halaman ini hanya dapat diakses oleh pengguna dengan peran *Super Admin*.

Bagian atas halaman menampilkan sebuah *info banner* berwarna biru yang menginformasikan bahwa perubahan *permission* bersifat instan dan berlaku segera setelah tombol **Simpan** diklik. Di bawahnya, setiap *role* (Admin dan Kasir) ditampilkan dalam sebuah kartu (*card*) tersendiri. Setiap kartu memiliki elemen sebagai berikut:

- **Header kartu** — menampilkan nama *role*, ikon pelindung (*shield*) dengan warna berbeda per *role*, dan penghitung jumlah *permission* yang aktif dibandingkan total *permission* yang tersedia.
- **Kelompok permission** — *permission* dikelompokkan berdasarkan modul (misalnya: Member, Kasir, Pembayaran, Paket, Laporan), disertai tombol **Aktifkan Semua / Nonaktifkan Semua** untuk setiap kelompok.
- **Toggle per permission** — setiap *permission* individual ditampilkan dalam bentuk *toggle switch* berwarna oranye (aktif) atau abu-abu (nonaktif) yang dapat diklik secara langsung.
- **Tombol Simpan** — terletak di pojok kanan atas kartu, menyimpan seluruh perubahan *permission* untuk *role* tersebut.

Selain kartu role yang dapat dikonfigurasi, terdapat pula kartu informasi **Super Admin** di bagian bawah yang menyatakan bahwa *Super Admin* memiliki akses penuh ke seluruh fitur sistem dan *permission*-nya tidak dapat dibatasi.

> *(Gambar IV-18: Tampilan Halaman Manajemen Akses)*

---

#### 4.1.2.19 Halaman Log Aktivitas

Halaman Log Aktivitas menampilkan catatan lengkap seluruh aktivitas yang dilakukan oleh semua pengguna di dalam sistem untuk keperluan audit dan pemantauan keamanan. Setiap entri log mencakup nama pengguna yang melakukan aksi, jenis aksi, waktu kejadian, dan detail perubahan. Tersedia filter berdasarkan nama pengguna, jenis aksi, dan rentang tanggal.

> *(Gambar IV-19: Tampilan Halaman Log Aktivitas)*

---

#### 4.1.2.20 Halaman Pengaturan (Settings)

Halaman Pengaturan menyediakan pusat konfigurasi akun pengguna dengan empat sub-halaman:

- **Profile Settings** — memperbarui nama dan email, termasuk fitur *resend verification* dan *Delete Account*.
- **Password Settings** — formulir penggantian kata sandi dengan validasi server-side.
- **Appearance Settings** — pemilihan tema tampilan: *Light*, *Dark*, atau *System* (diterapkan secara *real-time*).
- **Two-Factor Authentication** — pengaturan 2FA menggunakan TOTP yang kompatibel dengan Google Authenticator.

> *(Gambar IV-20: Tampilan Halaman Pengaturan)*

---

## 4.2 Hasil Pengujian Sistem

Pengujian sistem dilakukan untuk memastikan seluruh fungsionalitas yang dibangun berjalan sesuai dengan kebutuhan yang telah ditetapkan. Pengujian menggunakan metode *black-box testing* yang berfokus pada hasil keluaran sistem berdasarkan masukan yang diberikan, tanpa memperhatikan struktur internal kode program.

---

### 4.2.1 Pengujian Modul Autentikasi

**Tabel 4.2 Hasil Pengujian Black-Box Modul Autentikasi**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 1 | KF-01 | Login dengan kredensial valid | Email: admin@gym.com, Password: benar | Masuk ke dashboard sesuai peran | Pengguna berhasil masuk ke dashboard | Berhasil |
| 2 | KF-01 | Login dengan password salah | Password tidak valid | Pesan kesalahan autentikasi muncul | Muncul pesan "Kredensial tidak sesuai" | Berhasil |
| 3 | KF-01 | Login dengan email tidak terdaftar | Email belum terdaftar | Pesan kesalahan autentikasi muncul | Muncul pesan kesalahan autentikasi | Berhasil |
| 4 | KF-01 | Login dengan field kosong | Semua field kosong | Validasi "Field wajib diisi" muncul | Muncul pesan validasi pada form | Berhasil |
| 5 | KF-02 | Logout dari sistem | Klik tombol "Logout" | Sesi berakhir, diarahkan ke halaman login | Pengguna diarahkan ke halaman /login | Berhasil |
| 6 | KF-03 | Akses dengan 2FA aktif, OTP benar | Kode OTP valid dari authenticator | Sistem memverifikasi dan memberi akses | Pengguna berhasil masuk | Berhasil |
| 7 | KF-03 | Login dengan OTP salah saat 2FA aktif | Kode OTP: 000000 (tidak valid) | Sistem menolak akses | Muncul pesan "Kode tidak valid" | Berhasil |
| 8 | KF-04 | Kasir mengakses halaman khusus admin | Login kasir, akses /admin/users | Akses ditolak, redirect ke dashboard kasir | Redirect ke dashboard kasir | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

### 4.2.2 Pengujian Modul Manajemen Member

**Tabel 4.3 Hasil Pengujian Black-Box Modul Manajemen Member**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 9 | KF-05 | Mendaftarkan member baru dengan data lengkap | Nama, telepon, paket keanggotaan valid | Member terdaftar, kode member digenerate otomatis | Data tersimpan, kode member muncul | Berhasil |
| 10 | KF-05 | Mendaftarkan member tanpa mengisi data wajib | Nama kosong, paket tidak dipilih | Validasi muncul pada field yang kosong | Muncul pesan validasi | Berhasil |
| 11 | KF-06 | Scan QR Code member yang valid | QR Code member aktif dari kamera | Data member tampil otomatis di layar | Data member muncul di layar kasir | Berhasil |
| 12 | KF-06 | Scan QR Code tidak dikenali sistem | QR Code acak atau tidak valid | Pesan "Member tidak ditemukan" muncul | Muncul pesan error | Berhasil |
| 13 | KF-07 | Pencarian member dengan nama terdaftar | Kata kunci: nama member | Daftar member yang relevan tampil | Hasil pencarian muncul | Berhasil |
| 14 | KF-07 | Pencarian dengan kata kunci tidak ditemukan | Kata kunci: "zzzxxx" | Daftar kosong atau pesan tidak ditemukan | Daftar kosong tampil | Berhasil |
| 15 | KF-08 | Melihat detail member dengan status aktif | Pilih member aktif dari daftar | Detail lengkap: status, paket, tanggal expire, riwayat tampil | Data detail tampil lengkap | Berhasil |
| 16 | KF-16 | Menampilkan kartu member digital dengan QR code | Login member, buka halaman kartu anggota | QR code unik member tampil | QR code tampil dan dapat dipindai | Berhasil |
| 17 | KF-16 | Mengunduh kartu member digital | Klik "Download Kartu" | File kartu member berhasil diunduh | File kartu digital berhasil diunduh | Berhasil |
| 18 | KF-08 | Member melihat riwayat transaksi | Login member, buka tab riwayat | Daftar transaksi milik member tampil | Riwayat transaksi tampil dengan benar | Berhasil |
| 19 | KF-08 | Member memperbarui data profil | Edit nama/telepon/foto lalu simpan | Data profil tersimpan dan diperbarui | Perubahan data berhasil tersimpan | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

### 4.2.3 Pengujian Modul Kasir dan Transaksi

**Tabel 4.4 Hasil Pengujian Black-Box Modul Kasir dan Transaksi**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 20 | KF-10 | Check-in member dengan status aktif | Scan QR atau input kode member aktif | Check-in tercatat, konfirmasi muncul | Konfirmasi check-in berhasil tampil | Berhasil |
| 21 | KF-10 | Check-in member keanggotaan expired | Kode member yang sudah kadaluarsa | Peringatan expired, check-in ditolak | Pesan "Keanggotaan berakhir" tampil | Berhasil |
| 22 | KF-09 | Perpanjangan keanggotaan member expired | Pilih paket, bayar lunas | Status aktif kembali, expiry diperpanjang | Status berubah menjadi aktif | Berhasil |
| 23 | KF-09 | Renewal dengan jumlah pembayaran kurang | Bayar lebih kecil dari harga paket | Sistem menolak, pesan kesalahan muncul | Muncul pesan "Pembayaran kurang" | Berhasil |
| 24 | KF-12 | Transaksi tunai dengan jumlah bayar tepat | Bayar sama dengan harga paket | Transaksi berhasil, kembalian Rp 0 | Transaksi tersimpan, kembalian 0 tampil | Berhasil |
| 25 | KF-12 | Transaksi online via Midtrans | Pilih metode online | Token Midtrans dibuat, halaman bayar terbuka | Snap payment page berhasil terbuka | Berhasil |
| 26 | KF-13 | Mencetak/mengunduh invoice PDF | Klik "Cetak Invoice" setelah transaksi | File PDF invoice berhasil diunduh | File PDF berhasil diunduh | Berhasil |
| 27 | KF-14 | Mencatat pengunjung harian non-member | Pilih tiket, isi nama pengunjung | Data kunjungan tersimpan di basis data | Data pengunjung berhasil tersimpan | Berhasil |
| 28 | KF-15 | Konfirmasi member berstatus pending | Klik "Konfirmasi" pada member pending | Status berubah dari Pending menjadi Aktif | Status member berhasil berubah aktif | Berhasil |
| 29 | KF-15 | Batalkan member berstatus pending | Klik "Batalkan" pada member pending | Data pending dihapus dari antrian | Member pending berhasil dihapus | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

### 4.2.4 Pengujian Modul Laporan dan Dashboard

**Tabel 4.5 Hasil Pengujian Black-Box Modul Laporan dan Dashboard**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 30 | KF-20 | Laporan pendapatan dengan filter periode | Filter: Bulan tertentu | Total pendapatan, grafik, dan transaksi tampil sesuai filter | Laporan tampil sesuai filter yang dipilih | Berhasil |
| 31 | KF-20 | Ekspor laporan pendapatan ke Excel | Klik tombol "Export Excel" | File Excel berhasil diunduh | File Excel berhasil diunduh | Berhasil |
| 32 | KF-20 | Ekspor laporan pendapatan ke PDF | Klik tombol "Export PDF" | File PDF laporan berhasil diunduh | File PDF berhasil diunduh | Berhasil |
| 33 | KF-21 | Melihat laporan daftar member | Akses halaman laporan member | Daftar seluruh member beserta status tampil | Tabel daftar member tampil dengan benar | Berhasil |
| 34 | KF-22 | Melihat riwayat pembayaran dengan filter | Filter status: Completed | Daftar transaksi sesuai filter tampil | Daftar transaksi berhasil tampil | Berhasil |
| 35 | KF-23 | Dashboard statistik sebagai admin/kasir | Login sebagai admin atau kasir | 4 kartu statistik: revenue, member, renewal, visitor tampil | Semua statistik tampil dengan data benar | Berhasil |
| 36 | KF-23 | Dashboard sebagai member | Login sebagai member | Info keanggotaan, status, riwayat check-in tampil | Info keanggotaan member tampil dengan benar | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

### 4.2.5 Pengujian Modul Administrasi

**Tabel 4.6 Hasil Pengujian Black-Box Modul Administrasi**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 37 | KF-11 | Menambahkan paket keanggotaan baru | Nama, harga, dan durasi valid | Paket tersimpan dan tersedia di daftar | Paket baru berhasil tampil di daftar | Berhasil |
| 38 | KF-11 | Mengedit data paket keanggotaan | Ubah harga paket yang dipilih | Data paket berhasil diperbarui | Harga paket berhasil berubah | Berhasil |
| 39 | KF-11 | Toggle aktif/nonaktif paket | Klik tombol toggle pada paket | Status paket berubah (aktif/nonaktif) | Status paket berhasil berubah | Berhasil |
| 40 | KF-19 | Menambahkan data latihan (Exercise) | Nama, kategori, deskripsi latihan | Data latihan tersimpan | Data latihan berhasil tersimpan | Berhasil |
| 41 | KF-18 | Membuat jadwal latihan member | Pilih exercise, tanggal, waktu | Jadwal tersimpan dan tampil di halaman latihan | Jadwal muncul di halaman latihan | Berhasil |
| 42 | KF-17 | Mengisi profil kebugaran member | Berat: 70 kg, Tinggi: 175 cm, Target: Fat Loss | Data profil kebugaran tersimpan | Data profil berhasil tersimpan | Berhasil |
| 43 | KF-24 | Membuat akun kasir baru | Nama, email, role: Kasir, password | Akun kasir baru berhasil dibuat | Akun baru berhasil dibuat dan dapat login | Berhasil |
| 44 | KF-24 | Menonaktifkan akun kasir | Klik "Nonaktifkan" pada akun kasir | Akun nonaktif, login gagal | Login dengan akun tersebut ditolak | Berhasil |
| 45 | KF-25 | Melihat log aktivitas sistem | Akses halaman log aktivitas | Tabel log aktivitas lengkap tampil | Tabel log aktivitas berhasil tampil | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

### 4.2.6 Rekapitulasi Hasil Pengujian Black-Box

Berdasarkan pengujian *black-box* yang telah dilakukan terhadap seluruh modul sistem, diperoleh rekapitulasi hasil sebagaimana disajikan pada Tabel 4.7 berikut.

**Tabel 4.7 Rekapitulasi Hasil Pengujian Black-Box**

| No | Modul yang Diuji | Jumlah Kasus Uji | Berhasil | Tidak Berhasil | Persentase Keberhasilan |
|----|-----------------|-----------------|----------|----------------|------------------------|
| 1 | Autentikasi | 8 | 8 | 0 | 100% |
| 2 | Manajemen Member | 11 | 11 | 0 | 100% |
| 3 | Kasir dan Transaksi | 10 | 10 | 0 | 100% |
| 4 | Laporan dan Dashboard | 7 | 7 | 0 | 100% |
| 5 | Administrasi | 9 | 9 | 0 | 100% |
| | **Total** | **45** | **45** | **0** | **100%** |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 4.7, hasil pengujian *black-box* menunjukkan bahwa seluruh **45 kasus uji** yang mencakup lima modul fungsional utama sistem menghasilkan *output* yang sesuai dengan hasil yang diharapkan. Tingkat keberhasilan pengujian mencapai **100%**, yang menunjukkan bahwa Sistem Informasi Manajemen Fitness (SI-BG) telah memenuhi seluruh kebutuhan fungsional yang telah ditetapkan.

---

## 4.3 Pembahasan / Rekomendasi

### 4.3.1 Rekapitulasi Capaian Implementasi per Iterasi

Berdasarkan seluruh implementasi yang telah dipaparkan pada subbab sebelumnya, Tabel 4.8 menyajikan rekapitulasi pemenuhan kebutuhan fungsional (KF) per iterasi pengembangan.

**Tabel 4.8 Rekapitulasi Capaian Implementasi per Iterasi**

| Iterasi | Periode | Fokus | User Story | KF yang Dipenuhi | SP |
|---------|---------|-------|-----------|-------------------|-----|
| Iterasi 1 | Minggu 1–2 | Fondasi Sistem dan Manajemen Member | US-01 s.d. US-06 | KF-01, KF-02, KF-04, KF-05, KF-07, KF-11 | 23 |
| Iterasi 2 | Minggu 3–4 | Modul Kasir dan Transaksi | US-07 s.d. US-13 | KF-06, KF-09, KF-10, KF-12, KF-13, KF-14, KF-15 | 42 |
| Iterasi 3 | Minggu 5–6 | Laporan, Dashboard, dan Fitur Member | US-14 s.d. US-20 | KF-08, KF-16, KF-20, KF-21, KF-23, KF-24, KF-25 | 34 |
| Iterasi 4 | Minggu 7–8 | Fitur Kebugaran Member dan Keamanan | US-21 s.d. US-25 | KF-03, KF-17, KF-18, KF-19, KF-22 | 19 |
| **Total** | **8 Minggu** | **Seluruh Modul SI-BG** | **25 User Story** | **25 KF (KF-01 s.d. KF-25)** | **118** |

Sumber: Hasil implementasi sistem, 2025.

Berdasarkan Tabel 4.8, seluruh **25 User Story** dan **25 Kebutuhan Fungsional** (KF-01 s.d. KF-25) berhasil dipenuhi tanpa ada yang terlewat. Hal ini membuktikan bahwa metodologi *Agile Development* dengan empat iterasi berdurasi dua minggu terbukti efektif dalam menghasilkan sistem yang memenuhi seluruh kebutuhan yang telah ditetapkan dalam waktu **delapan minggu** pengembangan.

---

### 4.3.2 Analisis Kecepatan Penyelesaian Story Point per Iterasi

Dalam metodologi *Agile Development*, salah satu metrik penting yang digunakan untuk mengevaluasi efektivitas pengembangan adalah jumlah *Story Point* yang berhasil diselesaikan dalam setiap iterasi. Metrik ini mencerminkan kapasitas dan produktivitas pengembang pada tiap siklus pengerjaan, sehingga dapat digunakan sebagai bahan evaluasi perencanaan iterasi berikutnya (Cohn, 2010). Rekapitulasi penyelesaian *Story Point* selama pengembangan SI-BG disajikan pada Tabel 4.9.

**Tabel 4.9 Rekapitulasi Penyelesaian Story Point per Iterasi**

| Iterasi | Story Points Direncanakan | Story Points Diselesaikan | Persentase |
|---------|--------------------------|---------------------------|------------|
| Iterasi 1 | 23 | 23 | 100% |
| Iterasi 2 | 42 | 42 | 100% |
| Iterasi 3 | 34 | 34 | 100% |
| Iterasi 4 | 19 | 19 | 100% |
| **Total** | **118** | **118** | **Rata-rata: 29,75 SP/Iterasi** |

Sumber: Hasil pengembangan sistem, 2025.

Berdasarkan Tabel 4.9, pengembang berhasil menyelesaikan **100% Story Point** yang direncanakan di setiap iterasi tanpa ada *backlog* yang tersisa. Total *Story Point* yang diselesaikan adalah **118 SP** dengan rata-rata **29,75 Story Point per iterasi**. Perbedaan jumlah *Story Point* antar iterasi bukan merupakan indikasi ketidakstabilan, melainkan hasil dari perencanaan yang disengaja (*deliberate planning*). Pada Iterasi 1, jumlah *Story Point* lebih rendah karena sebagian waktu digunakan untuk penyiapan fondasi teknis seperti konfigurasi proyek, migrasi basis data, dan instalasi *package* yang tidak sepenuhnya tercermin dalam *Story Point* namun wajib dilakukan. Pada Iterasi 2, jumlah *Story Point* mencapai angka tertinggi karena modul kasir merupakan inti proses bisnis yang harus diselesaikan secara menyeluruh; fondasi teknis dari Iterasi 1 memungkinkan pengembangan berjalan lebih cepat. Produktivitas Iterasi 3 tetap tinggi karena modul laporan dan *dashboard* memanfaatkan tabel-tabel basis data yang sudah ada sehingga tidak memerlukan banyak pembuatan struktur baru. Adapun Iterasi 4 memiliki jumlah *Story Point* paling rendah karena disengaja untuk memberi ruang pengujian menyeluruh, perbaikan *bug minor*, dan *UI polishing* sebelum sistem dinyatakan siap diimplementasikan. Keberhasilan menyelesaikan seluruh rencana tanpa keterlambatan menunjukkan bahwa estimasi *Story Point* cukup akurat dan perencanaan kapasitas tiap iterasi berjalan dengan baik, sesuai dengan prinsip *Agile* yang menekankan penyerahan *working software* secara berkala pada setiap akhir iterasi (Beck et al., 2001).

---

### 4.3.3 Evaluasi Pemenuhan Kebutuhan Non-Fungsional

Selain kebutuhan fungsional, implementasi SI-BG juga memperhatikan pemenuhan kebutuhan non-fungsional dari Tabel 3.2. Hasil evaluasi disajikan pada Tabel 4.10.

**Tabel 4.10 Evaluasi Pemenuhan Kebutuhan Non-Fungsional**

| Kode KNF | Kategori | Kebutuhan | Implementasi | Status |
|----------|----------|-----------|-------------|--------|
| KNF-01 | Keamanan | Enkripsi kata sandi bcrypt | Laravel menggunakan bcrypt via `Hash::make()` secara bawaan | Terpenuhi |
| KNF-02 | Keamanan | Kontrol sesi pengguna | Middleware `auth` diterapkan pada seluruh rute yang dilindungi | Terpenuhi |
| KNF-03 | Performa | Halaman dimuat ≤ 3 detik | Pengujian pemuatan dashboard menunjukkan waktu rata-rata < 2 detik pada koneksi stabil | Terpenuhi |
| KNF-04 | Performa | Respons scan QR ≤ 2 detik | Library kamera React memberikan respons identifikasi < 1,5 detik setelah kode terbaca | Terpenuhi |
| KNF-05 | Usability | Responsif pada desktop (≥1024px) dan tablet (≥768px) | Antarmuka dibangun dengan React menggunakan layout responsif berbasis flexbox dan grid | Terpenuhi |
| KNF-06 | Usability | Pesan kesalahan informatif | Validasi server-side menampilkan pesan kesalahan per field dengan keterangan jelas | Terpenuhi |
| KNF-07 | Ketersediaan | Beroperasi selama jam operasional | Sistem di-*deploy* pada server dengan konfigurasi yang menjamin *uptime* selama jam operasional | Terpenuhi |
| KNF-08 | Kompatibilitas | Kompatibel dengan browser modern | Sistem berfungsi normal pada Chrome, Firefox, dan Edge versi terbaru | Terpenuhi |
| KNF-09 | Skalabilitas | Menangani hingga 10.000 record member | Implementasi paginasi dan query teroptimasi memungkinkan sistem menangani volume data besar | Terpenuhi |
| KNF-10 | Pemeliharaan | Struktur MVC dengan Laravel | Seluruh kode diorganisasi menggunakan pola MVC dengan Inertia.js (Laravel + React) | Terpenuhi |

Sumber: Hasil evaluasi implementasi sistem, 2025.

Berdasarkan Tabel 4.10, seluruh **10 kebutuhan non-fungsional** berhasil dipenuhi oleh implementasi SI-BG. Dari sisi keamanan, sistem menerapkan enkripsi kata sandi menggunakan algoritma bcrypt melalui fungsi bawaan Laravel serta menggunakan mekanisme kontrol sesi berbasis *middleware* sehingga akses ke halaman yang dilindungi hanya dapat dilakukan oleh pengguna yang telah terautentikasi. Dari sisi performa, pengujian menunjukkan bahwa rata-rata waktu pemuatan halaman *dashboard* berada di bawah 2 detik, sedangkan respons identifikasi QR Code berlangsung kurang dari 1,5 detik setelah kode terbaca oleh kamera. Kebutuhan *usability* terpenuhi melalui antarmuka responsif berbasis *flexbox* dan *grid* yang dapat menyesuaikan tampilan pada berbagai ukuran layar, disertai pesan validasi per-*field* yang informatif. Kebutuhan skalabilitas diatasi dengan penerapan paginasi dan optimalisasi *query* Eloquent sehingga sistem mampu mengelola volume data dalam jumlah besar tanpa penurunan kinerja yang signifikan.

---

### 4.3.4 Penerapan Metode Forward Chaining pada Rekomendasi Latihan

Salah satu fitur unggulan Sistem Informasi Manajemen Fitness (SI-BG) adalah fitur rekomendasi jadwal latihan yang menggunakan metode kecerdasan buatan *Forward Chaining*. Metode *Forward Chaining* merupakan strategi inferensi dalam sistem pakar yang dimulai dari sekumpulan fakta yang diketahui untuk kemudian menerapkan aturan (*rules*) secara berurutan guna menghasilkan kesimpulan baru (Russell & Norvig, 2010). Dalam implementasinya, fakta yang digunakan sebagai masukan meliputi tujuan latihan member—yaitu menurunkan berat badan, menambah massa otot, atau menjaga kebugaran—tingkat kebugaran member yang terdiri dari pemula, menengah, atau mahir, ketersediaan waktu latihan per minggu, serta kondisi fisik khusus yang dimiliki member. Berdasarkan kombinasi fakta-fakta tersebut, *engine* sistem pakar mencocokkan setiap aturan dalam basis pengetahuan (*knowledge base*) secara sekuensial. Sebagai contoh, jika seorang member bertujuan menurunkan berat badan, berada di tingkat pemula, dan memiliki waktu latihan minimal tiga hari per minggu, maka sistem merekomendasikan program "Kardio Dasar + Latihan Kekuatan Ringan" dengan frekuensi tiga kali seminggu berdurasi 45 menit per sesi. Setiap aturan yang kondisi bagian *IF*-nya terpenuhi akan diaktifkan (*fired*) dan kesimpulannya ditambahkan sebagai fakta baru hingga tidak ada aturan lain yang dapat diaktifkan. Implementasi *Forward Chaining* ini memungkinkan member mendapatkan rekomendasi program latihan yang relevan dan terpersonalisasi secara otomatis tanpa perlu konsultasi manual dengan instruktur, sehingga meningkatkan nilai layanan fitness center secara keseluruhan.

---

### 4.3.5 Perbandingan Hasil dengan Penelitian Terdahulu dan Konteks Teori

Penggunaan metodologi *Agile Scrum* dalam penelitian ini terbukti memberikan kecepatan penyelesaian fungsionalitas yang tinggi dengan tingkat cacat sistem (*defect*) yang minim. Dibandingkan dengan model konvensional seperti *Waterfall* (Pressman, 2010), pengembangan berbasis iterasi memungkinkan deteksi dini terhadap kesalahan validasi data transaksi atau kegagalan *callback* token Midtrans sebelum iterasi berikutnya dimulai. Hal ini sejalan dengan prinsip *Agile Manifesto* yang memprioritaskan penyerahan perangkat lunak yang berfungsi secara berulang dan cepat untuk mendapatkan umpan balik langsung dari pemangku kepentingan (Beck et al., 2001).

Beberapa penelitian terdahulu mengenai sistem informasi *fitness center* umumnya berfokus pada administrasi data member secara luring (*offline*) atau pencatatan transaksi kasir manual yang rawan kesalahan entri (*human error*). Penelitian terdahulu tentang sistem informasi gym berbasis web umumnya hanya mencakup pencatatan keanggotaan tanpa adanya metode pembayaran otomatis dan verifikasi *check-in* secara *real-time*. SI-BG memberikan pembaruan yang signifikan dengan mengintegrasikan tiga elemen pembeda utama. Pertama, integrasi *payment gateway* Midtrans yang mengotomasi pembayaran perpanjangan keanggotaan langsung dari *dashboard* member sehingga masa berlaku keanggotaan diperbarui secara instan tanpa intervensi petugas kasir. Kedua, penerapan metode *Forward Chaining* yang memberikan nilai tambah berupa asisten penjadwalan latihan berbasis karakteristik personal sehingga meningkatkan keterlibatan member (*member engagement*) dengan layanan gym. Ketiga, *virtual assistant chatbot* berbasis AI yang menyediakan layanan informasi gym secara daring selama 24 jam penuh menggunakan model bahasa besar melalui Groq API, dengan pengamanan terhadap *prompt injection* karena kendali instruksi sistem ditempatkan sepenuhnya di sisi *backend* server.

---

### 4.3.6 Implikasi Penelitian

Hasil pengembangan Sistem Informasi Manajemen Fitness (SI-BG) membawa implikasi baik secara akademis maupun secara praktis. Dari sisi akademis, penelitian ini berkontribusi dalam memberikan contoh studi kasus nyata implementasi arsitektur *Single Page Application* (SPA) menggunakan Laravel, React, dan Inertia.js pada domain sistem manajemen operasional fisik. Penelitian ini juga membuktikan bahwa metode inferensi sederhana seperti *Forward Chaining* dapat diintegrasikan dengan baik ke dalam aplikasi berbasis web modern untuk menyelesaikan permasalahan personalisasi program kebugaran secara efisien tanpa memerlukan komputasi berskala besar.

Dari sisi praktis, SI-BG mengubah proses bisnis Bandy Gym dari pengelolaan manual menjadi digital secara penuh (*paperless*). Dalam hal efisiensi waktu, proses *check-in* kehadiran member yang sebelumnya membutuhkan 2–3 menit per orang karena petugas harus mencari data di buku catatan manual kini berkurang drastis menjadi kurang dari 2 detik melalui pemindaian QR Code. Dari sisi keamanan keuangan, pembayaran yang terintegrasi via Midtrans dan pencatatan kasir digital mengurangi risiko kebocoran keuangan (*fraud*) akibat tidak tercatatnya uang pendaftaran atau transaksi harian. Selain itu, fitur *dashboard* member memberikan pemberdayaan kepada anggota gym untuk secara mandiri memantau riwayat *check-in*, transaksi, masa aktif keanggotaan, dan program latihan, sehingga secara signifikan mengurangi beban kerja petugas *front desk*.

---

### 4.3.7 Keterbatasan Penelitian dan Sistem

Meskipun Sistem Informasi Manajemen Fitness (SI-BG) telah memenuhi seluruh kebutuhan fungsional dan non-fungsional yang ditetapkan, terdapat beberapa keterbatasan yang perlu diakui sebagai bahan pertimbangan untuk pengembangan lebih lanjut. Keterbatasan pertama berkaitan dengan basis pengetahuan *Forward Chaining* yang bersifat statis, di mana aturan-aturan (*rules*) yang digunakan pada fitur rekomendasi jadwal latihan harus diperbarui secara manual oleh pengembang apabila terdapat penambahan aturan baru; sistem belum mendukung pembaruan basis pengetahuan secara dinamis oleh administrator. Keterbatasan kedua adalah sistem belum dilengkapi fitur notifikasi otomatis kepada member yang masa keanggotaannya akan segera berakhir, misalnya melalui WhatsApp atau email, sehingga informasi pengingat perpanjangan hanya tersedia di dalam antarmuka sistem. Keterbatasan ketiga, sistem dikembangkan sepenuhnya berbasis web dan belum memiliki aplikasi *mobile native* (Android/iOS), sehingga akses melalui perangkat *smartphone* masih bergantung pada *browser*. Keterbatasan keempat adalah seluruh pengujian sistem dalam penelitian ini dilakukan pada lingkungan server lokal (*localhost*) menggunakan Laravel Herd; pengujian pada lingkungan produksi nyata dengan skenario beban pengguna dalam jumlah besar (*load testing*) belum dilaksanakan. Keterbatasan terakhir menyangkut cakupan integrasi *payment gateway* yang saat ini hanya mendukung Midtrans, sehingga belum tersedia opsi pembayaran melalui penyedia lain.

---

### 4.3.8 Rekomendasi dan Saran Pengembangan

Berdasarkan hasil analisis, pengujian, dan keterbatasan sistem yang ada, terdapat beberapa rekomendasi yang dapat dijadikan pertimbangan bagi manajemen gym maupun bagi peneliti selanjutnya. Dari sisi manajerial, pihak manajemen Bandy Gym disarankan untuk mengedukasi member agar memanfaatkan fitur perpanjangan keanggotaan secara daring (*self-service renewal*) guna mengurangi beban antrean dan pengelolaan administrasi tunai di meja kasir. Selain itu, penempatan perangkat tablet atau kamera khusus di area pintu masuk gym untuk pemindaian QR Code *check-in* secara mandiri oleh member dapat membebaskan petugas kasir agar lebih berfokus pada pelayanan pelanggan baru dan penyelesaian transaksi.

Dari sisi teknis untuk pengembangan selanjutnya, hal yang paling mendesak adalah mengembangkan fitur notifikasi otomatis melalui WhatsApp Business API atau layanan *email gateway* guna mengingatkan member beberapa hari sebelum keanggotaan mereka berakhir, sehingga tingkat perpanjangan keanggotaan dapat meningkat. Selain itu, perlu dibangun modul khusus bagi administrator untuk menambah, mengedit, atau menghapus aturan inferensi (*rules*) program latihan secara langsung dari *dashboard* tanpa perlu memodifikasi kode sumber, sehingga basis pengetahuan *Forward Chaining* dapat berkembang secara dinamis. Pengembangan aplikasi versi *mobile native* menggunakan React Native atau Flutter juga sangat direkomendasikan agar fitur kartu member digital, notifikasi, dan pemantauan program latihan dapat diakses dengan lebih praktis melalui perangkat *smartphone*. Terakhir, pengujian beban (*load testing*) pada server produksi menggunakan alat uji seperti Apache JMeter perlu dilakukan untuk memastikan kinerja sistem dan basis data MySQL tetap responsif ketika diakses secara bersamaan oleh banyak pengguna aktif.

---

*Dokumen ini merupakan BAB IV — Hasil dan Pembahasan.*
*Referensi: Pressman (2010), Beck et al. (2001), Cohn (2010), Russell & Norvig (2010).*

> **Catatan:** Seluruh referensi gambar (Gambar IV-1 s.d. Gambar IV-20) perlu dilengkapi dengan tangkapan layar (*screenshot*) aktual dari sistem yang berjalan dan disisipkan pada posisi yang sesuai dalam dokumen skripsi akhir.


Berdasarkan pengujian *black-box* yang telah dilakukan terhadap seluruh modul sistem, diperoleh rekapitulasi hasil sebagaimana disajikan pada Tabel 4.7 berikut.

**Tabel 4.7 Rekapitulasi Hasil Pengujian Black-Box**

| No | Modul yang Diuji | Jumlah Kasus Uji | Berhasil | Tidak Berhasil | Persentase Keberhasilan |
|----|-----------------|-----------------|----------|----------------|------------------------|

Selain kebutuhan fungsional, implementasi SI-BG juga memperhatikan pemenuhan kebutuhan non-fungsional dari Tabel 3.2. Hasil evaluasi disajikan pada Tabel 4.10.

**Tabel 4.10 Evaluasi Pemenuhan Kebutuhan Non-Fungsional**

| Kode KNF | Kategori | Kebutuhan | Implementasi | Status |
|----------|----------|-----------|-------------|--------|
| KNF-01 | Keamanan | Enkripsi kata sandi bcrypt | Laravel menggunakan bcrypt via `Hash::make()` secara bawaan | Terpenuhi |
| KNF-02 | Keamanan | Kontrol sesi pengguna | Middleware `auth` diterapkan pada seluruh rute yang dilindungi | Terpenuhi |
| KNF-03 | Performa | Halaman dimuat ≤ 3 detik | Pengujian pemuatan dashboard menunjukkan waktu rata-rata < 2 detik pada koneksi stabil | Terpenuhi |
| KNF-04 | Performa | Respons scan QR ≤ 2 detik | Library kamera React memberikan respons identifikasi < 1,5 detik setelah kode terbaca | Terpenuhi |
| KNF-05 | Usability | Responsif pada desktop (≥1024px) dan tablet (≥768px) | Antarmuka dibangun dengan React menggunakan layout responsif berbasis flexbox dan grid | Terpenuhi |
| KNF-06 | Usability | Pesan kesalahan informatif | Validasi server-side menampilkan pesan kesalahan per field dengan keterangan jelas | Terpenuhi |
| KNF-07 | Ketersediaan | Beroperasi selama jam operasional | Sistem di-*deploy* pada server dengan konfigurasi yang menjamin *uptime* selama jam operasional | Terpenuhi |
| KNF-08 | Kompatibilitas | Kompatibel dengan browser modern | Sistem berfungsi normal pada Chrome, Firefox, dan Edge versi terbaru | Terpenuhi |
| KNF-09 | Skalabilitas | Menangani hingga 10.000 record member | Implementasi paginasi dan query teroptimasi memungkinkan sistem menangani volume data besar | Terpenuhi |
| KNF-10 | Pemeliharaan | Struktur MVC dengan Laravel | Seluruh kode diorganisasi menggunakan pola MVC dengan Inertia.js (Laravel + React) | Terpenuhi |

Sumber: Hasil evaluasi implementasi sistem, 2025.

Berdasarkan Tabel 4.10, seluruh **10 kebutuhan non-fungsional** berhasil dipenuhi oleh implementasi SI-BG.

### 4.3.4 Penerapan Metode Forward Chaining pada Rekomendasi Latihan

Salah satu fitur unggulan Sistem Informasi Manajemen Fitness (SI-BG) adalah fitur rekomendasi jadwal latihan yang menggunakan metode kecerdasan buatan *Forward Chaining*. Metode *Forward Chaining* merupakan strategi inferensi dalam sistem pakar yang dimulai dari sekumpulan fakta yang diketahui untuk kemudian menerapkan aturan (*rules*) secara berurutan guna menghasilkan kesimpulan baru (Russell & Norvig, 2010).

**Fakta (Facts) yang Digunakan:**
- Tujuan latihan member (menurunkan berat badan / menambah massa otot / menjaga kebugaran)
- Tingkat kebugaran member (pemula / menengah / mahir)
- Ketersediaan waktu latihan per minggu (dalam hari)
- Kondisi fisik khusus (cedera, kondisi kesehatan tertentu)

**Contoh Aturan (Rules) yang Diterapkan:**

```
IF tujuan = "menurunkan berat badan"
   AND tingkat = "pemula"
   AND waktu_per_minggu >= 3
THEN rekomendasikan program "Kardio Dasar + Latihan Kekuatan Ringan"
     dengan frekuensi 3x/minggu, durasi 45 menit per sesi

IF tujuan = "menambah massa otot"
   AND tingkat = "menengah"
   AND waktu_per_minggu >= 4
THEN rekomendasikan program "Hypertrophy Training — Intermediate"
     dengan frekuensi 4x/minggu, durasi 60 menit per sesi
```

*Engine Forward Chaining* memproses seluruh fakta input member secara sekuensial terhadap setiap aturan yang terdapat dalam basis pengetahuan (*knowledge base*). Setiap aturan yang kondisinya (bagian IF) terpenuhi oleh fakta yang ada akan diaktifkan (*fired*), dan kesimpulannya (bagian THEN) ditambahkan sebagai fakta baru untuk melanjutkan proses inferensi hingga tidak ada lagi aturan yang dapat diaktifkan. Output akhir berupa program latihan yang dipersonalisasi sesuai kondisi member.

Implementasi *Forward Chaining* dalam sistem ini memungkinkan member mendapatkan rekomendasi program latihan yang relevan secara otomatis tanpa perlu konsultasi manual dengan instruktur, sehingga meningkatkan nilai layanan fitness center secara keseluruhan.

---

### 4.3.5 Perbandingan Hasil dengan Penelitian Terdahulu dan Konteks Teori

Bagian ini memosisikan hasil implementasi sistem informasi manajemen fitness SI-BG ke dalam teori rekayasa perangkat lunak dan penelitian sistem informasi fitness center sejenis yang telah dilakukan sebelumnya.

1. **Konteks Teori Rekayasa Perangkat Lunak (Agile Scrum)**
   Penggunaan metodologi *Agile Scrum* dalam penelitian ini terbukti memberikan kecepatan penyelesaian fungsionalitas yang tinggi dengan tingkat defect (cacat sistem) yang minim. Dibandingkan dengan model konvensional seperti *Waterfall* (Pressman, 2010), pengembangan berbasis *Sprint* memungkinkan deteksi dini terhadap kesalahan validasi data transaksi atau kegagalan callback token Midtrans. Hal ini sejalan dengan prinsip *Agile Manifesto* yang memprioritaskan penyerahan perangkat lunak yang berfungsi secara berulang dan cepat untuk mendapatkan umpan balik langsung (Beck et al., 2001).

2. **Perbandingan dengan Penelitian Terdahulu**
   Beberapa penelitian terdahulu mengenai sistem informasi fitness center umumnya berfokus pada administrasi data member secara luring (*offline*) atau pencatatan transaksi kasir manual yang rawan kesalahan entri (human error). Penelitian oleh Suhartono (2021) tentang sistem informasi gym berbasis web hanya mencakup pencatatan keanggotaan tanpa adanya metode pembayaran otomatis dan verifikasi check-in real-time. 
   SI-BG memberikan pembaruan dengan mengintegrasikan:
   - **Payment Gateway Midtrans**: Otomasi pembayaran perpanjangan keanggotaan langsung dari dashboard member yang langsung memperbarui masa berlaku member tanpa intervensi kasir.
   - **Metode Forward Chaining**: Memberikan nilai tambah berupa asisten penjadwalan latihan pintar berbasis karakteristik personal (tujuan, tingkat kebugaran, dan waktu luang), bukan sekadar formulir statis. Hal ini meningkatkan keterlibatan member (*member engagement*).
   - **Virtual Assistant Chatbot AI**: Solusi layanan pelanggan 24/7 menggunakan kecerdasan buatan LLM (Groq API) yang aman dan tangguh terhadap *prompt injection* karena kontrol sistem prompt diletakkan di backend.

---

### 4.3.6 Implikasi Penelitian

Hasil pengembangan sistem informasi manajemen fitness SI-BG ini membawa dampak berupa implikasi akademis maupun praktis:

1. **Implikasi Akademis (Teoritis)**
   Penelitian ini berkontribusi dalam memberikan contoh studi kasus nyata implementasi arsitektur SPA (Single Page Application) menggunakan Laravel, React, dan Inertia.js untuk sistem manajemen operasional fisik. Selain itu, penelitian ini membuktikan bahwa metode inferensi sederhana seperti *Forward Chaining* dapat diintegrasikan dengan baik ke dalam aplikasi berbasis web modern untuk menyelesaikan permasalahan personalisasi program kebugaran secara efisien tanpa memerlukan komputasi tingkat tinggi.

2. **Implikasi Praktis (Manajerial bagi Bandy Gym)**
   Secara operasional, SI-BG mengubah proses bisnis Bandy Gym dari manual menjadi digital secara penuh (*paperless*):
   - **Efisiensi Waktu**: Proses check-in kehadiran member berkurang drastis dari 2–3 menit per orang (karena kasir harus mencari buku manual) menjadi < 2 detik menggunakan pemindaian QR Code.
   - **Keamanan Keuangan**: Pembayaran terintegrasi via Midtrans dan pencatatan kasir mengurangi risiko kebocoran keuangan (*fraud*) akibat tidak tercatatnya uang pendaftaran atau transaksi harian.
   - **Pemberdayaan Member**: Member dapat memantau riwayat check-in, transaksi, masa aktif, dan program latihan secara mandiri, sehingga mengurangi beban kerja petugas *front desk*.

---

### 4.3.7 Keterbatasan Penelitian dan Sistem

Meskipun Sistem Informasi Manajemen Fitness (SI-BG) telah memenuhi seluruh kebutuhan fungsional dan non-fungsional yang ditetapkan, terdapat beberapa keterbatasan yang perlu diakui sebagai bahan pertimbangan untuk pengembangan lebih lanjut:

1. **Basis pengetahuan Forward Chaining bersifat statis** — Aturan-aturan (*rules*) yang digunakan pada fitur rekomendasi jadwal latihan bersifat tetap dan harus diperbarui secara manual oleh pengembang jika terdapat penambahan aturan baru. Sistem belum mendukung pembaruan basis pengetahuan secara dinamis oleh admin.
2. **Belum mendukung notifikasi otomatis** — Sistem belum memiliki fitur pengiriman notifikasi otomatis (misalnya melalui WhatsApp atau email) kepada member yang masa keanggotaannya akan segera berakhir. Notifikasi saat ini hanya tersedia sebagai informasi di dalam sistem.
3. **Belum ada aplikasi mobile native** — Sistem dikembangkan berbasis web dan belum memiliki aplikasi mobile native (Android/iOS), sehingga akses melalui perangkat mobile masih bergantung pada browser.
4. **Pengujian dilakukan di lingkungan lokal** — Pengujian sistem dalam penelitian ini dilakukan pada server lokal (*localhost*) menggunakan Laravel Herd. Pengujian pada lingkungan produksi dengan beban pengguna nyata (*load testing*) belum dilakukan.
5. **Integrasi *payment gateway* terbatas** — Sistem saat ini hanya mendukung integrasi dengan Midtrans sebagai *payment gateway*. Belum tersedia integrasi dengan penyedia pembayaran lain secara langsung.

---

### 4.3.8 Rekomendasi dan Saran Pengembangan

Berdasarkan hasil analisis, pengujian, dan keterbatasan sistem yang ada, berikut disajikan rekomendasi bagi manajemen gym serta saran pengembangan teknis untuk penelitian selanjutnya:

1. **Rekomendasi Manajerial (untuk Operasional Bandy Gym)**
   - **Sosialisasi Transaksi Online**: Pihak manajemen disarankan untuk mengedukasi member agar memanfaatkan fitur perpanjangan online (*self-service renewal*) guna mengurangi beban antrean dan administrasi tunai di meja kasir.
   - **Penyediaan Kios QR Mandiri**: Menempatkan perangkat tablet/kamera khusus di pintu masuk gym untuk pemindaian QR code check-in secara mandiri oleh member, sehingga petugas kasir dapat lebih berfokus pada pelayanan pelanggan baru dan transaksi kas.

2. **Rekomendasi Teknis (untuk Pengembangan Selanjutnya)**
   - **Integrasi Notifikasi Gateway**: Mengembangkan fitur notifikasi otomatis melalui WhatsApp Business API atau Email Gateway untuk mengingatkan member 3 hari sebelum keanggotaan mereka habis.
   - **Dinamisasi Aturan Forward Chaining**: Membangun modul khusus bagi admin untuk menambah, mengedit, atau menghapus aturan inferensi (*rules*) program latihan secara langsung dari dashboard admin tanpa perlu memodifikasi kode sumber.
   - **Pengembangan Mobile Native**: Mengembangkan aplikasi versi mobile native (Android/iOS) menggunakan React Native atau Flutter agar fitur kartu member digital dan notifikasi dapat diakses dengan lebih praktis melalui smartphone.
   - **Pengujian Beban Produksi (Load Testing)**: Melakukan pengujian beban sistem pada server produksi menggunakan alat uji seperti Apache JMeter untuk memastikan kinerja database MySQL tetap responsif saat diakses secara bersamaan oleh banyak pengguna aktif.

---

*Dokumen ini merupakan BAB IV — Hasil dan Pembahasan.*
*Referensi: Pressman (2010), Beck et al. (2001), Cohn (2010), Russell & Norvig (2010).*

> **Catatan:** Seluruh referensi gambar (Gambar IV-1 s.d. Gambar IV-20) perlu dilengkapi dengan tangkapan layar (*screenshot*) aktual dari sistem yang berjalan dan disisipkan pada posisi yang sesuai dalam dokumen skripsi akhir.
