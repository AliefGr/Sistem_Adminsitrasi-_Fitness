BAB III

### 3.6 Analisis Kebutuhan Sistem

Analisis kebutuhan sistem merupakan tahap identifikasi dan pendefinisian seluruh kebutuhan yang harus dipenuhi oleh Sistem Informasi Administrasi Fitness. Kebutuhan sistem dibagi menjadi dua jenis, yaitu kebutuhan fungsional dan kebutuhan non-fungsional.

### 3.5.1 Kebutuhan Fungsional

Kebutuhan fungsional merupakan deskripsi layanan atau fungsi yang harus disediakan oleh sistem, menggambarkan interaksi antara sistem dengan lingkungannya (Sommerville, 2011). Kebutuhan fungsional Sistem Informasi Administrasi Fitness diidentifikasi berdasarkan analisis proses bisnis Fitness center dan wawancara dengan pengelola. Sistem ini melayani tiga peran pengguna utama, yaitu Super Admin, Admin, dan Member, dengan masing-masing hak akses yang berbeda. Kebutuhan fungsional sistem secara lengkap disajikan pada Tabel III-4 berikut.

**Tabel III-4 Kebutuhan Fungsional**

| NO | Kode | Nama Fitur | Deskripsi |
| --- | --- | --- | --- |
| 1 | KF-01 | Login Pengguna | Sistem harus dapat mengautentikasi pengguna (Super Admin, Admin, dan Member) menggunakan email dan kata sandi. |
| 2 | KF-02 | Logout Pengguna | Sistem harus menyediakan fungsi keluar sesi yang mengakhiri sesi pengguna secara aman. |
| 3 | KF-03 | Dashboard Admin | Sistem harus menampilkan ringkasan statistik pada dashboard admin meliputi: total member, pendapatan hari ini, jumlah renewal, dan jumlah pengunjung hari ini. |
| 4 | KF-04 | Pendaftaran Member Baru | Sistem harus dapat meregistrasi member baru dengan data lengkap (nama, email, nomor telepon, jenis kelamin, foto, dll.) beserta pemilihan paket keanggotaan. |
| 5 | KF-05 | Perpanjangan Member (Renewal) | Sistem harus memproses perpanjangan keanggotaan member yang sudah habis masa berlakunya beserta pembayaran dan pembuatan invoice. |
| 6 | KF-06 | Check-In Member Harian | Sistem harus mencatat kehadiran (check-in) member yang datang ke Fitness center setiap hari. |
| 7 | KF-07 | Manajemen Paket Keanggotaan | Sistem harus menyediakan fitur CRUD (buat, baca, ubah, hapus) untuk paket-paket keanggotaan (harga dan durasi). |
| 8 | KF-08 | Pencatatan Pengunjung Harian (Non-Member) | Sistem harus memungkinkan pencatatan pengunjung harian yang bukan member terdaftar beserta perhitungan biaya kunjungan. |
| 9 | KF-09 | Laporan Pendapatan | Sistem harus menampilkan laporan pendapatan dengan grafik tren, dapat difilter berdasarkan periode (harian, bulanan, tahunan), dan dapat diekspor. |
| 10 | KF-10 | Riwayat Pembayaran | Sistem harus menampilkan riwayat seluruh transaksi pembayaran yang dapat dicari dan difilter. |
| 11 | KF-11 | Manajemen Akses | Sistem harus mengelola hak akses yang diizinkan oleh Super Admin, sehingga admin hanya dapat mengakses fitur yang diizinkan oleh Super Admin. |
| 12 | KF-12 | Manajemen User | Sistem harus memungkinkan Super Admin mengelola akun admin sistem (tambah, edit, nonaktifkan Admin). |
| 13 | KF-13 | Manajemen Data Member | Sistem harus menyediakan fitur pengelolaan data member secara lengkap, mencakup kemampuan untuk menambah, melihat, mengedit, dan menghapus data member (nama, email, nomor telepon, foto, status keanggotaan, dll.) oleh admin atau kasir yang berwenang. |
| 14 | KF-14 | Dashboard Member | Sistem harus menampilkan halaman dashboard khusus untuk member berisi ringkasan status keanggotaan (aktif/tidak aktif) dan sisa masa berlaku, sebagai halaman utama setelah member login. |
| 15 | KF-15 | Self-Service Renewal Member | Sistem menyediakan mekanisme self-service renewal pada dashboard member untuk melakukan perpanjangan keanggotaan secara mandiri. |
| 16 | KF-16 | Riwayat Pembayaran Member | Sistem harus menampilkan riwayat pembayaran milik member yang sedang login pada halaman dashboard member (member hanya dapat melihat data miliknya sendiri). |
| 17 | KF-17 | Riwayat Check-In Member | Sistem harus menampilkan riwayat kehadiran/check-in milik member yang sedang login pada halaman dashboard member. |
| 18 | KF-18 | Pengaturan Profil Pengguna | Sistem harus menyediakan halaman pengaturan yang memungkinkan pengguna memperbarui data profil pribadi (nama, email, kata sandi) serta mengaktifkan atau menonaktifkan fitur keamanan seperti Two-Factor Authentication (2FA). |
| 19 | KF-19 | Kartu Member Digital | Sistem harus menyediakan kartu anggota digital berisi kode QR unik yang dapat ditampilkan dan diunduh oleh member. |
| 20 | KF-20 | Pemrosesan Transaksi Pembayaran | Sistem harus memproses transaksi pembayaran dengan berbagai metode (cash, QRIS) dan mencatatnya sebagai pendapatan. |
| 21 | KF-21 | Pembuatan Invoice | Sistem harus menghasilkan invoice/struk dalam format PDF setelah transaksi berhasil sebagai bukti pembayaran. |
| 22 | KF-22 | Landing Page | Sistem harus menyediakan halaman utama (landing page) yang menampilkan informasi umum tentang Fitness center, termasuk deskripsi layanan, paket keanggotaan, dan tautan untuk menghubungi pengelola, yang dapat diakses tanpa login. |
| 23 | KF-23 | Dashboard Statistik | Sistem harus menampilkan dashboard statistik secara real-time bagi Admin dan Super Admin, mencakup data pendapatan hari ini, total member aktif, jumlah renewal, dan jumlah pengunjung harian dalam bentuk kartu statistik dan grafik tren. |
| 24 | KF-24 | Manajemen Akun Pengguna Sistem | Sistem harus memungkinkan Super Admin mengelola akun pengguna sistem secara penuh, mencakup penambahan akun baru (Admin/Kasir), pengeditan data pengguna, serta pengaktifan dan penonaktifan akun pengguna. |
| 25 | KF-25 | Log Aktivitas Sistem | Sistem harus mencatat dan menampilkan seluruh log aktivitas pengguna secara detail (mencakup identitas pengguna, jenis aksi, waktu kejadian, dan alamat IP) guna keperluan pemantauan dan audit jejak (audit trail) oleh Super Admin. |

