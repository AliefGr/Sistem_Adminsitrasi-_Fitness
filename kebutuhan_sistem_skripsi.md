## 3.2 Analisis Kebutuhan Sistem

Analisis kebutuhan sistem merupakan tahap identifikasi dan pendefinisian seluruh kebutuhan yang harus dipenuhi oleh Sistem Informasi Manajemen Fitness (SI-BG). Kebutuhan sistem dibagi menjadi dua jenis, yaitu kebutuhan fungsional dan kebutuhan non-fungsional.

---

### 3.2.1 Kebutuhan Fungsional

Kebutuhan fungsional merupakan deskripsi layanan atau fungsi yang harus disediakan oleh sistem, menggambarkan interaksi antara sistem dengan lingkungannya (Sommerville, 2011). Kebutuhan fungsional Sistem Informasi Manajemen Fitness (SI-BG) diidentifikasi berdasarkan analisis proses bisnis fitness center dan wawancar/a dengan pengelola. Sistem ini melayani tiga peran pengguna utama, yaitu Admin, Kasir (Staff), dan Member, dengan masing-masing hak akses yang berbeda.

Kebutuhan fungsional sistem secara lengkap disajikan pada Tabel 3.1 berikut.

**Tabel 3.1 Kebutuhan Fungsional Sistem**

| No | Kode | Nama Fitur | Deskripsi |
|----|------|-----------|-----------|
| 1 | KF-01 | Login Pengguna | Sistem harus dapat mengautentikasi pengguna (Admin, Staff/Kasir, dan Member) menggunakan email dan kata sandi. |
| 2 | KF-02 | Logout Pengguna | Sistem harus menyediakan fungsi keluar sesi yang mengakhiri sesi pengguna secara aman. |
| 3 | KF-03 | Two-Factor Authentication (2FA) | Sistem harus mendukung verifikasi dua langkah untuk meningkatkan keamanan akun pengguna. |
| 4 | KF-04 | Manajemen Hak Akses (Role) | Sistem harus mengelola hak akses berdasarkan peran pengguna: Admin, Kasir (Staff), dan Member, sehingga setiap peran hanya dapat mengakses fitur yang diizinkan. |
| 5 | KF-05 | Pendaftaran Member Baru | Sistem harus dapat meregistrasi member baru dengan data lengkap (nama, NIK, nomor telepon, tanggal lahir, jenis kelamin, foto, dan lain-lain) beserta pemilihan paket keanggotaan. |
| 6 | KF-06 | Pencarian Member via Scan Barcode/QR | Sistem harus dapat mengenali member melalui pemindaian barcode atau QR code menggunakan kamera perangkat untuk proses check-in dan transaksi. |
| 7 | KF-07 | Pencarian Member Manual | Sistem harus menyediakan fitur pencarian member berdasarkan nama, kode member, atau nomor telepon. |
| 8 | KF-08 | Lihat Detail dan Status Member | Sistem harus menampilkan informasi lengkap member meliputi status keanggotaan (aktif/expired/pending), tanggal bergabung, tanggal kadaluarsa, dan riwayat transaksi. |
| 9 | KF-09 | Perpanjangan Keanggotaan (Renewal) | Sistem harus memproses perpanjangan keanggotaan member yang sudah habis masa berlakunya beserta pembayaran dan pembuatan invoice. |
| 10 | KF-10 | Check-in Member Harian | Sistem harus mencatat kehadiran (check-in) member yang datang ke fitness center setiap hari. |
| 11 | KF-11 | Manajemen Paket Keanggotaan | Sistem harus menyediakan fitur CRUD (buat, baca, ubah, hapus) untuk paket-paket keanggotaan yang mencakup harga dan durasi. |
| 12 | KF-12 | Pemrosesan Pembayaran dan Transaksi | Sistem harus mencatat dan memproses transaksi pembayaran pendaftaran dan perpanjangan keanggotaan, termasuk mendukung berbagai metode bayar (tunai, transfer, QRIS). |
| 13 | KF-13 | Pembuatan Invoice | Sistem harus menghasilkan invoice/struk pembayaran yang dapat dicetak atau diunduh dalam format PDF setelah transaksi berhasil. |
| 14 | KF-14 | Pencatatan Pengunjung Harian (Non-Member) | Sistem harus memungkinkan pencatatan pengunjung harian yang bukan member terdaftar beserta perhitungan biaya kunjungan. |
| 15 | KF-15 | Manajemen Member Tertunda (Pending) | Sistem harus dapat mengelola member yang sudah mendaftar namun pembayarannya belum terverifikasi (status pending), termasuk konfirmasi atau penolakan. |
| 16 | KF-16 | Kartu Member Digital | Sistem harus menyediakan kartu anggota digital berisi kode QR unik yang dapat ditampilkan dan diunduh oleh member. |
| 17 | KF-17 | Profil Kebugaran Member | Sistem harus memungkinkan pencatatan dan pembaruan data profil kebugaran member (tinggi badan, berat badan, dan target kebugaran). |
| 18 | KF-18 | Jadwal dan Log Latihan | Sistem harus mendukung pembuatan jadwal latihan (workout schedule) dan pencatatan log latihan yang diselesaikan oleh member. |
| 19 | KF-19 | Manajemen Latihan (Exercise) | Sistem harus menyediakan basis data latihan (exercise) yang dapat dikelola oleh admin (tambah, edit, hapus data latihan). |
| 20 | KF-20 | Laporan Pendapatan | Sistem harus menampilkan laporan pendapatan dengan grafik tren, dapat difilter berdasarkan periode (harian, bulanan, tahunan), dan dapat diekspor ke format Excel. |
| 21 | KF-21 | Laporan Data Member | Sistem harus menampilkan laporan daftar member beserta statusnya dan mendukung ekspor data ke format Excel/CSV. |
| 22 | KF-22 | Laporan Riwayat Pembayaran | Sistem harus menampilkan riwayat seluruh transaksi pembayaran yang dapat dicari dan difilter berdasarkan periode atau nama member. |
| 23 | KF-23 | Dashboard Statistik | Sistem harus menampilkan ringkasan statistik pada dashboard meliputi: total member, pendapatan hari ini, jumlah renewal, dan jumlah pengunjung hari ini. |
| 24 | KF-24 | Manajemen Pengguna (Admin) | Sistem harus memungkinkan admin mengelola akun pengguna sistem (tambah, edit, nonaktifkan staff/kasir). |
| 25 | KF-25 | Log Aktivitas Sistem | Sistem harus mencatat seluruh aktivitas penting pengguna (login, transaksi, perubahan data) ke dalam log yang dapat dilihat oleh admin. |

