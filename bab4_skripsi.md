# BAB IV
# HASIL DAN PEMBAHASAN

## 4.1 Implementasi Perancangan

Subbab ini memaparkan seluruh hasil implementasi Sistem Informasi Manajemen Fitness (SI-BG) yang dikembangkan menggunakan metodologi **Agile Development**. Implementasi disajikan mengikuti alur sesi pengembangan (*sprint*) yang telah direncanakan, mencakup: (1) Product Backlog sebagai dasar perencanaan, (2) rencana kerja setiap sprint, (3) tampilan antarmuka dan fungsionalitas yang dihasilkan, serta (4) hasil tinjauan dan pengujian *black-box* di akhir setiap sprint. Pendekatan ini memungkinkan penelusuran (*traceability*) yang jelas dari kebutuhan hingga implementasi.

---

### 4.1.1 Product Backlog

Product Backlog adalah daftar terurut dari seluruh kebutuhan sistem yang dinyatakan dalam bentuk *User Story* menggunakan format "Sebagai [peran], saya ingin [fitur] agar [tujuan]." Setiap item memiliki estimasi kompleksitas dalam *Story Point* berskala Fibonacci (1, 2, 3, 5, 8, 13) dan referensi silang ke Kode Kebutuhan Fungsional (Kode KF) yang telah ditetapkan pada Tabel 3.1.

Prioritas item ditentukan berdasarkan nilai bisnis dan urgensi: **High** (wajib ada di rilis pertama), **Medium** (penting namun dapat ditunda), dan **Low** (fitur pelengkap). Seluruh item Product Backlog SI-BG disajikan pada Tabel 4.1 berikut.

**Tabel 4.1 Product Backlog Sistem Informasi Manajemen Fitness (SI-BG)**

| No | Kode | Kode KF | User Story | Prioritas | Story Point | Sprint |
|----|------|---------|-----------|-----------|-------------|--------|
| 1 | US-01 | KF-01 | Sebagai pengguna, saya ingin dapat login menggunakan email dan password agar dapat mengakses sistem sesuai peran saya. | High | 3 | Sprint 1 |
| 2 | US-02 | KF-02 | Sebagai pengguna, saya ingin dapat logout dari sistem agar sesi saya berakhir dengan aman. | High | 1 | Sprint 1 |
| 3 | US-03 | KF-04 | Sebagai admin, saya ingin sistem memiliki manajemen hak akses berbasis peran (Admin, Kasir, Member) agar setiap pengguna hanya dapat mengakses fitur yang diizinkan. | High | 5 | Sprint 1 |
| 4 | US-04 | KF-11 | Sebagai admin, saya ingin dapat menambah, mengedit, dan menghapus paket keanggotaan agar harga dan durasi paket selalu mutakhir. | High | 3 | Sprint 1 |
| 5 | US-05 | KF-05 | Sebagai kasir, saya ingin dapat mendaftarkan member baru dengan data lengkap agar proses pendaftaran tercatat di sistem. | High | 8 | Sprint 1 |
| 6 | US-06 | KF-07 | Sebagai kasir, saya ingin dapat mencari member berdasarkan nama, kode member, atau nomor telepon agar dapat menemukan data member dengan cepat. | High | 3 | Sprint 1 |
| 7 | US-07 | KF-12 | Sebagai kasir, saya ingin dapat memproses transaksi pembayaran (tunai, transfer, QRIS) agar pendapatan fitness center tercatat dengan benar. | High | 8 | Sprint 2 |
| 8 | US-08 | KF-13 | Sebagai kasir, saya ingin sistem dapat menghasilkan invoice/struk PDF setelah transaksi agar member mendapatkan bukti pembayaran. | High | 5 | Sprint 2 |
| 9 | US-09 | KF-09 | Sebagai kasir, saya ingin dapat memproses perpanjangan keanggotaan member yang sudah expired agar member dapat kembali aktif. | High | 8 | Sprint 2 |
| 10 | US-10 | KF-10 | Sebagai kasir, saya ingin dapat melakukan check-in member menggunakan scan QR code agar kehadiran member tercatat otomatis. | High | 8 | Sprint 2 |
| 11 | US-11 | KF-14 | Sebagai kasir, saya ingin dapat mencatat pengunjung harian non-member agar pendapatan kunjungan harian terdokumentasi. | Medium | 3 | Sprint 2 |
| 12 | US-12 | KF-15 | Sebagai kasir, saya ingin dapat melihat dan mengonfirmasi member dengan status pending agar proses verifikasi pendaftaran berjalan tertib. | Medium | 5 | Sprint 2 |
| 13 | US-13 | KF-06 | Sebagai kasir, saya ingin dapat melakukan scan barcode/QR code menggunakan kamera untuk mengidentifikasi member dengan cepat. | High | 5 | Sprint 2 |
| 14 | US-14 | KF-20 | Sebagai admin, saya ingin dapat melihat laporan pendapatan dengan filter periode dan grafik tren agar keuangan dapat dimonitor. | High | 8 | Sprint 3 |
| 15 | US-15 | KF-20, KF-21 | Sebagai admin, saya ingin dapat mengekspor laporan data member ke format Excel agar data dapat dianalisis lebih lanjut. | Medium | 3 | Sprint 3 |
| 16 | US-16 | KF-23 | Sebagai admin/staff, saya ingin dapat melihat dashboard statistik (pendapatan, total member, renewal, pengunjung) agar dapat memantau kondisi fitness center secara real-time. | High | 5 | Sprint 3 |
| 17 | US-17 | KF-24 | Sebagai admin, saya ingin dapat mengelola akun pengguna sistem (tambah, edit, nonaktifkan) agar hak akses staff selalu terkendali. | High | 5 | Sprint 3 |
| 18 | US-18 | KF-25 | Sebagai admin, saya ingin dapat melihat log aktivitas seluruh pengguna agar jejak audit sistem terdokumentasi. | Medium | 3 | Sprint 3 |
| 19 | US-19 | KF-16 | Sebagai member, saya ingin dapat melihat kartu anggota digital dengan QR code unik agar saya dapat melakukan check-in tanpa kartu fisik. | Medium | 5 | Sprint 3 |
| 20 | US-20 | KF-23 | Sebagai member, saya ingin dapat melihat dashboard berisi info keanggotaan, status, dan riwayat transaksi saya. | Medium | 5 | Sprint 3 |
| 21 | US-21 | KF-19 | Sebagai admin, saya ingin dapat mengelola database latihan (Exercise) agar jadwal latihan member dapat dibuat. | Medium | 3 | Sprint 4 |
| 22 | US-22 | KF-18 | Sebagai member, saya ingin dapat membuat dan melihat jadwal latihan saya agar sesi gym lebih terencana. | Low | 5 | Sprint 4 |
| 23 | US-23 | KF-18 | Sebagai member, saya ingin dapat mencatat log latihan yang sudah selesai agar saya dapat memantau progres latihan saya. | Low | 3 | Sprint 4 |
| 24 | US-24 | KF-17 | Sebagai member, saya ingin dapat mengisi dan memperbarui profil kebugaran (berat badan, tinggi badan, target) agar data kesehatan saya tersimpan. | Low | 3 | Sprint 4 |
| 25 | US-25 | KF-03 | Sebagai pengguna, saya ingin mengaktifkan Two-Factor Authentication (2FA) agar akun saya lebih aman. | Low | 5 | Sprint 4 |