### 3.5.2 Kebutuhan Non-Fungsional

Kebutuhan non-fungsional merupakan deskripsi batasan layanan atau fungsi yang ditawarkan oleh sistem, menyangkut aspek kualitas sistem secara keseluruhan (Pressman, 2010). Kebutuhan non-fungsional sistem meliputi aspek keamanan, kegunaan, kompatibilitas, dan kemudahan pemeliharaan.

Kebutuhan non-fungsional sistem secara lengkap disajikan pada Tabel III-5 berikut.

**Tabel III-5 Kebutuhan Non-Fungsional**

| NO | Kode | Kategori | Deskripsi |
| --- | --- | --- | --- |
| 1 | KNF-01 | Keamanan | Sistem harus mengenkripsi kata sandi pengguna menggunakan algoritma hashing bcrypt. |
| 2 | KNF-02 | Keamanan | Sistem harus mengimplementasikan mekanisme kontrol sesi yang memastikan pengguna yang tidak terautentikasi tidak dapat mengakses halaman yang dilindungi. |
| 3 | KNF-03 | Kegunaan | Antarmuka sistem harus responsif dan dapat digunakan dengan baik pada perangkat desktop (≥1024px) dan tablet (≥768px). |
| 4 | KNF-04 | Kegunaan | Sistem harus menampilkan pesan kesalahan yang informatif dan mudah dipahami pengguna ketika terjadi kesalahan input atau kegagalan proses. |
| 5 | KNF-05 | Kompatibilitas | Sistem harus dapat diakses melalui browser modern (Google Chrome, Mozilla Firefox, Microsoft Edge) versi terbaru tanpa memerlukan plugin tambahan. |
| 6 | KNF-06 | Pemeliharaan | Kode sumber sistem harus mengikuti struktur MVC (Model-View-Controller) menggunakan framework Laravel agar mudah dipelihara dan dikembangkan lebih lanjut. |

---

# BAB IV
HASIL DAN PEMBAHASAN

## 4.1 Implementasi Perancangan

