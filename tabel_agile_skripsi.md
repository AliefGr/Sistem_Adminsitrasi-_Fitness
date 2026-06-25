## 3.3 Metodologi Pengembangan Sistem

### 3.3.1 Penerapan Metodologi Agile Development

Pengembangan Sistem Informasi Manajemen Fitness (SI-BG) menggunakan metodologi Agile Development. Menurut Pressman (2010), Agile Development adalah pendekatan pengembangan perangkat lunak yang bersifat inkremental dan iteratif, yang menekankan fleksibilitas dalam merespons perubahan kebutuhan, kolaborasi antara pengembang dan pengguna, serta penyerahan perangkat lunak yang berfungsi secara berkala dalam waktu singkat. Pendekatan ini didasarkan pada nilai-nilai dan prinsip-prinsip yang tertuang dalam Manifesto Agile (Beck et al., 2001), yang mengutamakan: (1) individu dan interaksi di atas proses dan alat; (2) perangkat lunak yang berfungsi di atas dokumentasi yang komprehensif; (3) kolaborasi dengan pelanggan di atas negosiasi kontrak; dan (4) respons terhadap perubahan di atas mengikuti rencana.

Pemilihan metodologi Agile Development dalam penelitian ini didasarkan pada beberapa pertimbangan. Pertama, kebutuhan Sistem Informasi Manajemen Fitness bersifat dinamis dan dapat mengalami perubahan selama proses pengembangan berlangsung. Kedua, Agile Development memungkinkan pengiriman fungsionalitas secara bertahap sehingga pengujian dapat dilakukan lebih awal pada setiap akhir iterasi. Ketiga, siklus iterasi yang pendek memudahkan pengelolaan risiko dan adaptasi terhadap perubahan kebutuhan pengguna.

Proses pengembangan sistem dengan metodologi Agile Development terdiri dari beberapa komponen utama, yaitu:

1. **Product Backlog** — Daftar terurut dari seluruh kebutuhan sistem yang dinyatakan dalam bentuk *User Story*, yang menjadi acuan pengerjaan di setiap iterasi.
2. **Perencanaan Iterasi** — Sesi perencanaan di awal setiap iterasi untuk menetapkan tujuan iterasi dan memilih item dari Product Backlog yang akan dikerjakan.
3. **Iterasi** — Siklus pengembangan berdurasi tetap (dua minggu) di mana tim pengembang mengerjakan item yang telah direncanakan hingga menghasilkan fungsionalitas yang dapat diuji.
4. **Tinjauan Iterasi** — Kegiatan di akhir setiap iterasi untuk meninjau hasil pengerjaan dan melakukan pengujian terhadap fungsionalitas yang telah dibangun.
5. **Evaluasi dan Perbaikan** — Refleksi tim pengembang setelah setiap iterasi untuk mengidentifikasi hal-hal yang perlu diperbaiki pada iterasi berikutnya.

Pengembangan SI-BG dilaksanakan dalam **4 (empat) iterasi** dengan total durasi **8 (delapan) minggu**, sebagaimana diuraikan pada bagian-bagian berikut.

---

### 3.3.2 Product Backlog

Product Backlog adalah daftar terurut dari seluruh kebutuhan yang diketahui dalam suatu produk perangkat lunak. Setiap item dalam Product Backlog memiliki deskripsi, urutan prioritas, dan estimasi kompleksitas pengerjaan (Pressman, 2010). Dalam penelitian ini, kebutuhan sistem dinyatakan dalam bentuk *User Story* menggunakan format "Sebagai [peran], saya ingin [fitur] agar [tujuan/manfaat]."

Estimasi kompleksitas setiap User Story dilakukan menggunakan *Story Point* dengan skala Fibonacci (1, 2, 3, 5, 8, 13), di mana angka yang lebih besar mencerminkan tingkat kesulitan dan usaha yang lebih tinggi. Prioritas item ditentukan berdasarkan nilai bisnis dan urgensi kebutuhan pengguna, dengan tiga tingkatan: **High** (wajib ada di rilis pertama), **Medium** (penting namun dapat ditunda ke iterasi berikutnya), dan **Low** (fitur tambahan yang bersifat opsional).