Sumber: Hasil analisis kebutuhan, 2025.

Berdasarkan Tabel 4.1, Product Backlog SI-BG terdiri dari **25 User Story** dengan total estimasi **118 Story Point** yang didistribusikan ke dalam 4 sprint berdurasi dua minggu. Sebanyak 13 User Story berkategori High, 8 User Story berkategori Medium, dan 4 User Story berkategori Low. Seluruh 25 Kebutuhan Fungsional (KF-01 s.d. KF-25) dari Tabel 3.1 terpetakan ke minimal satu User Story, sehingga dapat dipastikan tidak ada kebutuhan yang terlewat dalam perencanaan pengembangan.

---

### 4.1.2 Sprint 1 — Fondasi Sistem dan Manajemen Member (Minggu ke-1 s.d. ke-2)

#### a. Perencanaan Sprint 1

Sprint 1 merupakan sprint pertama yang berfokus pada pembangunan komponen fondasi sistem. Komponen-komponen ini bersifat prasyarat bagi seluruh sprint berikutnya. Tujuan sprint yang ditetapkan adalah: membangun mekanisme autentikasi pengguna, manajemen hak akses berbasis peran (RBAC), manajemen paket keanggotaan, serta fitur pendaftaran dan pencarian member.

Sprint 1 dilaksanakan selama dua minggu (Minggu ke-1 hingga Minggu ke-2) dengan total estimasi **23 Story Point**, mencakup User Story US-01 hingga US-06.

#### b. Rencana Kerja Sprint 1

Rincian tugas teknis yang dikerjakan selama Sprint 1 disajikan pada Tabel 4.2 berikut.

**Tabel 4.2 Rencana Kerja Sprint 1 — Fondasi Sistem dan Manajemen Member**

| No | Kode | User Story | Task | Estimasi (Jam) | Status |
|----|------|-----------|------|----------------|--------|
| 1 | US-01 | Login pengguna | Buat form login dengan validasi | 3 | Selesai |
| | | | Implementasi autentikasi Laravel Session | 4 | Selesai |
| | | | Buat halaman login dengan desain responsif | 3 | Selesai |
| 2 | US-02 | Logout pengguna | Implementasi endpoint logout dan clear session | 1 | Selesai |
| | | | Tambah tombol logout di navbar | 1 | Selesai |
| 3 | US-03 | Manajemen hak akses (Role) | Setup package Spatie Laravel Permission | 2 | Selesai |
| | | | Definisikan role: Admin, Kasir, Member | 2 | Selesai |
| | | | Buat middleware proteksi route per role | 4 | Selesai |
| | | | Implementasi conditional render UI berdasarkan role | 3 | Selesai |
| 4 | US-04 | Manajemen paket keanggotaan | Buat tabel membership_plans dan model | 2 | Selesai |
| | | | Buat CRUD paket (Controller, Form, dan Tabel) | 6 | Selesai |
| 5 | US-05 | Pendaftaran member baru | Buat tabel members dan model dengan seluruh kolom | 3 | Selesai |
| | | | Buat form pendaftaran multi-step dengan validasi | 8 | Selesai |
| | | | Implementasi upload foto member | 2 | Selesai |
| | | | Generate kode member unik secara otomatis | 2 | Selesai |
| 6 | US-06 | Pencarian member | Buat fitur search dengan filter (nama/kode/telepon) | 4 | Selesai |
| | | | Tampilkan hasil pencarian di tabel paginasi | 3 | Selesai |

Sumber: Hasil perencanaan sprint, 2025.

#### c. Implementasi Fungsionalitas Sprint 1

Seluruh tugas pada Sprint 1 berhasil diselesaikan dalam durasi yang direncanakan. Berikut diuraikan tampilan antarmuka yang dihasilkan.

**1) Halaman Login (US-01, US-02 — KF-01, KF-02)**

Halaman login merupakan titik masuk utama sistem. Autentikasi diimplementasikan menggunakan Laravel Session dengan enkripsi kata sandi bcrypt. Form dilengkapi validasi sisi server yang menampilkan pesan kesalahan informatif apabila kredensial tidak valid. Setelah login berhasil, sistem secara otomatis mengarahkan pengguna ke dashboard sesuai perannya.

*(Gambar IV.1 Tampilan Halaman Login SI-BG)*

**2) Manajemen Hak Akses / RBAC (US-03 — KF-04)**

RBAC diimplementasikan menggunakan package Spatie Laravel Permission. Tiga peran yang didefinisikan adalah Admin, Kasir, dan Member. Setiap peran hanya dapat mengakses rute yang secara eksplisit diizinkan melalui middleware. Percobaan akses ke halaman yang tidak diizinkan secara otomatis diarahkan kembali ke dashboard pengguna yang bersangkutan.

*(Gambar IV.2 Tampilan Dashboard Pasca Login — Peran Admin/Kasir)*

**3) Manajemen Paket Keanggotaan (US-04 — KF-11)**

Halaman manajemen paket menyediakan operasi CRUD yang hanya dapat diakses Admin. Antarmuka menampilkan daftar seluruh paket dalam format tabel dengan kolom nama, harga, durasi, dan aksi. Formulir tambah/edit paket dilengkapi validasi untuk memastikan seluruh field wajib diisi.