Subbab ini memaparkan seluruh hasil implementasi Sistem Informasi Administrasi Fitness yang dikembangkan menggunakan metodologi Agile Development. Implementasi disajikan mengikuti alur sesi pengembangan (Iterasi) yang telah direncanakan, mencakup Product Backlog sebagai dasar perencanaan, rencana kerja setiap Iterasi, tampilan antarmuka dan fungsionalitas yang dihasilkan, serta hasil tinjauan dan pengujian black-box di akhir setiap Iterasi. Pendekatan ini memungkinkan penelusuran (traceability) yang jelas dari kebutuhan hingga implementasi.

### 4.1.1 Product Backlog

Product Backlog adalah daftar terurut dari seluruh kebutuhan sistem yang dinyatakan dalam bentuk User Story menggunakan format "Sebagai [peran], saya ingin [fitur] agar [tujuan]." Setiap item memiliki referensi silang ke Kode Kebutuhan Fungsional (Kode KF) yang telah ditetapkan pada Tabel 3.1.

**Tabel IV-1 Product Backlog**

| No | Kode | Kode KF | User Story | Iterasi |
| --- | --- | --- | --- | --- |
| 1 | US-01 | KF-01 | Sebagai pengguna, dapat melakukan login menggunakan email dan password agar dapat mengakses sistem sesuai perannya. | Iterasi 1 |
| 2 | US-02 | KF-02 | Sebagai pengguna, dapat logout dari sistem agar sesi saya berakhir dengan aman. | Iterasi 1 |
| 3 | US-03 | KF-11 | Sebagai Super Admin, saya ingin sistem memiliki manajemen hak akses berbasis peran (Super Admin, Admin, Member) agar setiap pengguna hanya dapat mengakses fitur yang diizinkan. | Iterasi 1 |
| 4 | US-04 | KF-07 | Sebagai Super Admin, dapat menambah, mengedit, dan menghapus paket keanggotaan agar harga dan durasi paket selalu dapat diperbarui sesuai kebutuhan. | Iterasi 1 |
| 5 | US-05 | KF-04 | Sebagai kasir, dapat mendaftarkan member baru dengan data lengkap agar proses pendaftaran tercatat di sistem. | Iterasi 1 |
| 6 | US-06 | KF-13 | Sebagai kasir, dapat mencari dan mengelola data member berdasarkan nama, kode member, atau nomor telepon agar dapat menemukan dan memperbarui data member dengan cepat. | Iterasi 1 |
| 7 | US-07 | KF-20 | Sebagai kasir, dapat memproses transaksi pembayaran (tunai, QRIS) agar pendapatan Fitness center tercatat dengan benar. | Iterasi 2 |
| 8 | US-08 | KF-21 | Sebagai kasir, dapat menghasilkan invoice/struk PDF setelah transaksi agar member mendapatkan bukti pembayaran. | Iterasi 2 |
| 9 | US-09 | KF-05 | Sebagai kasir, dapat memproses perpanjangan keanggotaan member yang sudah expired agar member dapat kembali aktif. | Iterasi 2 |
| 10 | US-10 | KF-06 | Sebagai kasir, dapat melakukan Check-In member menggunakan scan QR code agar kehadiran member tercatat otomatis. | Iterasi 2 |
| 11 | US-11 | KF-08 | Sebagai kasir, dapat mencatat pengunjung harian non-member agar pendapatan kunjungan harian terdokumentasi. | Iterasi 2 |
| 12 | US-12 | KF-15 | Sebagai kasir, dapat melihat dan mengonfirmasi member dengan status pending agar proses verifikasi pendaftaran berjalan tertib. | Iterasi 2 |
| 13 | US-13 | KF-06 | Sebagai kasir, dapat melakukan scan barcode/QR code menggunakan kamera untuk mengidentifikasi member dengan cepat. | Iterasi 2 |
| 14 | US-14 | KF-09 | Sebagai admin, dapat melihat laporan pendapatan dengan filter periode dan grafik tren agar keuangan dapat dimonitor. | Iterasi 3 |
| 15 | US-15 | KF-09 | Sebagai admin, dapat mengekspor laporan pendapatan ke format Excel/PDF agar data dapat dianalisis lebih lanjut. | Iterasi 3 |
| 16 | US-16 | KF-23 | Sebagai Admin, dapat melihat dashboard statistik (pendapatan, total member, renewal, pengunjung) agar dapat memantau kondisi Fitness center secara real-time. | Iterasi 3 |
| 17 | US-17 | KF-24 | Sebagai Super Admin, dapat mengelola akun pengguna sistem (tambah, edit, nonaktifkan) agar hak akses admin selalu terkendali. | Iterasi 3 |
| 18 | US-18 | KF-25 | Sebagai Super Admin, dapat melihat log aktivitas seluruh pengguna agar jejak audit sistem terdokumentasi. | Iterasi 3 |
| 19 | US-19 | KF-19 | Sebagai member, dapat melihat kartu anggota digital dengan QR code unik agar dapat melakukan Check-In tanpa kartu fisik. | Iterasi 3 |
| 20 | US-20 | KF-14 | Sebagai member, dapat melihat dashboard berisi info keanggotaan, status, tanggal expired, dan riwayat check-in. | Iterasi 3 |
| 21 | US-21 | KF-16 | Sebagai member, dapat melihat riwayat pembayaran milik saya sendiri pada dashboard member agar dapat memantau histori transaksi secara mandiri. | Iterasi 3 |
| 22 | US-22 | KF-17 | Sebagai member, dapat melihat riwayat check-in milik saya sendiri agar dapat memantau kehadiran di Fitness center. | Iterasi 3 |
| 23 | US-23 | KF-22 | Sebagai pengunjung umum, dapat mengakses halaman landing page sistem untuk mendapatkan informasi tentang Fitness center dan paket keanggotaan yang tersedia. | Iterasi 3 |
| 24 | US-24 | KF-18 | Sebagai pengguna, dapat memperbarui profil pribadi dan mengelola pengaturan akun agar data profil selalu akurat. | Iterasi 4 |
| 25 | US-25 | KF-18 | Sebagai pengguna, dapat mengaktifkan Two-Factor Authentication (2FA) agar keamanan akun saya meningkat. | Iterasi 4 |