Sumber: Hasil analisis kebutuhan, 2025.

---

### 3.2.2 Kebutuhan Non-Fungsional

Kebutuhan non-fungsional merupakan deskripsi batasan layanan atau fungsi yang ditawarkan oleh sistem, menyangkut aspek kualitas sistem secara keseluruhan (Pressman, 2010). Kebutuhan non-fungsional sistem meliputi aspek keamanan, performa, kegunaan (usability), ketersediaan, kompatibilitas, skalabilitas, dan kemudahan pemeliharaan.

Kebutuhan non-fungsional sistem secara lengkap disajikan pada Tabel 3.2 berikut.

**Tabel 3.2 Kebutuhan Non-Fungsional Sistem**

| No | Kode | Kategori | Deskripsi |
|----|------|----------|-----------|
| 1 | KNF-01 | Keamanan | Sistem harus mengenkripsi kata sandi pengguna menggunakan algoritma hashing bcrypt. Data sensitif member (NIK, nomor telepon) harus disimpan secara aman di server. |
| 2 | KNF-02 | Keamanan | Sistem harus mengimplementasikan mekanisme kontrol sesi yang memastikan pengguna yang tidak terautentikasi tidak dapat mengakses halaman yang dilindungi. |
| 3 | KNF-03 | Performa | Halaman utama dan dashboard harus dapat dimuat dalam waktu tidak lebih dari 3 (tiga) detik pada koneksi internet stabil (≥10 Mbps). |
| 4 | KNF-04 | Performa | Proses pemindaian barcode/QR harus memberikan respons identifikasi member dalam waktu tidak lebih dari 2 (dua) detik setelah kode berhasil dibaca. |
| 5 | KNF-05 | Kegunaan (Usability) | Antarmuka sistem harus responsif dan dapat digunakan dengan baik pada perangkat desktop (resolusi ≥1024px) dan tablet (resolusi ≥768px). |
| 6 | KNF-06 | Kegunaan (Usability) | Sistem harus menampilkan pesan kesalahan yang informatif dan mudah dipahami pengguna ketika terjadi kesalahan input atau kegagalan proses. |
| 7 | KNF-07 | Ketersediaan | Sistem harus dapat beroperasi secara terus-menerus selama jam operasional fitness center tanpa downtime yang tidak terencana. |
| 8 | KNF-08 | Kompatibilitas | Sistem harus dapat diakses melalui browser modern (Google Chrome, Mozilla Firefox, Microsoft Edge) versi terbaru tanpa memerlukan plugin tambahan. |
| 9 | KNF-09 | Skalabilitas | Sistem harus mampu menangani data hingga 10.000 record member tanpa penurunan performa yang signifikan. |
| 10 | KNF-10 | Pemeliharaan | Kode sumber sistem harus mengikuti struktur MVC (Model-View-Controller) menggunakan framework Laravel agar mudah dipelihara dan dikembangkan lebih lanjut. |