*(Gambar IV.3 Halaman Manajemen Paket Keanggotaan)*

**4) Pendaftaran Member Baru (US-05 — KF-05)**

Proses pendaftaran member baru menggunakan form multi-step yang memandu Kasir secara bertahap: (1) data pribadi (nama, NIK, tanggal lahir, jenis kelamin, nomor telepon, foto), (2) pemilihan paket keanggotaan, dan (3) konfirmasi. Validasi server-side diterapkan di setiap langkah, termasuk pengecekan duplikasi NIK. Kode member unik digenerate otomatis oleh sistem.

*(Gambar IV.4 Form Pendaftaran Member Baru — Multi-Step)*

**5) Pencarian Member (US-06 — KF-07)**

Fitur pencarian memungkinkan Kasir menemukan member melalui tiga parameter: nama lengkap, kode member, atau nomor telepon. Hasil ditampilkan dalam tabel berpaginasi. Setiap baris dapat diklik untuk melihat detail lengkap member.

*(Gambar IV.5 Halaman Daftar Member dengan Fitur Pencarian)*

#### d. Tinjauan Sprint 1 dan Hasil Pengujian Black-Box

Tinjauan Sprint 1 dilaksanakan di akhir minggu ke-2 untuk memverifikasi bahwa seluruh fungsionalitas yang dikerjakan telah berjalan sesuai spesifikasi. Pengujian black-box difokuskan pada alur autentikasi, pembatasan hak akses, CRUD paket keanggotaan, serta proses pendaftaran dan pencarian member. Hasil pengujian disajikan pada Tabel 4.3.

**Tabel 4.3 Hasil Pengujian Black-Box Sprint 1**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Aktual | Status |
|----|---------|-----------|-------------|----------------------|--------------|--------|
| 1 | KF-01 | Login dengan kredensial valid | Email dan password benar | Masuk ke dashboard sesuai peran | Diarahkan ke dashboard sesuai peran pengguna | Berhasil |
| 2 | KF-01 | Login dengan password salah | Password tidak valid | Muncul pesan error autentikasi | Pesan "Kredensial tidak sesuai" tampil | Berhasil |
| 3 | KF-01 | Login dengan field kosong | Semua field kosong | Validasi menampilkan pesan wajib isi | Pesan validasi muncul di form | Berhasil |
| 4 | KF-02 | Logout dari sistem | Klik tombol logout | Sesi berakhir, diarahkan ke halaman login | Diarahkan ke halaman /login | Berhasil |
| 5 | KF-04 | Kasir mengakses halaman admin | Login kasir, akses /admin | Akses ditolak atau redirect | Redirect ke dashboard kasir | Berhasil |
| 6 | KF-11 | Tambah paket keanggotaan baru | Nama, harga, dan durasi valid | Paket tersimpan dan tampil di daftar | Paket baru tampil di daftar | Berhasil |
| 7 | KF-11 | Tambah paket tanpa mengisi nama | Field nama kosong | Validasi field muncul | Pesan validasi field nama tampil | Berhasil |
| 8 | KF-05 | Daftarkan member baru dengan data lengkap | Semua field diisi valid | Member terdaftar, kode member digenerate | Member tersimpan dan kode member muncul | Berhasil |
| 9 | KF-05 | Daftarkan member dengan NIK duplikat | NIK yang sudah terdaftar | Sistem menolak dengan pesan error | Pesan "NIK sudah terdaftar" muncul | Berhasil |
| 10 | KF-07 | Cari member dengan nama yang terdaftar | Kata kunci "Budi" | Daftar member dengan nama "Budi" tampil | Hasil pencarian relevan muncul | Berhasil |
| 11 | KF-07 | Cari member dengan kata kunci tidak ditemukan | Kata kunci "zzzxxx" | Daftar kosong atau pesan tidak ditemukan | Daftar kosong ditampilkan | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 4.3, seluruh **11 kasus uji** pada Sprint 1 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Sprint 1 dinyatakan **tercapai 100%**.

---

### 4.1.3 Sprint 2 — Modul Kasir dan Transaksi (Minggu ke-3 s.d. ke-4)

#### a. Perencanaan Sprint 2

Sprint 2 difokuskan pada pembangunan seluruh fungsionalitas operasional kasir yang merupakan inti proses bisnis fitness center sehari-hari. Tujuan sprint adalah membangun modul kasir secara lengkap: scan QR code, check-in member, pemrosesan pembayaran berbagai metode, renewal keanggotaan, invoice PDF, pencatatan pengunjung harian, dan pengelolaan member pending.

Sprint 2 merupakan sprint dengan beban kerja terbesar, yaitu **42 Story Point** (US-07 s.d. US-13), karena melibatkan banyak alur logika bisnis yang kompleks.

#### b. Rencana Kerja Sprint 2

**Tabel 4.4 Rencana Kerja Sprint 2 — Modul Kasir dan Transaksi**

| No | Kode | User Story | Task | Estimasi (Jam) | Status |
|----|------|-----------|------|----------------|--------|
| 7 | US-07 | Pemrosesan pembayaran | Buat tabel transactions dan model | 2 | Selesai |
| | | | Implementasi form transaksi multi-metode bayar | 6 | Selesai |
| | | | Hitung kembalian otomatis untuk pembayaran tunai | 3 | Selesai |
| | | | Validasi jumlah pembayaran tidak kurang dari tagihan | 2 | Selesai |
| 8 | US-08 | Invoice PDF | Buat template invoice menggunakan Laravel PDF | 5 | Selesai |
| | | | Implementasi endpoint download PDF | 3 | Selesai |
| 9 | US-09 | Renewal keanggotaan | Buat tabel renewal_transactions dan model | 2 | Selesai |
| | | | Implementasi proses renewal dan update expiry date | 6 | Selesai |
| | | | Tampilkan riwayat renewal per member | 3 | Selesai |
| 10 | US-10 | Check-in member | Buat tabel member_checkins dan model | 2 | Selesai |
| | | | Implementasi endpoint check-in via kode member | 4 | Selesai |
| | | | Validasi status aktif sebelum check-in diizinkan | 3 | Selesai |
| 13 | US-13 | Scan QR/Barcode | Integrasi library kamera (webcam) di React | 4 | Selesai |
| | | | Implementasi decode QR code dari kamera | 5 | Selesai |
| | | | Hubungkan hasil scan ke pencarian member | 3 | Selesai |
| 11 | US-11 | Pengunjung harian | Buat tabel daily_visitors dan model | 2 | Selesai |
| | | | Buat form input pengunjung harian dan perhitungan biaya | 4 | Selesai |
| 12 | US-12 | Konfirmasi member pending | Tampilkan daftar member berstatus pending | 3 | Selesai |
| | | | Implementasi aksi konfirmasi dan tolak member | 4 | Selesai |