### 4.1.2 Iterasi 1

Iterasi 1 merupakan Iterasi pertama yang berfokus pada pembangunan komponen fondasi sistem. Komponen-komponen ini bersifat prasyarat bagi seluruh Iterasi berikutnya. Tujuan Iterasi yang ditetapkan adalah: membangun mekanisme autentikasi pengguna, manajemen hak akses berbasis peran (RBAC), manajemen paket keanggotaan, serta fitur pendaftaran dan pencarian member. Iterasi 1 dilaksanakan selama dua minggu (Minggu ke-1 hingga Minggu ke-2) mencakup User Story US-01 hingga US-06.

**1. Rencana Kerja Iterasi 1**

Rincian tugas teknis yang dikerjakan selama Iterasi 1 disajikan pada Tabel IV-2 berikut.

**Tabel IV-2 Rencana Kerja Iterasi 1**

| No | Kode | User Story | Task | Status |
| --- | --- | --- | --- | --- |
| 1 | US-01 | Login pengguna | Buat form login dengan validasi | Selesai |
|  |  |  | Implementasi autentikasi Laravel Session | Selesai |
|  |  |  | Buat halaman login dengan desain responsif | Selesai |
| 2 | US-02 | Logout pengguna | Implementasi endpoint logout dan clear session | Selesai |
|  |  |  | Tambah tombol logout di navbar | Selesai |
| 3 | US-03 | Manajemen hak akses (Role) | Setup package Spatie Laravel Permission | Selesai |
|  |  |  | Definisikan role: Admin, Kasir, Member | Selesai |
|  |  |  | Buat middleware proteksi route per role | Selesai |
|  |  |  | Implementasi conditional render UI berdasarkan role | Selesai |
| 4 | US-04 | Manajemen paket keanggotaan | Buat tabel membership_plans dan Model | Selesai |
|  |  |  | Buat CRUD paket (Controller, Form, dan Tabel) | Selesai |
| 5 | US-05 | Pendaftaran member baru | Buat tabel members dan Model dengan seluruh kolom | Selesai |
|  |  |  | Buat form pendaftaran multi-step dengan validasi | Selesai |
|  |  |  | Implementasi upload foto member | Selesai |
|  |  |  | Generate kode member unik secara otomatis | Selesai |
| 6 | US-06 | Pencarian member | Buat fitur search dengan filter (nama/kode/telepon) | Selesai |
|  |  |  | Tampilkan hasil pencarian di tabel paginasi | Selesai |

### 4.1.3 Iterasi 2

Iterasi 2 difokuskan pada pembangunan seluruh fungsionalitas operasional kasir yang merupakan inti proses bisnis Fitness center sehari-hari. Tujuan Iterasi adalah membangun modul kasir secara lengkap: scan QR code, Check-In member, pemrosesan pembayaran berbagai metode, renewal keanggotaan, invoice PDF, pencatatan pengunjung harian, dan pengelolaan member pending.