Seluruh item Product Backlog yang menjadi acuan pengembangan SI-BG disajikan pada Tabel 3.9 berikut.

**Tabel 3.9 Product Backlog Sistem Informasi Manajemen Fitness (SI-BG)**

| No | Kode | Kode KF | User Story | Prioritas | Story Point | Iterasi |
|----|------|---------|-----------|-----------|-------------|---------|
| 1 | US-01 | KF-01 | Sebagai pengguna, saya ingin dapat login menggunakan email dan password agar dapat mengakses sistem sesuai peran saya. | High | 3 | Iterasi 1 |
| 2 | US-02 | KF-02 | Sebagai pengguna, saya ingin dapat logout dari sistem agar sesi saya berakhir dengan aman. | High | 1 | Iterasi 1 |
| 3 | US-03 | KF-04 | Sebagai admin, saya ingin sistem memiliki manajemen hak akses berbasis peran (Admin, Kasir, Member) agar setiap pengguna hanya dapat mengakses fitur yang diizinkan. | High | 5 | Iterasi 1 |
| 4 | US-04 | KF-11 | Sebagai admin, saya ingin dapat menambah, mengedit, dan menghapus paket keanggotaan agar harga dan durasi paket selalu mutakhir. | High | 3 | Iterasi 1 |
| 5 | US-05 | KF-05 | Sebagai kasir, saya ingin dapat mendaftarkan member baru dengan data lengkap agar proses pendaftaran tercatat di sistem. | High | 8 | Iterasi 1 |
| 6 | US-06 | KF-07 | Sebagai kasir, saya ingin dapat mencari member berdasarkan nama, kode member, atau nomor telepon agar dapat menemukan data member dengan cepat. | High | 3 | Iterasi 1 |
| 7 | US-07 | KF-12 | Sebagai kasir, saya ingin dapat memproses transaksi pembayaran (tunai, transfer, QRIS) agar pendapatan fitness center tercatat dengan benar. | High | 8 | Iterasi 2 |
| 8 | US-08 | KF-13 | Sebagai kasir, saya ingin sistem dapat menghasilkan invoice/struk PDF setelah transaksi agar member mendapatkan bukti pembayaran. | High | 5 | Iterasi 2 |
| 9 | US-09 | KF-09 | Sebagai kasir, saya ingin dapat memproses perpanjangan keanggotaan member yang sudah expired agar member dapat kembali aktif. | High | 8 | Iterasi 2 |
| 10 | US-10 | KF-10 | Sebagai kasir, saya ingin dapat melakukan check-in member menggunakan scan QR code agar kehadiran member tercatat otomatis. | High | 8 | Iterasi 2 |
| 11 | US-11 | KF-14 | Sebagai kasir, saya ingin dapat mencatat pengunjung harian non-member agar pendapatan kunjungan harian terdokumentasi. | Medium | 3 | Iterasi 2 |
| 12 | US-12 | KF-15 | Sebagai kasir, saya ingin dapat melihat dan mengonfirmasi member dengan status pending agar proses verifikasi pendaftaran berjalan tertib. | Medium | 5 | Iterasi 2 |
| 13 | US-13 | KF-06 | Sebagai kasir, saya ingin dapat melakukan scan barcode/QR code menggunakan kamera untuk mengidentifikasi member dengan cepat. | High | 5 | Iterasi 2 |
| 14 | US-14 | KF-20 | Sebagai admin, saya ingin dapat melihat laporan pendapatan dengan filter periode dan grafik tren agar keuangan dapat dimonitor. | High | 8 | Iterasi 3 |
| 15 | US-15 | KF-20, KF-21 | Sebagai admin, saya ingin dapat mengekspor laporan data member ke format Excel agar data dapat dianalisis lebih lanjut. | Medium | 3 | Iterasi 3 |
| 16 | US-16 | KF-23 | Sebagai admin/staff, saya ingin dapat melihat dashboard statistik (pendapatan, total member, renewal, pengunjung) agar dapat memantau kondisi fitness center secara real-time. | High | 5 | Iterasi 3 |
| 17 | US-17 | KF-24 | Sebagai admin, saya ingin dapat mengelola akun pengguna sistem (tambah, edit, nonaktifkan) agar hak akses staff selalu terkendali. | High | 5 | Iterasi 3 |
| 18 | US-18 | KF-25 | Sebagai admin, saya ingin dapat melihat log aktivitas seluruh pengguna agar jejak audit sistem terdokumentasi. | Medium | 3 | Iterasi 3 |
| 19 | US-19 | KF-16 | Sebagai member, saya ingin dapat melihat kartu anggota digital dengan QR code unik agar saya dapat melakukan check-in tanpa kartu fisik. | Medium | 5 | Iterasi 3 |
| 20 | US-20 | KF-23 | Sebagai member, saya ingin dapat melihat dashboard berisi info keanggotaan, status, dan riwayat transaksi saya. | Medium | 5 | Iterasi 3 |
| 21 | US-21 | KF-19 | Sebagai admin, saya ingin dapat mengelola database latihan (Exercise) agar jadwal latihan member dapat dibuat. | Medium | 3 | Iterasi 4 |
| 22 | US-22 | KF-18 | Sebagai member, saya ingin dapat membuat dan melihat jadwal latihan saya agar sesi gym lebih terencana. | Low | 5 | Iterasi 4 |
| 23 | US-23 | KF-18 | Sebagai member, saya ingin dapat mencatat log latihan yang sudah selesai agar saya dapat memantau progres latihan saya. | Low | 3 | Iterasi 4 |
| 24 | US-24 | KF-17 | Sebagai member, saya ingin dapat mengisi dan memperbarui profil kebugaran (berat badan, tinggi badan, target) agar data kesehatan saya tersimpan. | Low | 3 | Iterasi 4 |
| 25 | US-25 | KF-03 | Sebagai pengguna, saya ingin mengaktifkan Two-Factor Authentication (2FA) agar akun saya lebih aman. | Low | 5 | Iterasi 4 |