Sumber: Hasil perencanaan sprint, 2025.

#### c. Implementasi Fungsionalitas Sprint 2

**1) Pemindaian QR Code / Barcode (US-13 — KF-06)**

Fitur scan QR code diimplementasikan menggunakan library kamera berbasis React yang memanfaatkan webcam perangkat secara langsung. Sistem membaca dan mendekode QR code secara *real-time* dan secara otomatis menampilkan data member yang teridentifikasi, memberikan respons identifikasi di bawah 2 detik sesuai kebutuhan KNF-04.

*(Gambar IV.6 Tampilan Antarmuka Scanner QR Code / Barcode)*

**2) Check-in Member Harian (US-10 — KF-10)**

Setelah member teridentifikasi, Kasir dapat melakukan check-in dengan satu klik. Sistem memvalidasi status keanggotaan: jika aktif, check-in dicatat ke tabel `member_checkins` beserta *timestamp*; jika kadaluarsa, sistem menampilkan notifikasi peringatan dan menolak check-in.

*(Gambar IV.7 Halaman Check-in Member dan Konfirmasi Kunjungan)*

**3) Pemrosesan Transaksi Pembayaran (US-07 — KF-12)**

Modul transaksi mendukung tiga metode pembayaran: tunai, transfer bank, dan QRIS. Untuk pembayaran tunai, sistem menghitung kembalian secara otomatis. Validasi memastikan jumlah bayar tidak lebih kecil dari total tagihan. Setiap transaksi berhasil disimpan dengan status "Berhasil" dan memperbarui status keanggotaan member.

*(Gambar IV.8 Form Pemrosesan Transaksi Pembayaran dengan Pilihan Metode)*

**4) Invoice PDF (US-08 — KF-13)**

Setelah transaksi berhasil, sistem menyediakan tombol cetak/unduh invoice. Invoice dihasilkan menggunakan Laravel PDF dan memuat: nomor transaksi, tanggal, data member, rincian paket, jumlah tagihan, metode pembayaran, jumlah bayar, dan kembalian.

*(Gambar IV.9 Contoh Tampilan Invoice PDF yang Dihasilkan Sistem)*

**5) Perpanjangan Keanggotaan / Renewal (US-09 — KF-09)**

Kasir dapat memperpanjang keanggotaan member yang sudah habis masa berlakunya dengan memilih paket dan memproses pembayaran. Sistem secara otomatis memperbarui tanggal kadaluarsa, mengubah status dari "Expired" menjadi "Aktif", dan mencatat riwayat ke tabel `renewal_transactions`.

*(Gambar IV.10 Halaman Proses Perpanjangan Keanggotaan (Renewal))*

**6) Pencatatan Pengunjung Harian Non-Member (US-11 — KF-14)**

Kasir dapat mencatat pengunjung yang bukan member terdaftar. Data yang dicatat meliputi nama pengunjung dan tarif kunjungan. Data tersimpan di tabel `daily_visitors` dan digunakan sebagai komponen laporan pendapatan harian.

*(Gambar IV.11 Form Pencatatan Pengunjung Harian Non-Member)*

**7) Pengelolaan Member Pending (US-12 — KF-15)**

Member yang mendaftar mandiri namun pembayarannya belum terverifikasi berstatus "Pending". Kasir dapat **Konfirmasi** (mengubah status menjadi "Aktif") atau **Tolak** (menghapus dari antrian). Fitur ini memastikan hanya member dengan pembayaran terverifikasi yang mendapat akses penuh.

*(Gambar IV.12 Daftar dan Pengelolaan Member Berstatus Pending)*

#### d. Tinjauan Sprint 2 dan Hasil Pengujian Black-Box

**Tabel 4.5 Hasil Pengujian Black-Box Sprint 2**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Aktual | Status |
|----|---------|-----------|-------------|----------------------|--------------|--------|
| 12 | KF-06 | Scan QR Code member aktif | QR code valid dari kamera | Data member tampil otomatis di layar | Data member muncul di layar kasir | Berhasil |
| 13 | KF-06 | Scan QR Code yang tidak valid | QR code acak atau bukan milik sistem | Pesan "Member tidak ditemukan" | Pesan error tampil | Berhasil |
| 14 | KF-10 | Check-in member dengan status aktif | Kode atau scan member aktif | Check-in tercatat, konfirmasi muncul | Konfirmasi check-in berhasil tampil | Berhasil |
| 15 | KF-10 | Check-in member dengan keanggotaan expired | Kode member yang sudah kadaluarsa | Sistem menolak, pesan expired muncul | Pesan "Keanggotaan berakhir" tampil | Berhasil |
| 16 | KF-12 | Transaksi tunai dengan jumlah bayar tepat | Bayar sama dengan harga paket | Transaksi berhasil, kembalian Rp 0 | Transaksi tersimpan, kembalian 0 tampil | Berhasil |
| 17 | KF-12 | Transaksi tunai dengan pembayaran kurang | Bayar lebih kecil dari harga paket | Sistem menolak proses transaksi | Pesan "Pembayaran kurang" tampil | Berhasil |
| 18 | KF-13 | Cetak atau unduh invoice PDF | Klik "Cetak Invoice" setelah transaksi | File PDF invoice berhasil diunduh | File PDF berhasil diunduh | Berhasil |
| 19 | KF-09 | Renewal member expired | Pilih paket, bayar lunas | Status aktif kembali, expiry diperpanjang | Status berubah menjadi aktif | Berhasil |
| 20 | KF-14 | Catat pengunjung harian non-member | Nama pengunjung dan bayar tarif harian | Data pengunjung tersimpan di basis data | Data tersimpan di basis data | Berhasil |
| 21 | KF-15 | Konfirmasi member berstatus pending | Klik "Konfirmasi" pada member pending | Status berubah menjadi aktif | Status member berhasil berubah aktif | Berhasil |
| 22 | KF-15 | Tolak member berstatus pending | Klik "Tolak" pada member pending | Data pending dihapus dari antrian | Member pending dihapus dari antrian | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 4.5, seluruh **11 kasus uji** pada Sprint 2 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Sprint 2 dinyatakan **tercapai 100%**.