Iterasi 2 merupakan Iterasi dengan beban kerja terbesar, karena melibatkan banyak alur logika bisnis yang kompleks.

**1. Rencana Kerja Iterasi 2**

Rincian tugas teknis yang dikerjakan selama Iterasi 2 disajikan pada Tabel IV-3 berikut.

**Tabel IV-3 Rencana Kerja Iterasi 2**

| No | Kode | User Story | Task | Status |
| --- | --- | --- | --- | --- |
| 7 | US-07 | Pemrosesan pembayaran | Buat tabel transactions dan Model | Selesai |
|  |  |  | Implementasi form transaksi multi-metode bayar | Selesai |
|  |  |  | Hitung kembalian otomatis untuk pembayaran tunai | Selesai |
|  |  |  | Validasi jumlah pembayaran tidak kurang dari tagihan | Selesai |
| 8 | US-08 | Invoice PDF | Buat template invoice menggunakan Laravel PDF | Selesai |
|  |  |  | Implementasi endpoint download PDF | Selesai |
| 9 | US-09 | Renewal keanggotaan | Buat tabel renewal_transactions dan Model | Selesai |
|  |  |  | Implementasi proses renewal dan update expiry date | Selesai |
|  |  |  | Tampilkan riwayat renewal per member | Selesai |
| 10 | US-10 | Check-In member | Buat tabel member_checkins dan Model | Selesai |
|  |  |  | Implementasi endpoint Check-In via kode member | Selesai |
|  |  |  | Validasi status aktif sebelum Check-In diizinkan | Selesai |
| 11 | US-11 | Pengunjung harian | Buat tabel daily_visitors dan Model | Selesai |
|  |  |  | Buat form input pengunjung harian dan perhitungan biaya | Selesai |
| 12 | US-12 | Konfirmasi member pending | Tampilkan daftar member berstatus pending | Selesai |
|  |  |  | Implementasi aksi konfirmasi dan tolak member | Selesai |
| 13 | US-13 | Scan QR/Barcode | Integrasi library kamera (webcam) di React | Selesai |
|  |  |  | Implementasi decode QR code dari kamera | Selesai |
|  |  |  | Hubungkan hasil scan ke pencarian member | Selesai |

### 4.1.4 Iterasi 3

Iterasi 3 mencakup pengembangan modul laporan, dashboard statistik untuk setiap peran pengguna, fitur administrasi pengguna, log aktivitas sistem, serta fitur-fitur yang diperuntukkan khusus bagi Member. Iterasi ini dilaksanakan selama dua minggu (Minggu ke-5 hingga ke-6).

**1. Rencana Kerja Iterasi 3**

Rincian tugas teknis yang dikerjakan selama Iterasi 3 disajikan pada Tabel IV-4 berikut.

**Tabel IV-4 Rencana Kerja Iterasi 3**

| No | Kode | User Story | Task | Status |
| --- | --- | --- | --- | --- |
| 14 | US-14 | Laporan pendapatan | Buat query agregasi pendapatan per periode | Selesai |
|  |  |  | Implementasi filter periode (harian/bulanan/tahunan) | Selesai |
|  |  |  | Integrasi grafik tren pendapatan (LineChart) | Selesai |
| 15 | US-15 | Ekspor laporan Excel | Implementasi ekspor Excel dengan Laravel Excel | Selesai |
| 16 | US-16 | Dashboard statistik | Buat query statistik: revenue, member, renewal, visitor | Selesai |
|  |  |  | Render card statistik dan grafik di dashboard | Selesai |
|  |  |  | Buat tampilan dashboard khusus untuk role Member | Selesai |
| 17 | US-17 | Manajemen pengguna | Buat CRUD pengguna sistem (admin) | Selesai |
|  |  |  | Implementasi nonaktifkan/aktifkan akun pengguna | Selesai |
| 18 | US-18 | Log aktivitas | Implementasi pencatatan log aktivitas (ActivityLog Model) | Selesai |
|  |  |  | Tampilkan halaman log aktivitas dengan filter | Selesai |
| 19 | US-19 | Kartu member digital | Generate QR code unik per member | Selesai |
|  |  |  | Buat tampilan kartu member digital yang dapat diunduh | Selesai |
| 20 | US-20 | Dashboard member | Tampilkan info keanggotaan, status, dan riwayat transaksi member | Selesai |

### 4.1.5 Iterasi 4

Iterasi 4 merupakan Iterasi terakhir yang berfokus pada pengembangan fitur kebugaran member dan peningkatan keamanan sistem. Beban kerja yang lebih ringan disengaja agar dapat melakukan pengujian menyeluruh dan penyempurnaan sistem di akhir pengembangan.