Sumber: Hasil analisis kebutuhan, 2025.

Berdasarkan Tabel 3.9, Product Backlog SI-BG terdiri dari **25 User Story** dengan total estimasi **118 Story Point** yang didistribusikan ke dalam 4 iterasi. Setiap User Story dilengkapi dengan referensi silang ke Kode Kebutuhan Fungsional (Kode KF) sebagaimana ditetapkan pada Tabel 3.1, sehingga dapat dipastikan bahwa seluruh kebutuhan fungsional yang telah diidentifikasi tercakup dalam pengerjaan iterasi. Sebanyak 13 User Story berkategori prioritas High, 8 User Story berkategori Medium, dan 4 User Story berkategori Low. Distribusi ini mencerminkan bahwa fitur-fitur inti sistem (autentikasi, transaksi, check-in) mendapatkan prioritas tertinggi untuk diselesaikan lebih awal.

---

### 3.3.3 Perencanaan Iterasi dan Rencana Kerja Iterasi

Perencanaan iterasi adalah kegiatan yang dilakukan di awal setiap iterasi oleh tim pengembang. Pada sesi ini, tim menetapkan tujuan iterasi, memilih item dari Product Backlog yang akan dikerjakan, dan memecah setiap item menjadi tugas-tugas teknis yang lebih kecil beserta estimasi pengerjaannya dalam satuan jam (Pressman, 2010). Hasil dari perencanaan iterasi adalah rencana kerja iterasi yang menjadi panduan pengerjaan selama dua minggu.

Dalam penelitian ini, perencanaan iterasi dilaksanakan di awal setiap iterasi dengan durasi masing-masing iterasi adalah dua minggu. Berikut diuraikan perencanaan dan rencana kerja untuk setiap iterasi.

---

#### a. Iterasi 1 — Fondasi Sistem dan Manajemen Member

Iterasi 1 merupakan iterasi pertama yang berfokus pada pembangunan fondasi sistem. Tujuan yang ditetapkan pada perencanaan iterasi adalah membangun komponen inti sistem yang meliputi mekanisme autentikasi pengguna, pengelolaan hak akses berbasis peran (Role-Based Access Control/RBAC), manajemen paket keanggotaan, serta fitur pendaftaran dan pencarian member. Keberhasilan Iterasi 1 menjadi prasyarat bagi pengerjaan iterasi-iterasi berikutnya karena komponen-komponen ini bersifat fundamental.