Sumber: Hasil analisis kebutuhan, 2025.

---

## 3.3 Pengujian Black-Box

### 3.3.1 Metode Pengujian

Pengujian sistem dilakukan menggunakan metode black-box testing. Menurut Pressman (2010), pengujian black-box berfokus pada persyaratan fungsional perangkat lunak, memungkinkan rekayasawan perangkat lunak untuk memperoleh sekumpulan kondisi input yang sepenuhnya menggunakan semua persyaratan fungsional suatu program. Pengujian ini tidak memperhatikan struktur logis internal perangkat lunak, melainkan berfokus pada domain informasi, yaitu apa yang dimasukkan ke dalam sistem (input), apa yang dihasilkan oleh sistem (output), dan apakah output tersebut sesuai dengan yang diharapkan.

Pengujian dilakukan terhadap seluruh modul fungsional sistem yang mencakup: modul autentikasi, modul manajemen member, modul kasir dan transaksi, modul laporan dan dashboard, serta modul administrasi. Setiap kasus uji dirancang berdasarkan kebutuhan fungsional yang telah diidentifikasi pada Tabel 3.1 dan mengacu pada User Story yang telah ditetapkan dalam Product Backlog.

---

### 3.3.2 Hasil Pengujian Black-Box

#### a. Modul 1: Autentikasi

Pengujian modul autentikasi bertujuan untuk memverifikasi bahwa mekanisme login, logout, two-factor authentication (2FA), dan pembatasan hak akses berbasis peran bekerja dengan benar. Hasil pengujian modul autentikasi disajikan pada Tabel 3.3.

**Tabel 3.3 Hasil Pengujian Black-Box Modul Autentikasi**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 1 | KF-01 | Login dengan kredensial valid | Email: admin@gym.com, Password: password123 | Sistem memproses login dan mengarahkan pengguna ke halaman dashboard sesuai peran | Pengguna berhasil diarahkan ke halaman dashboard | Berhasil |
| 2 | KF-01 | Login dengan password salah | Email: admin@gym.com, Password: salah123 | Sistem menampilkan pesan kesalahan "Kredensial tidak sesuai" | Muncul pesan kesalahan autentikasi | Berhasil |
| 3 | KF-01 | Login dengan email tidak terdaftar | Email: tidakada@gym.com, Password: pass123 | Sistem menampilkan pesan kesalahan autentikasi | Muncul pesan kesalahan autentikasi | Berhasil |
| 4 | KF-01 | Login dengan field kosong | Email: (kosong), Password: (kosong) | Sistem menampilkan validasi "Field wajib diisi" | Muncul pesan validasi pada form | Berhasil |
| 5 | KF-02 | Logout dari sistem | Klik tombol "Logout" | Sesi pengguna dihapus dan diarahkan ke halaman login | Pengguna berhasil diarahkan ke halaman /login | Berhasil |
| 6 | KF-03 | Akses halaman dengan 2FA aktif menggunakan kode OTP benar | Kode OTP yang valid dari aplikasi authenticator | Sistem memverifikasi kode dan memberi akses penuh | Pengguna berhasil masuk ke sistem | Berhasil |
| 7 | KF-03 | Memasukkan kode OTP salah saat 2FA aktif | Kode OTP: 000000 (tidak valid) | Sistem menolak akses dan menampilkan pesan error | Muncul pesan "Kode tidak valid" | Berhasil |
| 8 | KF-04 | Kasir mengakses halaman yang hanya diizinkan untuk admin | Login sebagai kasir, akses /admin/users | Sistem menolak akses dan mengarahkan ke dashboard kasir | Redirect ke dashboard kasir | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

#### b. Modul 2: Manajemen Member