**1. Rencana Kerja Iterasi 4**

Rincian tugas teknis yang dikerjakan selama Iterasi 4 disajikan pada Tabel IV-5 berikut.

**Tabel IV-5 Rencana Kerja Iterasi 4**

| No | Kode | User Story | Task | Status |
| --- | --- | --- | --- | --- |
| 24 | US-24 | Profil kebugaran | Buat tabel member_Fitness_profile dan Model | Selesai |
|  |  |  | Buat form input/update profil kebugaran | Selesai |
| 25 | US-25 | Two-Factor Auth (2FA) | Implementasi 2FA menggunakan Laravel Fortify | Selesai |
|  |  |  | Buat UI setup dan verifikasi kode OTP 2FA | Selesai |

---

### 4.1.7 Pengujian Black Box Testing

Pengujian sistem dilakukan menggunakan metode black-box testing. Menurut Pressman (2010), pengujian black-box berfokus pada persyaratan fungsional perangkat lunak, memungkinkan rekayasawan perangkat lunak untuk memperoleh sekumpulan kondisi input yang sepenuhnya menggunakan semua persyaratan fungsional suatu program. Pengujian ini tidak memperhatikan struktur logis internal perangkat lunak, melainkan berfokus pada domain informasi, yaitu apa yang dimasukkan ke dalam sistem (input), apa yang dihasilkan oleh sistem (output), dan apakah output tersebut sesuai dengan yang diharapkan.

Pengujian dilakukan terhadap seluruh modul fungsional sistem yang mencakup: modul autentikasi, modul manajemen member, modul kasir dan transaksi, modul laporan dan dashboard, serta modul administrasi.

#### 1. Hasil Pengujian Black Box Testing Autentikasi

Pengujian modul autentikasi bertujuan untuk memverifikasi bahwa mekanisme login, logout, two-factor authentication (2FA), dan pembatasan hak akses berbasis peran bekerja dengan benar. Hasil pengujian modul autentikasi disajikan pada Tabel IV-6.

**Tabel IV-6 Hasil Pengujian Black Box Testing Autentikasi**

| No | Kode | Kasus Yang Diuji | Hasil Yang Diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | KF-01 | Login dengan kredensial valid | Sistem memproses login, mengarahkan pengguna ke halaman dashboard sesuai peran | Valid |
| 2 | KF-01 | Login dengan password salah | Sistem menampilkan pesan kesalahan "Kredensial tidak sesuai" | Valid |
| 3 | KF-01 | Login dengan email tidak terdaftar | Sistem menampilkan pesan kesalahan | Valid |
| 4 | KF-01 | Login dengan field kosong | Sistem menampilkan validasi "Field wajib diisi" | Valid |
| 5 | KF-02 | Logout dari sistem | Sesi pengguna dihapus, diarahkan ke halaman login | Valid |
| 6 | KF-03 | Akses halaman super admin oleh admin | Sistem menolak akses dan menampilkan halaman 403 atau redirect | Valid |
| 7 | KF-11 | Akses fitur yang tidak diizinkan oleh peran pengguna | Sistem menolak akses dan menampilkan halaman 403 atau redirect ke halaman yang sesuai peran | Valid |
| 8 | KF-11 | Member mencoba mengakses halaman admin/kasir | Sistem menolak akses dan mengarahkan ke dashboard member | Valid |

#### 2. Hasil Pengujian Black Box Testing Manajemen Member

Pengujian modul manajemen member bertujuan untuk memverifikasi bahwa proses pendaftaran member baru, pencarian member (manual maupun via scan QR code), pengelolaan data member, serta fitur kartu member digital berfungsi sesuai dengan yang diharapkan. Hasil pengujian modul manajemen member disajikan pada Tabel IV-7.

**Tabel IV-7 Hasil Pengujian Black Box Testing Manajemen Member**