Iterasi 1 dilaksanakan selama dua minggu (Minggu ke-1 hingga Minggu ke-2) dengan total estimasi **23 Story Point**. Rincian tugas yang dikerjakan selama Iterasi 1 disajikan pada Tabel 3.10 berikut.

**Tabel 3.10 Rencana Kerja Iterasi 1 — Fondasi Sistem dan Manajemen Member**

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

Sumber: Hasil perencanaan iterasi, 2025.

Seluruh tugas pada Iterasi 1 berhasil diselesaikan dalam durasi yang direncanakan. Komponen autentikasi diimplementasikan menggunakan Laravel Session dengan dukungan package Spatie Laravel Permission untuk manajemen hak akses berbasis peran. Sistem pendaftaran member menggunakan form multi-step yang dilengkapi dengan validasi server-side dan fitur unggah foto. Kode member digenerate secara otomatis oleh sistem untuk memastikan keunikan setiap identitas member.

---

#### b. Iterasi 2 — Modul Kasir dan Transaksi

Iterasi 2 difokuskan pada pembangunan seluruh fungsionalitas operasional kasir yang merupakan inti dari proses bisnis fitness center sehari-hari. Tujuan yang ditetapkan pada perencanaan iterasi adalah membangun modul kasir secara lengkap yang mencakup fitur scan QR code, check-in member, pemrosesan pembayaran berbagai metode, perpanjangan keanggotaan (renewal), pembuatan invoice PDF, pencatatan pengunjung harian, dan pengelolaan member berstatus pending.

Iterasi 2 dilaksanakan selama dua minggu (Minggu ke-3 hingga Minggu ke-4) dan merupakan iterasi dengan beban kerja terbesar, yaitu **42 Story Point**. Tingginya story point pada iterasi ini mencerminkan kompleksitas modul kasir yang melibatkan banyak alur logika bisnis seperti kalkulasi kembalian, pembaruan status keanggotaan, dan integrasi kamera untuk pemindaian QR code. Rincian rencana kerja Iterasi 2 disajikan pada Tabel 3.11.

**Tabel 3.11 Rencana Kerja Iterasi 2 — Modul Kasir dan Transaksi**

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

Sumber: Hasil perencanaan iterasi, 2025.

Fitur scan QR code diimplementasikan menggunakan library kamera berbasis React yang memanfaatkan webcam perangkat untuk membaca dan mendekode QR code secara real-time. Hasil pemindaian secara otomatis dihubungkan ke sistem pencarian member sehingga proses identifikasi berlangsung cepat dan efisien. Pemrosesan pembayaran mendukung tiga metode, yaitu tunai, transfer bank, dan QRIS, dengan validasi otomatis untuk memastikan jumlah pembayaran tidak kurang dari total tagihan.

---

#### c. Iterasi 3 — Laporan, Dashboard, dan Fitur Member

Iterasi 3 mencakup pengembangan modul laporan, dashboard statistik, fitur administrasi pengguna sistem, serta fitur-fitur yang diperuntukkan khusus bagi peran member. Tujuan yang ditetapkan pada perencanaan iterasi adalah membangun modul laporan dengan kemampuan ekspor data, dashboard statistik yang informatif untuk setiap peran pengguna, manajemen akun pengguna oleh admin, serta fitur kartu member digital dan dashboard personal member.

Iterasi 3 dilaksanakan selama dua minggu (Minggu ke-5 hingga Minggu ke-6) dengan total **34 Story Point**. Rincian rencana kerja Iterasi 3 disajikan pada Tabel 3.12.

**Tabel 3.12 Rencana Kerja Iterasi 3 — Laporan, Dashboard, dan Fitur Member**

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

Sumber: Hasil perencanaan iterasi, 2025.

Pada Iterasi 3, dashboard dikembangkan dengan dua tampilan yang berbeda sesuai peran pengguna. Dashboard untuk admin dan kasir menampilkan empat kartu statistik utama, yaitu total pendapatan hari ini, jumlah member aktif, jumlah renewal hari ini, dan jumlah pengunjung harian, dilengkapi dengan grafik tren pendapatan. Sementara itu, dashboard untuk member menampilkan informasi keanggotaan personal, status aktif/expired, tanggal kadaluarsa, dan riwayat transaksi. Kartu member digital dilengkapi dengan QR code unik yang dapat digunakan untuk proses check-in di kasir.