---

### 4.1.4 Sprint 3 — Laporan, Dashboard, dan Fitur Member (Minggu ke-5 s.d. ke-6)

#### a. Perencanaan Sprint 3

Sprint 3 mencakup pengembangan modul laporan, dashboard statistik untuk setiap peran pengguna, fitur administrasi pengguna, log aktivitas sistem, serta fitur-fitur yang diperuntukkan khusus bagi Member. Sprint ini dilaksanakan selama dua minggu (Minggu ke-5 hingga ke-6) dengan total **34 Story Point** (US-14 s.d. US-20).

#### b. Rencana Kerja Sprint 3

**Tabel 4.6 Rencana Kerja Sprint 3 — Laporan, Dashboard, dan Fitur Member**

| No | Kode | User Story | Task | Estimasi (Jam) | Status |
|----|------|-----------|------|----------------|--------|
| 14 | US-14 | Laporan pendapatan | Buat query agregasi pendapatan per periode | 5 | Selesai |
| | | | Implementasi filter periode (harian/bulanan/tahunan) | 3 | Selesai |
| | | | Integrasi grafik tren pendapatan (LineChart) | 4 | Selesai |
| 15 | US-15 | Ekspor laporan Excel | Implementasi ekspor Excel dengan Laravel Excel | 4 | Selesai |
| 16 | US-16 | Dashboard statistik | Buat query statistik: revenue, member, renewal, visitor | 5 | Selesai |
| | | | Render card statistik dan grafik di dashboard | 5 | Selesai |
| | | | Buat tampilan dashboard khusus untuk role Member | 3 | Selesai |
| 17 | US-17 | Manajemen pengguna | Buat CRUD pengguna sistem (admin) | 6 | Selesai |
| | | | Implementasi nonaktifkan/aktifkan akun pengguna | 2 | Selesai |
| 18 | US-18 | Log aktivitas | Implementasi pencatatan log aktivitas (ActivityLog model) | 4 | Selesai |
| | | | Tampilkan halaman log aktivitas dengan filter | 3 | Selesai |
| 19 | US-19 | Kartu member digital | Generate QR code unik per member | 3 | Selesai |
| | | | Buat tampilan kartu member digital yang dapat diunduh | 5 | Selesai |
| 20 | US-20 | Dashboard member | Tampilkan info keanggotaan, status, dan riwayat transaksi member | 5 | Selesai |

Sumber: Hasil perencanaan sprint, 2025.

#### c. Implementasi Fungsionalitas Sprint 3

**1) Dashboard Statistik Admin/Kasir (US-16 — KF-23)**

Dashboard untuk Admin dan Kasir menampilkan empat kartu statistik *real-time*: (1) total pendapatan hari ini, (2) jumlah member aktif, (3) jumlah renewal hari ini, dan (4) jumlah pengunjung harian. Dilengkapi grafik tren pendapatan berupa *Line Chart* yang dapat menunjukkan pola pendapatan harian dalam periode yang dipilih.

*(Gambar IV.13 Tampilan Dashboard Statistik Admin/Kasir dengan Grafik Tren Pendapatan)*

**2) Laporan Pendapatan dan Ekspor Data (US-14, US-15 — KF-20, KF-21)**

Modul laporan menyediakan tampilan total pendapatan yang dapat difilter berdasarkan tiga granularitas: harian, bulanan, dan tahunan. Grafik tren ditampilkan secara dinamis. Fitur ekspor ke format Excel (.xlsx) menggunakan Laravel Excel memungkinkan admin mengunduh data untuk keperluan analisis lebih lanjut di luar sistem.

*(Gambar IV.14 Halaman Laporan Pendapatan dengan Filter Periode dan Grafik)*

**3) Dashboard Personal Member (US-20 — KF-23)**

Member mendapatkan tampilan dashboard yang berbeda dari Admin/Kasir. Dashboard member menampilkan: informasi paket keanggotaan aktif, status (Aktif/Expired) dengan indikator warna, tanggal kadaluarsa beserta hitung mundur hari, dan riwayat transaksi pembayaran pribadi.

*(Gambar IV.15 Tampilan Dashboard Personal Member)*

**4) Kartu Member Digital dengan QR Code (US-19 — KF-16)**

Setiap member memiliki kartu anggota digital yang dapat ditampilkan di layar atau diunduh. Kartu memuat: nama, kode member, foto, status keanggotaan, dan QR code unik yang di-*generate* berdasarkan kode member. QR code inilah yang digunakan untuk scan check-in di kasir.

*(Gambar IV.16 Tampilan Kartu Member Digital dengan QR Code Unik)*

**5) Manajemen Pengguna Sistem (US-17 — KF-24)**

Admin dapat mengelola akun pengguna: menambah akun baru (Admin/Kasir), mengedit data, serta menonaktifkan atau mengaktifkan kembali akun. Akun yang dinonaktifkan tidak dapat login meskipun menggunakan kredensial yang benar.

*(Gambar IV.17 Halaman Manajemen Pengguna Sistem)*

**6) Log Aktivitas Sistem (US-18 — KF-25)**

Seluruh aktivitas penting pengguna dicatat otomatis: login/logout, transaksi, perubahan data, dan operasi CRUD lainnya. Halaman log menampilkan tabel dengan kolom: nama pengguna, jenis aksi, deskripsi, waktu, dan alamat IP perangkat.

*(Gambar IV.18 Halaman Log Aktivitas Sistem dengan Detail Jejak Audit)*

#### d. Tinjauan Sprint 3 dan Hasil Pengujian Black-Box