| No | Kode | Kasus Yang Diuji | Hasil Yang Diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | KF-04 | Mendaftarkan member baru dengan data lengkap | Member baru berhasil terdaftar, data tersimpan di database, kode member unik tergenerate secara otomatis | Valid |
| 2 | KF-04 | Mendaftarkan member dengan email duplikat | Sistem menampilkan pesan kesalahan "Email sudah terdaftar" dan pendaftaran dibatalkan | Valid |
| 3 | KF-04 | Mendaftarkan member tanpa mengisi data wajib | Sistem menampilkan pesan validasi pada setiap field yang kosong dan pendaftaran tidak dapat dilanjutkan | Valid |
| 4 | KF-13 | Mengedit data member yang sudah terdaftar | Data member berhasil diperbarui di database, perubahan tampil pada halaman detail member | Valid |
| 5 | KF-13 | Menghapus data member | Sistem menampilkan konfirmasi penghapusan, setelah dikonfirmasi data member terhapus dari sistem | Valid |
| 6 | KF-13 | Mencari member berdasarkan nama/kode/telepon | Sistem menampilkan daftar member yang sesuai dengan kata kunci pencarian | Valid |
| 7 | KF-06 | Scan QR Code member yang valid | Sistem mengidentifikasi member dan menampilkan detail data member | Valid |
| 8 | KF-06 | Scan QR Code yang tidak dikenal | Sistem menampilkan pesan "Member tidak ditemukan" | Valid |
| 9 | KF-19 | Mengunduh kartu member digital | Sistem menghasilkan file gambar/PDF kartu member dengan QR Code unik yang dapat diunduh | Valid |

#### 3. Hasil Pengujian Black Box Testing Kasir dan Transaksi

Pengujian modul kasir dan transaksi bertujuan untuk memverifikasi bahwa seluruh proses yang dijalankan oleh kasir, meliputi Check-In member, perpanjangan keanggotaan, pemrosesan pembayaran, pembuatan invoice PDF, pencatatan pengunjung harian, dan pengelolaan member pending, berfungsi dengan benar sesuai kebutuhan fungsional. Hasil pengujian disajikan pada Tabel IV-8.

**Tabel IV-8 Hasil Pengujian Black Box Testing Kasir dan Transaksi**

| No | Kode | Kasus Yang Diuji | Hasil Yang Diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | KF-05 | Perpanjangan keanggotaan member expired | Keanggotaan diperpanjang, status berubah menjadi aktif, tanggal kadaluarsa diperbarui, dan invoice dibuat secara otomatis | Valid |
| 2 | KF-06 | Check-In member aktif | Sistem mencatat check-in, menampilkan konfirmasi dengan waktu kunjungan | Valid |
| 3 | KF-06 | Check-In member expired | Sistem menampilkan peringatan "Keanggotaan telah berakhir" dan menolak check-in | Valid |
| 4 | KF-08 | Mencatat pengunjung harian non-member dengan data lengkap | Data pengunjung harian tersimpan, biaya kunjungan dihitung otomatis sesuai tarif | Valid |
| 5 | KF-08 | Mencatat pengunjung harian tanpa mengisi data wajib | Sistem menampilkan pesan validasi pada field yang kosong | Valid |
| 6 | KF-20 | Proses transaksi dengan metode tunai | Transaksi tercatat, kembalian dihitung otomatis, status transaksi "Berhasil" | Valid |
| 7 | KF-20 | Proses transaksi dengan QRIS | Transaksi tercatat dengan status sesuai, invoice dibuat | Valid |
| 8 | KF-21 | Cetak/unduh invoice setelah transaksi | Sistem menghasilkan file invoice PDF yang dapat diunduh sebagai bukti pembayaran | Valid |
| 9 | KF-15 | Konfirmasi pembayaran member pending | Status member berubah dari "Pending" ke "Aktif", notifikasi terkirim | Valid |

#### 4. Hasil Pengujian Black Box Testing Administrasi (Super Admin)

Pengujian modul administrasi bertujuan untuk memverifikasi bahwa fitur-fitur yang dikhususkan untuk peran Super Admin, yaitu manajemen paket keanggotaan, manajemen akun pengguna sistem, serta pemantauan log aktivitas, berfungsi dengan benar. Hasil pengujian disajikan pada Tabel IV-9.

**Tabel IV-9 Hasil Pengujian Black Box Testing Administrasi**

| No | Kode | Kasus Yang Diuji | Hasil Yang Diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | KF-07 | Menambah paket keanggotaan baru | Paket tersimpan dan tersedia di daftar paket saat pendaftaran member | Valid |
| 2 | KF-07 | Mengedit paket keanggotaan | Data paket diperbarui di database | Valid |
| 3 | KF-07 | Menghapus paket keanggotaan | Sistem menampilkan konfirmasi lalu menghapus data paket | Valid |
| 4 | KF-24 | Membuat akun pengguna baru | Akun kasir baru berhasil dibuat dan dapat digunakan untuk login | Valid |
| 5 | KF-24 | Menonaktifkan akun pengguna | Akun dinonaktifkan, pengguna tidak dapat login | Valid |
| 6 | KF-25 | Melihat log aktivitas sistem | Sistem menampilkan daftar log aktivitas lengkap: user, aksi, waktu, IP | Valid |