---

#### d. Iterasi 4 — Fitur Kebugaran Member dan Keamanan

Iterasi 4 merupakan iterasi terakhir yang berfokus pada pengembangan fitur-fitur kebugaran untuk member dan peningkatan keamanan sistem. Tujuan yang ditetapkan pada perencanaan iterasi adalah menyelesaikan modul kebugaran yang mencakup pengelolaan database latihan, pembuatan jadwal latihan, pencatatan log latihan, serta pengisian profil kebugaran member, dan mengimplementasikan Two-Factor Authentication (2FA) untuk meningkatkan keamanan akun pengguna.

Iterasi 4 dilaksanakan selama dua minggu (Minggu ke-7 hingga Minggu ke-8) dengan total **19 Story Point**. Lebih rendahnya story point pada iterasi ini dibandingkan iterasi-iterasi sebelumnya merupakan hal yang disengaja agar tim pengembang dapat melakukan pengujian menyeluruh dan penyempurnaan sistem di akhir pengembangan. Rincian rencana kerja Iterasi 4 disajikan pada Tabel 3.13.

**Tabel 3.13 Rencana Kerja Iterasi 4 — Fitur Kebugaran Member dan Keamanan**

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

Sumber: Hasil perencanaan iterasi, 2025.

Implementasi Two-Factor Authentication (2FA) menggunakan package Laravel Fortify dengan mekanisme TOTP (Time-based One-Time Password) yang kompatibel dengan aplikasi authenticator seperti Google Authenticator. Fitur kebugaran member dirancang sebagai fitur pelengkap yang memungkinkan member untuk merencanakan dan mendokumentasikan aktivitas latihan mereka secara mandiri di dalam sistem.

---

### 3.3.4 Tinjauan Iterasi dan Hasil Pengujian Black-Box

Tinjauan iterasi adalah kegiatan yang diselenggarakan di akhir setiap iterasi untuk menginspeksi fungsionalitas yang telah dihasilkan dan memastikan bahwa seluruh item yang direncanakan telah diselesaikan dengan benar (Pressman, 2010). Dalam penelitian ini, tinjauan iterasi dilaksanakan bersamaan dengan pengujian black-box terhadap seluruh fitur yang dikerjakan pada iterasi tersebut. Pengujian black-box digunakan karena pengujian ini berfokus pada perilaku eksternal sistem berdasarkan spesifikasi kebutuhan tanpa memperhatikan struktur internal kode program (Pressman, 2010).

Setiap kasus uji pada tinjauan iterasi dirancang berdasarkan User Story yang dikerjakan pada iterasi bersangkutan dan memuat referensi silang ke **Kode Kebutuhan Fungsional (Kode KF)** yang telah ditetapkan pada Tabel 3.1. Hal ini memastikan bahwa setiap fitur yang diuji dapat dilacak kembali ke kebutuhan fungsional yang mendasarinya. Hasil pengujian black-box yang lebih komprehensif per modul fungsional selanjutnya disajikan pada Subbab 3.4.

Berikut diuraikan hasil tinjauan iterasi dan pengujian black-box untuk setiap iterasi.

---

#### a. Hasil Pengujian Iterasi 1

Tinjauan Iterasi 1 memverifikasi bahwa seluruh komponen fondasi sistem telah berhasil diimplementasikan dengan benar. Pengujian difokuskan pada alur autentikasi, mekanisme pembatasan hak akses, operasi CRUD paket keanggotaan, serta proses pendaftaran dan pencarian member. Hasil pengujian Iterasi 1 disajikan pada Tabel 3.14.

**Tabel 3.14 Hasil Pengujian Black-Box Iterasi 1**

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

Berdasarkan Tabel 3.14, seluruh 11 kasus uji pada Iterasi 1 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Iterasi 1 dinyatakan **tercapai 100%**.

---

#### b. Hasil Pengujian Iterasi 2

Tinjauan Iterasi 2 memverifikasi bahwa seluruh fungsionalitas modul kasir telah berjalan dengan benar. Pengujian mencakup alur scan QR code, check-in member, pemrosesan transaksi berbagai metode bayar, perpanjangan keanggotaan, pembuatan invoice PDF, pencatatan pengunjung harian, serta pengelolaan member pending. Hasil pengujian Iterasi 2 disajikan pada Tabel 3.15.