Pengujian modul manajemen member bertujuan untuk memverifikasi bahwa proses pendaftaran member baru, pencarian member (manual maupun via scan QR code), pengelolaan data member, serta fitur kartu member digital berfungsi sesuai dengan yang diharapkan. Hasil pengujian modul manajemen member disajikan pada Tabel 3.4.

**Tabel 3.4 Hasil Pengujian Black-Box Modul Manajemen Member**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 9 | KF-05 | Mendaftarkan member baru dengan data lengkap | Nama: Budi Santoso, NIK: 3274..., Telp: 08123456789, Paket: Gold 1 Bulan | Member berhasil terdaftar, data tersimpan di basis data, dan kode member digenerate otomatis | Data tersimpan dan muncul konfirmasi pendaftaran | Berhasil |
| 10 | KF-05 | Mendaftarkan member dengan NIK duplikat | NIK yang sudah terdaftar di sistem | Sistem menolak pendaftaran dan menampilkan pesan "NIK sudah terdaftar" | Muncul pesan validasi duplikat | Berhasil |
| 11 | KF-05 | Mendaftarkan member tanpa mengisi data wajib | Nama: (kosong), Paket: (tidak dipilih) | Sistem menampilkan pesan validasi pada field yang kosong | Muncul pesan validasi | Berhasil |
| 12 | KF-06 | Scan QR Code member yang valid | QR Code member aktif diarahkan ke kamera | Sistem mengidentifikasi member dan menampilkan detail data member | Data member tampil di layar | Berhasil |
| 13 | KF-06 | Scan QR Code yang tidak dikenali sistem | QR Code tidak valid atau bukan milik sistem | Sistem menampilkan pesan "Member tidak ditemukan" | Muncul pesan error | Berhasil |
| 14 | KF-07 | Pencarian member dengan nama yang terdaftar | Kata kunci: Budi | Sistem menampilkan daftar member yang namanya mengandung kata "Budi" | Muncul hasil pencarian yang relevan | Berhasil |
| 15 | KF-07 | Pencarian member dengan kata kunci yang tidak ditemukan | Kata kunci: zzzzz | Sistem menampilkan pesan "Data tidak ditemukan" atau daftar kosong | Tampil daftar kosong atau pesan tidak ditemukan | Berhasil |
| 16 | KF-08 | Melihat detail member dengan status aktif | Pilih member dengan status aktif dari daftar | Sistem menampilkan detail lengkap: status, paket, tanggal kadaluarsa, dan riwayat transaksi | Data detail tampil lengkap dan benar | Berhasil |
| 17 | KF-16 | Menampilkan kartu member digital dengan QR code | Login sebagai member, buka halaman kartu anggota | Sistem menampilkan QR code unik milik member | QR code tampil dan dapat dipindai | Berhasil |
| 18 | KF-16 | Mengunduh kartu member digital | Klik tombol "Download Kartu" pada halaman member | Sistem menghasilkan file kartu member yang memuat QR code | File kartu member berhasil diunduh | Berhasil |
| 19 | KF-04 | Member mengakses halaman yang dikhususkan untuk kasir atau admin | Login sebagai member, akses /kasir atau /admin | Sistem menolak akses dan mengarahkan ke dashboard member | Redirect ke dashboard member | Berhasil |
| 20 | KF-08 | Member melihat riwayat transaksi pribadinya | Login sebagai member, buka tab riwayat transaksi | Daftar transaksi milik member yang bersangkutan tampil | Riwayat transaksi tampil dengan benar | Berhasil |
| 21 | KF-08 | Member memperbarui data profil diri | Edit nama, nomor telepon, atau foto lalu simpan | Data profil tersimpan dan diperbarui di basis data | Perubahan data berhasil tersimpan | Berhasil |
| 22 | KF-08 | Member melihat status keanggotaan aktif di dashboard | Login sebagai member aktif, buka dashboard | Status "Aktif" dan tanggal kadaluarsa ditampilkan | Status dan tanggal kadaluarsa tampil dengan benar | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

#### c. Modul 3: Kasir dan Transaksi

Pengujian modul kasir dan transaksi bertujuan untuk memverifikasi bahwa seluruh proses yang dijalankan oleh kasir, meliputi check-in member, perpanjangan keanggotaan, pemrosesan pembayaran, pembuatan invoice PDF, pencatatan pengunjung harian, dan pengelolaan member pending, berfungsi dengan benar sesuai kebutuhan fungsional. Hasil pengujian disajikan pada Tabel 3.5.