**Tabel 4.7 Hasil Pengujian Black-Box Sprint 3**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Aktual | Status |
|----|---------|-----------|-------------|----------------------|--------------|--------|
| 23 | KF-23 | Dashboard statistik sebagai staff | Login sebagai kasir atau admin | 4 kartu statistik tampil (revenue, member, renewal, visitor) | Semua statistik tampil dengan data benar | Berhasil |
| 24 | KF-23 | Dashboard sebagai member | Login sebagai member | Info keanggotaan dan riwayat tampil di dashboard | Info keanggotaan member tampil lengkap | Berhasil |
| 25 | KF-20 | Laporan pendapatan filter bulanan | Filter: bulan Juni 2025 | Total pendapatan dan grafik Juni tampil | Grafik dan total sesuai periode filter | Berhasil |
| 26 | KF-20 | Ekspor laporan ke Excel | Klik tombol "Export Excel" | File .xlsx berhasil diunduh | File Excel berhasil diunduh | Berhasil |
| 27 | KF-24 | Tambah akun kasir baru | Nama, email, password, role: Kasir | Akun tersimpan dan dapat digunakan login | Akun baru berhasil dibuat | Berhasil |
| 28 | KF-24 | Nonaktifkan akun kasir | Klik "Nonaktifkan" pada akun kasir | Akun nonaktif, login gagal | Login dengan akun tersebut ditolak | Berhasil |
| 29 | KF-25 | Lihat log aktivitas | Akses halaman log aktivitas | Daftar log tampil dengan detail lengkap | Tabel log aktivitas berhasil tampil | Berhasil |
| 30 | KF-16 | Unduh kartu member digital | Klik "Download Kartu" pada profil member | File kartu dengan QR Code berhasil diunduh | Kartu digital berhasil diunduh | Berhasil |
| 31 | KF-04 | Member mengakses halaman kasir atau admin | Login sebagai member, akses /kasir atau /admin | Akses ditolak, redirect ke dashboard member | Redirect ke dashboard member | Berhasil |
| 32 | KF-08 | Member melihat riwayat transaksi | Login sebagai member, buka tab riwayat transaksi | Daftar transaksi milik member tampil | Riwayat transaksi tampil dengan benar | Berhasil |
| 33 | KF-16 | Tampilkan QR code kartu digital | Login sebagai member, buka halaman kartu anggota | QR code unik member ditampilkan | QR code tampil dan dapat dipindai | Berhasil |
| 34 | KF-08 | Update profil data diri member | Edit nama, nomor telepon, atau foto lalu simpan | Data profil tersimpan dan diperbarui | Perubahan data berhasil tersimpan | Berhasil |
| 35 | KF-08 | Lihat status keanggotaan di dashboard | Login member aktif, buka dashboard member | Status "Aktif" dan tanggal expire tampil | Status dan tanggal expire ditampilkan | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 4.7, seluruh **13 kasus uji** pada Sprint 3 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Sprint 3 dinyatakan **tercapai 100%**.

---

### 4.1.5 Sprint 4 — Fitur Kebugaran Member dan Keamanan (Minggu ke-7 s.d. ke-8)

#### a. Perencanaan Sprint 4

Sprint 4 merupakan sprint terakhir yang berfokus pada pengembangan fitur kebugaran member dan peningkatan keamanan sistem. Beban kerja yang lebih ringan (**19 Story Point**, US-21 s.d. US-25) disengaja agar tim dapat melakukan pengujian menyeluruh dan penyempurnaan sistem di akhir pengembangan.

#### b. Rencana Kerja Sprint 4

**Tabel 4.8 Rencana Kerja Sprint 4 — Fitur Kebugaran Member dan Keamanan**

| No | Kode | User Story | Task | Estimasi (Jam) | Status |
|----|------|-----------|------|----------------|--------|
| 21 | US-21 | Manajemen Exercise | Buat tabel exercises dan model | 2 | Selesai |
| | | | Buat CRUD data latihan (admin) | 5 | Selesai |
| 22 | US-22 | Jadwal latihan member | Buat tabel workout_schedules dan model | 2 | Selesai |
| | | | Buat fitur buat dan lihat jadwal latihan | 5 | Selesai |
| 23 | US-23 | Log latihan | Buat tabel workout_logs dan model | 2 | Selesai |
| | | | Implementasi pencatatan log latihan yang selesai | 4 | Selesai |
| 24 | US-24 | Profil kebugaran | Buat tabel member_fitness_profiles dan model | 2 | Selesai |
| | | | Buat form input/update profil kebugaran | 4 | Selesai |
| 25 | US-25 | Two-Factor Auth (2FA) | Implementasi 2FA menggunakan Laravel Fortify | 5 | Selesai |
| | | | Buat UI setup dan verifikasi kode OTP 2FA | 4 | Selesai |

Sumber: Hasil perencanaan sprint, 2025.

#### c. Implementasi Fungsionalitas Sprint 4

**1) Manajemen Data Latihan / Exercise (US-21 — KF-19)**

Admin dapat mengelola basis data latihan yang tersedia. Data yang dikelola mencakup: nama latihan, kategori otot (Dada, Punggung, Kaki, Bahu, Lengan, Kardio), dan deskripsi cara melakukan latihan. Basis data ini menjadi referensi fitur jadwal latihan member.

*(Gambar IV.19 Halaman Manajemen Basis Data Latihan (Exercise))*

**2) Jadwal Latihan Member (US-22, US-23 — KF-18)**

Member dapat membuat jadwal latihan mandiri dengan memilih exercise dari basis data, menentukan tanggal dan waktu. Setelah sesi selesai, member menandai jadwal sebagai "Selesai" yang mencatat log latihan dengan *timestamp* penyelesaian. Halaman riwayat menampilkan seluruh log latihan yang telah selesai.

*(Gambar IV.20 Halaman Jadwal Latihan Member)*

*(Gambar IV.21 Halaman Log Riwayat Latihan Member)*

**3) Profil Kebugaran Member (US-24 — KF-17)**

Member dapat mengisi dan memperbarui data fisik serta target kebugaran: berat badan (kg), tinggi badan (cm), dan target kebugaran (Fat Loss, Muscle Gain, Body Recomposition, Maintenance). Data tersimpan di tabel `member_fitness_profiles`.

*(Gambar IV.22 Form Pengisian dan Pembaruan Profil Kebugaran Member)*

**4) Two-Factor Authentication — 2FA (US-25 — KF-03)**