**Tabel 3.15 Hasil Pengujian Black-Box Iterasi 2**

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

Berdasarkan Tabel 3.15, seluruh 11 kasus uji pada Iterasi 2 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Iterasi 2 dinyatakan **tercapai 100%**.

---

#### c. Hasil Pengujian Iterasi 3

Tinjauan Iterasi 3 memverifikasi bahwa modul laporan, dashboard statistik, fitur administrasi pengguna, serta fitur-fitur member (kartu digital dan dashboard personal) telah berfungsi sesuai kebutuhan. Selain fitur administrasi, pengujian Iterasi 3 juga secara khusus memverifikasi akses dan fungsionalitas dari perspektif pengguna berperan Member. Hasil pengujian Iterasi 3 disajikan pada Tabel 3.16.

**Tabel 3.16 Hasil Pengujian Black-Box Iterasi 3**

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

Berdasarkan Tabel 3.16, seluruh 13 kasus uji pada Iterasi 3 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Iterasi 3 dinyatakan **tercapai 100%**.

---

#### d. Hasil Pengujian Iterasi 4

Tinjauan Iterasi 4 sekaligus merupakan tinjauan iterasi terakhir yang memverifikasi bahwa fitur kebugaran member dan keamanan Two-Factor Authentication telah diimplementasikan dengan benar. Hasil pengujian Iterasi 4 disajikan pada Tabel 3.17.

**Tabel 3.17 Hasil Pengujian Black-Box Iterasi 4**

| No | Kode KF | Kasus Uji | Data Masukan | Hasil yang Diharapkan | Hasil Aktual | Status |
|----|---------|-----------|-------------|----------------------|--------------|--------|
| 36 | KF-19 | Tambah data latihan (Exercise) | Nama, kategori, dan deskripsi latihan | Data latihan tersimpan di basis data | Exercise berhasil tersimpan | Berhasil |
| 37 | KF-18 | Buat jadwal latihan member | Pilih exercise, tanggal, dan waktu | Jadwal tersimpan dan tampil di halaman latihan | Jadwal muncul di halaman latihan | Berhasil |
| 38 | KF-18 | Catat log latihan yang sudah selesai | Pilih jadwal latihan, tandai selesai | Log latihan tersimpan dengan timestamp | Log tersimpan dengan timestamp | Berhasil |
| 39 | KF-17 | Isi profil kebugaran member | Berat: 70 kg, Tinggi: 175 cm, Target: Fat Loss | Data profil kebugaran tersimpan dan tampil | Data profil kebugaran berhasil tersimpan | Berhasil |
| 40 | KF-03 | Setup 2FA dengan kode OTP yang benar | Kode OTP valid dari aplikasi authenticator | Akun berhasil diverifikasi, 2FA aktif | 2FA aktif dan login memerlukan OTP | Berhasil |
| 41 | KF-03 | Login dengan kode OTP salah saat 2FA aktif | Kode OTP: 000000 (tidak valid) | Login ditolak, pesan error muncul | Pesan "Kode tidak valid" tampil | Berhasil |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 3.17, seluruh 6 kasus uji pada Iterasi 4 menghasilkan output yang sesuai dengan hasil yang diharapkan. Tujuan Iterasi 4 dinyatakan **tercapai 100%**.

---

### 3.3.5 Rekapitulasi Hasil Pengujian dan Kecepatan Pengembangan

#### a. Rekapitulasi Hasil Pengujian Black-Box Keseluruhan

Setelah pengujian black-box dilakukan pada setiap akhir iterasi, rekapitulasi hasil pengujian keseluruhan disajikan pada Tabel 3.18. Tabel ini merangkum jumlah kasus uji, hasil, dan persentase keberhasilan untuk seluruh iterasi pengembangan.

**Tabel 3.18 Rekapitulasi Hasil Pengujian Black-Box Seluruh Iterasi**