**Tabel 3.5 Hasil Pengujian Black-Box Modul Kasir dan Transaksi**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 23 | KF-09 | Perpanjangan keanggotaan member yang sudah expired | Cari member expired, pilih paket, masukkan jumlah pembayaran | Keanggotaan diperpanjang, status berubah menjadi aktif, dan invoice dibuat | Renewal berhasil dan status member berubah menjadi aktif | Berhasil |
| 24 | KF-09 | Perpanjangan keanggotaan dengan jumlah pembayaran kurang | Jumlah bayar lebih kecil dari harga paket | Sistem menampilkan pesan kesalahan "Pembayaran kurang dari total tagihan" | Muncul pesan kesalahan | Berhasil |
| 25 | KF-10 | Check-in member dengan status aktif | Scan QR atau input kode member aktif | Sistem mencatat check-in dan menampilkan konfirmasi beserta waktu kunjungan | Muncul konfirmasi check-in berhasil | Berhasil |
| 26 | KF-10 | Check-in member dengan keanggotaan yang sudah kadaluarsa | Scan QR atau input kode member yang sudah expired | Sistem menampilkan peringatan "Keanggotaan telah berakhir" dan menolak check-in | Muncul pesan peringatan expired | Berhasil |
| 27 | KF-12 | Proses transaksi pembayaran dengan metode tunai | Jumlah bayar: Rp350.000, Metode: Tunai | Transaksi tercatat, kembalian dihitung secara otomatis, dan status transaksi berubah menjadi "Berhasil" | Transaksi tersimpan dan kembalian ditampilkan | Berhasil |
| 28 | KF-12 | Proses transaksi pembayaran dengan metode QRIS | Unggah bukti transfer QRIS | Transaksi tercatat dengan metode QRIS dan invoice dibuat | Transaksi berhasil tersimpan | Berhasil |
| 29 | KF-13 | Mencetak atau mengunduh invoice setelah transaksi | Klik tombol "Cetak Invoice" setelah transaksi selesai | Sistem menghasilkan dokumen invoice PDF yang memuat detail transaksi dan data member | File PDF invoice berhasil diunduh | Berhasil |
| 30 | KF-14 | Mencatat pengunjung harian non-member | Isi nama pengunjung dan bayar tarif kunjungan harian | Data kunjungan tercatat di basis data dan dapat ditampilkan di laporan harian | Data pengunjung berhasil tersimpan | Berhasil |
| 31 | KF-15 | Mengonfirmasi pembayaran member yang berstatus pending | Pilih member pending, klik "Konfirmasi" | Status member berubah dari "Pending" menjadi "Aktif" | Status member berhasil berubah menjadi aktif | Berhasil |
| 32 | KF-15 | Menolak member yang berstatus pending | Pilih member pending, klik "Tolak" | Data member dihapus dari antrian pending | Data member pending berhasil dihapus | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

#### d. Modul 4: Laporan dan Dashboard

Pengujian modul laporan dan dashboard bertujuan untuk memverifikasi bahwa fitur pelaporan pendapatan, laporan data member, riwayat pembayaran, serta dashboard statistik untuk masing-masing peran pengguna berfungsi dengan benar. Hasil pengujian disajikan pada Tabel 3.6.

**Tabel 3.6 Hasil Pengujian Black-Box Modul Laporan dan Dashboard**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 33 | KF-20 | Melihat laporan pendapatan pada periode tertentu | Filter: Bulan Januari 2025 | Sistem menampilkan total pendapatan, grafik tren, dan daftar transaksi bulan Januari 2025 | Laporan tampil sesuai filter yang dipilih | Berhasil |
| 34 | KF-20 | Mengekspor laporan pendapatan ke format Excel | Klik tombol "Export Excel" | Sistem mengunduh file Excel berisi data pendapatan sesuai filter yang aktif | File Excel berhasil diunduh | Berhasil |
| 35 | KF-21 | Melihat laporan daftar member | Akses halaman laporan member | Sistem menampilkan daftar seluruh member beserta status dan paket keanggotaan | Tabel daftar member tampil dengan benar | Berhasil |
| 36 | KF-22 | Melihat riwayat pembayaran berdasarkan nama member | Masukkan nama member pada kolom pencarian | Sistem menampilkan daftar transaksi yang sesuai | Daftar transaksi berhasil tampil | Berhasil |
| 37 | KF-23 | Melihat dashboard statistik sebagai staff atau kasir | Login sebagai staff atau kasir | Dashboard menampilkan: revenue hari ini, total member, renewal hari ini, dan pengunjung hari ini | Semua statistik tampil dengan data yang benar | Berhasil |
| 38 | KF-23 | Melihat dashboard sebagai member | Login sebagai member | Dashboard menampilkan: info keanggotaan, status, tanggal expired, dan riwayat check-in | Info keanggotaan member tampil dengan benar | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