#### 5. Hasil Pengujian Black Box Testing Laporan dan Dashboard

Pengujian modul laporan dan dashboard bertujuan untuk memverifikasi bahwa fitur pelaporan pendapatan, riwayat pembayaran, serta dashboard statistik untuk masing-masing peran pengguna berfungsi dengan benar. Hasil pengujian disajikan pada Tabel IV-10.

**Tabel IV-10 Hasil Pengujian Black Box Testing Laporan dan Dashboard**

| No | Kode | Kasus Yang Diuji | Hasil Yang Diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | KF-09 | Melihat laporan pendapatan periode tertentu | Sistem menampilkan total pendapatan, grafik tren, dan daftar transaksi sesuai filter periode yang dipilih | Valid |
| 2 | KF-09 | Ekspor laporan pendapatan | Sistem mengunduh file Excel/PDF berisi data pendapatan sesuai filter aktif | Valid |
| 3 | KF-10 | Melihat riwayat pembayaran | Sistem menampilkan riwayat seluruh transaksi yang dapat dicari dan difilter | Valid |
| 4 | KF-23 | Melihat dashboard statistik sebagai Admin | Dashboard menampilkan: Revenue hari ini, Total Member, Renewal hari ini, Pengunjung hari ini | Valid |
| 5 | KF-14 | Melihat dashboard sebagai member | Dashboard menampilkan: info keanggotaan, status, tanggal expired, dan riwayat check-in | Valid |

#### 6. Hasil Pengujian Black Box Testing Modul Member

Pengujian modul member bertujuan untuk memverifikasi bahwa fitur-fitur yang dikhususkan untuk peran Member, yaitu riwayat pembayaran pribadi, riwayat check-in pribadi, dan pengaturan profil akun, berfungsi dengan benar dan sesuai kebutuhan fungsional. Hasil pengujian disajikan pada Tabel IV-11.

**Tabel IV-11 Hasil Pengujian Black Box Testing Modul Member**

| No | Kode | Kasus Yang Diuji | Hasil Yang Diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | KF-16 | Member melihat riwayat pembayaran miliknya sendiri | Sistem menampilkan daftar riwayat pembayaran milik member yang sedang login, data member lain tidak tampil | Valid |
| 2 | KF-16 | Member mencoba mengakses riwayat pembayaran member lain | Sistem hanya menampilkan data milik member yang sedang login, data member lain tidak dapat diakses | Valid |
| 3 | KF-17 | Member melihat riwayat check-in miliknya sendiri | Sistem menampilkan daftar riwayat check-in milik member yang sedang login beserta tanggal dan waktu kunjungan | Valid |
| 4 | KF-18 | Memperbarui data profil pengguna (nama, email) | Data profil berhasil diperbarui dan perubahan tercermin pada tampilan profil | Valid |
| 5 | KF-18 | Mengubah kata sandi pengguna | Kata sandi berhasil diperbarui, pengguna harus login ulang menggunakan kata sandi baru | Valid |
| 6 | KF-18 | Mengaktifkan Two-Factor Authentication (2FA) | Sistem menampilkan QR code untuk setup 2FA, setelah dikonfigurasi login memerlukan kode OTP | Valid |
| 7 | KF-18 | Login dengan 2FA aktif menggunakan kode OTP valid | Sistem memverifikasi kode OTP dan mengizinkan akses masuk | Valid |
| 8 | KF-18 | Login dengan 2FA aktif menggunakan kode OTP salah | Sistem menolak akses dan menampilkan pesan kesalahan kode OTP | Valid |

#### 7. Hasil Pengujian Black Box Testing Landing Page

Pengujian modul landing page bertujuan untuk memverifikasi bahwa halaman publik sistem dapat diakses tanpa perlu login dan menampilkan informasi yang tepat kepada pengunjung umum. Hasil pengujian disajikan pada Tabel IV-12.

**Tabel IV-12 Hasil Pengujian Black Box Testing Landing Page**

| No | Kode | Kasus Yang Diuji | Hasil Yang Diharapkan | Status |
| --- | --- | --- | --- | --- |
| 1 | KF-22 | Mengakses halaman landing page tanpa login | Halaman landing page berhasil ditampilkan dengan informasi Fitness center, deskripsi layanan, dan daftar paket keanggotaan | Valid |
| 2 | KF-22 | Navigasi antar section pada halaman landing page | Pengguna dapat berpindah antar section (Beranda, Layanan, Paket, Kontak) dengan lancar | Valid |