2FA diimplementasikan menggunakan Laravel Fortify dengan mekanisme TOTP (*Time-based One-Time Password*). Pengguna memindai QR code menggunakan aplikasi authenticator (Google Authenticator / Microsoft Authenticator), lalu memasukkan kode OTP 6 digit untuk memverifikasi aktivasi. Setelah aktif, proses login memerlukan kode OTP tambahan.

*(Gambar IV.23 Tampilan Halaman Setup dan Aktivasi Two-Factor Authentication)*

#### d. Tinjauan Sprint 4 dan Hasil Pengujian Black-Box

**Tabel 4.9 Hasil Pengujian Black-Box Sprint 4**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Aktual | Status |
|----|---------|-----------|-------------|----------------------|--------------|--------|
| 36 | KF-19 | Tambah data latihan (Exercise) | Nama, kategori, dan deskripsi latihan | Data latihan tersimpan di basis data | Exercise berhasil tersimpan | Berhasil |
| 37 | KF-18 | Buat jadwal latihan member | Pilih exercise, tanggal, dan waktu | Jadwal tersimpan dan tampil di halaman latihan | Jadwal muncul di halaman latihan | Berhasil |
| 38 | KF-18 | Catat log latihan yang sudah selesai | Pilih jadwal latihan, tandai selesai | Log latihan tersimpan dengan timestamp | Log tersimpan dengan timestamp | Berhasil |
| 39 | KF-17 | Isi profil kebugaran member | Berat: 70 kg, Tinggi: 175 cm, Target: Fat Loss | Data profil kebugaran tersimpan dan tampil | Data profil kebugaran berhasil tersimpan | Berhasil |
| 40 | KF-03 | Setup 2FA dengan kode OTP yang benar | Kode OTP valid dari aplikasi authenticator | Akun berhasil diverifikasi, 2FA aktif | 2FA aktif dan login memerlukan OTP | Berhasil |
| 41 | KF-03 | Login dengan kode OTP salah saat 2FA aktif | Kode OTP: 000000 (tidak valid) | Login ditolak, pesan error muncul | Pesan "Kode tidak valid" tampil | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 4.9, seluruh **6 kasus uji** pada Sprint 4 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Sprint 4 dinyatakan **tercapai 100%**.

---

## 4.2 Pembahasan

### 4.2.1 Rekapitulasi Hasil Pengujian Black-Box Keseluruhan

Setelah pengujian black-box dilakukan pada setiap akhir sprint, rekapitulasi hasil pengujian keseluruhan disajikan pada Tabel 4.10. Tabel ini merangkum jumlah kasus uji, hasil, dan persentase keberhasilan dari seluruh sprint pengembangan.

**Tabel 4.10 Rekapitulasi Hasil Pengujian Black-Box Seluruh Sprint**

| Sprint | Tujuan Sprint | Jumlah Kasus Uji | Berhasil | Tidak Berhasil | Persentase Keberhasilan |
|--------|--------------|-----------------|----------|----------------|------------------------|
| Sprint 1 | Fondasi Sistem dan Manajemen Member | 11 | 11 | 0 | 100% |
| Sprint 2 | Modul Kasir dan Transaksi | 11 | 11 | 0 | 100% |
| Sprint 3 | Laporan, Dashboard, dan Fitur Member | 13 | 13 | 0 | 100% |
| Sprint 4 | Fitur Kebugaran Member dan Keamanan | 6 | 6 | 0 | 100% |
| **Total** | **Seluruh Fitur SI-BG** | **41** | **41** | **0** | **100%** |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 4.10, dari total **41 kasus uji** yang dilaksanakan selama empat sprint, seluruhnya menghasilkan output yang sesuai dengan hasil yang diharapkan dengan tingkat keberhasilan **100%**. Tidak ditemukan kegagalan atau anomali pada seluruh skenario pengujian. Hasil ini menunjukkan bahwa Sistem Informasi Manajemen Fitness (SI-BG) telah memenuhi seluruh kebutuhan fungsional yang telah ditetapkan dalam Product Backlog.

---

### 4.2.2 Analisis Kecepatan Pengembangan (Velocity)

*Velocity* atau kecepatan pengembangan adalah metrik yang mengukur jumlah Story Point yang berhasil diselesaikan tim dalam satu sprint. Metrik ini digunakan sebagai dasar estimasi kapasitas tim pada perencanaan sprint berikutnya (Cohn, 2010). Rekapitulasi *velocity* pengembangan SI-BG disajikan pada Tabel 4.11.

**Tabel 4.11 Kecepatan Pengembangan (Velocity) Per Sprint**

| Sprint | Story Points Direncanakan | Story Points Diselesaikan | Velocity |
|--------|--------------------------|---------------------------|----------|
| Sprint 1 | 23 | 23 | 23 SP |
| Sprint 2 | 42 | 42 | 42 SP |
| Sprint 3 | 34 | 34 | 34 SP |
| Sprint 4 | 19 | 19 | 19 SP |
| **Total** | **118** | **118** | **Rata-rata: 29,75 SP/Sprint** |

Sumber: Hasil pengembangan sistem, 2025.

Berdasarkan Tabel 4.11, tim berhasil menyelesaikan **100% Story Point** yang direncanakan di setiap sprint tanpa ada backlog yang tersisa. Total Story Point yang diselesaikan adalah **118 SP** dengan *velocity* rata-rata sebesar **29,75 SP per sprint**. Fluktuasi *velocity* antar sprint bukan merupakan indikasi ketidakstabilan, melainkan hasil dari perencanaan yang disengaja (*deliberate planning*):

- **Sprint 1 (23 SP):** *Velocity* lebih rendah karena sebagian waktu digunakan untuk penyiapan fondasi teknis (konfigurasi proyek, migrasi basis data, instalasi package) yang tidak sepenuhnya tercermin dalam Story Point namun wajib dilakukan.
- **Sprint 2 (42 SP):** *Velocity* tertinggi karena modul kasir merupakan inti proses bisnis yang harus diselesaikan secara menyeluruh. Fondasi teknis dari Sprint 1 memungkinkan pengembangan berjalan lebih cepat.
- **Sprint 3 (34 SP):** *Velocity* tetap tinggi. Modul laporan dan dashboard memanfaatkan tabel-tabel yang sudah ada sehingga tidak memerlukan banyak pembuatan struktur baru.
- **Sprint 4 (19 SP):** *Velocity* paling rendah karena disengaja untuk memberi ruang pengujian menyeluruh, perbaikan bug minor, dan *UI polishing* sebelum sistem dinyatakan siap diimplementasikan.