| Iterasi | Tujuan Iterasi | Jumlah Kasus Uji | Berhasil | Tidak Berhasil | Persentase Keberhasilan |
|---------|---------------|-----------------|----------|----------------|------------------------|
| Iterasi 1 | Autentikasi dan Manajemen Member | 11 | 11 | 0 | 100% |
| Iterasi 2 | Kasir dan Transaksi | 11 | 11 | 0 | 100% |
| Iterasi 3 | Laporan, Administrasi, dan Fitur Member | 13 | 13 | 0 | 100% |
| Iterasi 4 | Kebugaran Member dan 2FA | 6 | 6 | 0 | 100% |
| **Total** | **Seluruh Fitur Sistem** | **41** | **41** | **0** | **100%** |

Sumber: Hasil pengujian sistem, 2025.

Berdasarkan Tabel 3.18, dari total 41 kasus uji yang dilaksanakan selama empat iterasi, seluruhnya menghasilkan output yang sesuai dengan hasil yang diharapkan dengan tingkat keberhasilan **100%**. Hasil ini menunjukkan bahwa Sistem Informasi Manajemen Fitness (SI-BG) telah memenuhi seluruh kebutuhan fungsional yang telah ditetapkan dalam Product Backlog.

---

#### b. Kecepatan Pengembangan (Velocity) per Iterasi

Dalam metodologi Agile Development, velocity atau kecepatan pengembangan adalah metrik yang mengukur jumlah Story Point yang berhasil diselesaikan oleh tim pengembang dalam satu iterasi. Metrik ini digunakan sebagai dasar estimasi kapasitas tim pada perencanaan iterasi berikutnya (Cohn, 2010). Rekapitulasi kecepatan pengembangan selama pengembangan SI-BG disajikan pada Tabel 3.19.

**Tabel 3.19 Kecepatan Pengembangan (Velocity) per Iterasi**

| Iterasi | Story Points Direncanakan | Story Points Diselesaikan | Velocity |
|---------|--------------------------|---------------------------|----------|
| Iterasi 1 | 23 | 23 | 23 SP |
| Iterasi 2 | 42 | 42 | 42 SP |
| Iterasi 3 | 34 | 34 | 34 SP |
| Iterasi 4 | 19 | 19 | 19 SP |
| **Total** | **118** | **118** | **Rata-rata: 29,75 SP/Iterasi** |

Sumber: Hasil pengembangan sistem, 2025.

Berdasarkan Tabel 3.19, tim pengembang berhasil menyelesaikan 100% Story Point yang direncanakan di setiap iterasi tanpa ada backlog yang tersisa. Total Story Point yang diselesaikan adalah **118 SP** dari 118 SP yang direncanakan, dengan kecepatan pengembangan rata-rata sebesar **29,75 SP per iterasi**. Fluktuasi kecepatan antar iterasi disebabkan oleh perbedaan beban kerja yang disengaja dalam perencanaan, di mana Iterasi 2 sengaja dialokasikan beban terbesar untuk modul kasir, sedangkan Iterasi 4 dialokasikan lebih ringan untuk memberi ruang bagi pengujian akhir dan penyempurnaan sistem.

Keberhasilan penyelesaian seluruh rencana kerja iterasi tanpa keterlambatan menunjukkan bahwa estimasi Story Point yang dilakukan pada tahap Product Backlog telah cukup akurat dan perencanaan iterasi berjalan dengan baik. Secara keseluruhan, penerapan metodologi Agile Development dalam pengembangan Sistem Informasi Manajemen Fitness (SI-BG) terbukti efektif dalam menghasilkan sistem yang memenuhi seluruh kebutuhan fungsional yang telah ditetapkan dalam waktu delapan minggu pengembangan.

---

> **Catatan:**
> - **SP (Story Point):** Satuan estimasi kompleksitas pekerjaan dalam Agile Development menggunakan skala Fibonacci (1, 2, 3, 5, 8, 13).
> - **Velocity (Kecepatan Pengembangan):** Jumlah Story Point yang berhasil diselesaikan dalam satu iterasi, digunakan sebagai tolok ukur kapasitas tim pengembang.
> - Kolom "Hasil Aktual" dan "Status" pada setiap tabel pengujian diisi berdasarkan hasil pengujian nyata yang dilakukan langsung pada sistem.

*Dokumen ini disusun menggunakan metodologi Agile Development sebagai kerangka kerja pengembangan sistem, merujuk pada Manifesto Agile (Beck et al., 2001) dan Pressman (2010).*