#### e. Modul 5: Administrasi (Admin)

Pengujian modul administrasi bertujuan untuk memverifikasi bahwa fitur-fitur yang dikhususkan untuk peran admin, yaitu manajemen paket keanggotaan, manajemen basis data latihan, manajemen akun pengguna sistem, serta pemantauan log aktivitas, berfungsi dengan benar. Hasil pengujian disajikan pada Tabel 3.7.

**Tabel 3.7 Hasil Pengujian Black-Box Modul Administrasi**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Pengujian | Status |
|----|---------|-----------|-------------|----------------------|-----------------|--------|
| 39 | KF-11 | Menambahkan paket keanggotaan baru | Nama: Platinum 3 Bulan, Harga: Rp900.000, Durasi: 90 hari | Paket tersimpan dan tersedia pada daftar paket saat pendaftaran member | Paket baru berhasil tampil di daftar | Berhasil |
| 40 | KF-11 | Mengedit data paket keanggotaan | Ubah harga paket "Gold 1 Bulan" dari Rp300.000 menjadi Rp350.000 | Data paket berhasil diperbarui di basis data | Harga paket berhasil berubah | Berhasil |
| 41 | KF-11 | Menghapus paket keanggotaan yang tidak digunakan | Klik hapus pada paket yang dipilih | Sistem menampilkan konfirmasi lalu menghapus data paket | Paket berhasil dihapus dari daftar | Berhasil |
| 42 | KF-19 | Menambahkan data latihan (Exercise) | Nama: Bench Press, Kategori: Dada, Deskripsi latihan | Data latihan tersimpan dan tersedia di menu jadwal latihan | Data latihan berhasil tersimpan | Berhasil |
| 43 | KF-24 | Membuat akun pengguna baru untuk kasir | Nama, Email, Role: Kasir, Password | Akun kasir baru berhasil dibuat dan dapat digunakan untuk login | Akun baru berhasil tersimpan | Berhasil |
| 44 | KF-24 | Menonaktifkan akun pengguna kasir | Pilih akun kasir aktif, klik "Nonaktifkan" | Akun dinonaktifkan dan pengguna tidak dapat login menggunakan akun tersebut | Login dengan akun yang dinonaktifkan ditolak | Berhasil |
| 45 | KF-25 | Melihat log aktivitas sistem | Akses halaman /admin/activity-log | Sistem menampilkan daftar log aktivitas lengkap yang memuat: nama pengguna, aksi, waktu, dan alamat IP | Tabel log aktivitas berhasil tampil | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

---

### 3.3.3 Rekapitulasi Hasil Pengujian Black-Box

Berdasarkan pengujian black-box yang telah dilakukan terhadap seluruh modul sistem, diperoleh rekapitulasi hasil sebagaimana disajikan pada Tabel 3.8 berikut.

**Tabel 3.8 Rekapitulasi Hasil Pengujian Black-Box**

| No | Modul yang Diuji | Jumlah Kasus Uji | Berhasil | Tidak Berhasil | Persentase Keberhasilan |
|----|-----------------|-----------------|----------|----------------|------------------------|
| 1 | Autentikasi | 8 | 8 | 0 | 100% |
| 2 | Manajemen Member | 14 | 14 | 0 | 100% |
| 3 | Kasir dan Transaksi | 10 | 10 | 0 | 100% |
| 4 | Laporan dan Dashboard | 6 | 6 | 0 | 100% |
| 5 | Administrasi | 7 | 7 | 0 | 100% |
| | **Total** | **45** | **45** | **0** | **100%** |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 3.8, hasil pengujian black-box menunjukkan bahwa seluruh 45 kasus uji yang mencakup lima modul fungsional utama sistem menghasilkan output yang sesuai dengan hasil yang diharapkan. Tingkat keberhasilan pengujian mencapai 100%, yang menunjukkan bahwa Sistem Informasi Manajemen Fitness (SI-BG) telah memenuhi seluruh kebutuhan fungsional yang telah ditetapkan dan layak untuk diimplementasikan.