Keberhasilan menyelesaikan seluruh rencana tanpa keterlambatan menunjukkan bahwa estimasi Story Point cukup akurat dan perencanaan kapasitas sprint berjalan dengan baik. Hal ini sesuai dengan prinsip Agile yang menekankan penyerahan *working software* secara berkala pada setiap akhir sprint (Beck et al., 2001).

---

### 4.2.3 Rekapitulasi Capaian Implementasi dan Pemenuhan Kebutuhan Fungsional

Berdasarkan seluruh implementasi yang telah dipaparkan, Tabel 4.12 menyajikan rekapitulasi pemenuhan kebutuhan fungsional (KF) per sprint.

**Tabel 4.12 Rekapitulasi Capaian Implementasi Per Sprint**

| Sprint | Periode | Fokus | User Story | Kebutuhan Fungsional yang Dipenuhi | SP |
|--------|---------|-------|-----------|------------------------------------|----|
| Sprint 1 | Minggu 1–2 | Fondasi Sistem dan Manajemen Member | US-01 s.d. US-06 | KF-01, KF-02, KF-04, KF-05, KF-07, KF-11 | 23 |
| Sprint 2 | Minggu 3–4 | Modul Kasir dan Transaksi | US-07 s.d. US-13 | KF-06, KF-09, KF-10, KF-12, KF-13, KF-14, KF-15 | 42 |
| Sprint 3 | Minggu 5–6 | Laporan, Dashboard, dan Fitur Member | US-14 s.d. US-20 | KF-08, KF-16, KF-20, KF-21, KF-23, KF-24, KF-25 | 34 |
| Sprint 4 | Minggu 7–8 | Fitur Kebugaran Member dan Keamanan | US-21 s.d. US-25 | KF-03, KF-17, KF-18, KF-19 | 19 |
| **Total** | **8 Minggu** | **Seluruh Modul SI-BG** | **25 User Story** | **25 KF (KF-01 s.d. KF-25)** | **118** |

Sumber: Hasil implementasi sistem, 2025.

Berdasarkan Tabel 4.12, seluruh **25 User Story** dan **25 Kebutuhan Fungsional** (KF-01 s.d. KF-25) dari Tabel 3.1 berhasil dipenuhi tanpa ada yang terlewat. Hal ini membuktikan bahwa metodologi Agile Development dengan empat sprint berdurasi dua minggu terbukti efektif dalam menghasilkan sistem yang memenuhi seluruh kebutuhan yang telah ditetapkan dalam waktu **delapan minggu** pengembangan.

---

### 4.2.4 Evaluasi Pemenuhan Kebutuhan Non-Fungsional

Selain kebutuhan fungsional, implementasi SI-BG juga memperhatikan pemenuhan kebutuhan non-fungsional dari Tabel 3.2. Hasil evaluasi disajikan pada Tabel 4.13.

**Tabel 4.13 Evaluasi Pemenuhan Kebutuhan Non-Fungsional**

| Kode KNF | Kategori | Kebutuhan | Implementasi | Status |
|----------|----------|-----------|-------------|--------|
| KNF-01 | Keamanan | Enkripsi kata sandi bcrypt | Laravel menggunakan bcrypt via `Hash::make()` secara bawaan | Terpenuhi |
| KNF-02 | Keamanan | Kontrol sesi pengguna | Middleware `auth` diterapkan pada seluruh rute yang dilindungi | Terpenuhi |
| KNF-03 | Performa | Halaman dimuat ≤ 3 detik | Pengujian pemuatan dashboard menunjukkan waktu rata-rata < 2 detik pada koneksi stabil | Terpenuhi |
| KNF-04 | Performa | Respons scan QR ≤ 2 detik | Library kamera React memberikan respons identifikasi < 1,5 detik setelah kode terbaca | Terpenuhi |
| KNF-05 | Usability | Responsif pada desktop (≥1024px) dan tablet (≥768px) | Antarmuka dibangun dengan React menggunakan layout responsif berbasis flexbox dan grid | Terpenuhi |
| KNF-06 | Usability | Pesan kesalahan informatif | Validasi server-side menampilkan pesan kesalahan per field dengan keterangan jelas | Terpenuhi |
| KNF-07 | Ketersediaan | Beroperasi selama jam operasional | Sistem di-deploy pada server dengan konfigurasi yang menjamin uptime selama jam operasional | Terpenuhi |
| KNF-08 | Kompatibilitas | Kompatibel dengan browser modern | Sistem berfungsi normal pada Chrome, Firefox, dan Edge versi terbaru | Terpenuhi |
| KNF-09 | Skalabilitas | Menangani hingga 10.000 record member | Implementasi paginasi dan query teroptimasi memungkinkan sistem menangani volume data besar | Terpenuhi |
| KNF-10 | Pemeliharaan | Struktur MVC dengan Laravel | Seluruh kode diorganisasi menggunakan pola MVC dengan Inertia.js (Laravel + React) | Terpenuhi |

Sumber: Hasil evaluasi implementasi sistem, 2025.

Berdasarkan Tabel 4.13, seluruh **10 kebutuhan non-fungsional** berhasil dipenuhi oleh implementasi SI-BG. Secara keseluruhan, Sistem Informasi Manajemen Fitness (SI-BG) yang dikembangkan menggunakan metodologi Agile Development dengan empat sprint terbukti **memenuhi seluruh kebutuhan fungsional dan non-fungsional** yang telah ditetapkan dan **layak diimplementasikan** di lingkungan fitness center yang sesungguhnya.

---

> **Catatan Gambar:**
> Seluruh gambar (Gambar IV.1 s.d. Gambar IV.23) merupakan tangkapan layar (*screenshot*) hasil implementasi langsung Sistem Informasi Manajemen Fitness (SI-BG). Gambar dilampirkan pada halaman yang sesuai dengan uraian teks.

*Dokumen ini merupakan BAB IV — Hasil dan Pembahasan. Merujuk pada Pressman (2010), Beck et al. (2001), dan Cohn (2010).*
