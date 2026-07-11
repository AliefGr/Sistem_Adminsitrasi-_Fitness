# BAB III
# METODE PENELITIAN

## 3.1 Objek Penelitian

### 3.1.1 Gambaran Umum

Penelitian ini dilaksanakan di **Fitness Center XYZ**, sebuah pusat kebugaran yang berlokasi di [nama kota/kecamatan, sesuaikan]. Fitness Center XYZ berdiri sejak [tahun berdiri] dan saat ini melayani ratusan member aktif dari berbagai kalangan masyarakat. Fasilitas yang tersedia meliputi area beban (*weight training*), area kardio (treadmill, sepeda statis, *elliptical*), ruang kelas aerobik, loker, dan kamar mandi. Selain layanan reguler, Fitness Center XYZ juga menyediakan program *personal training* dan konsultasi kebugaran bagi member yang menginginkan pendampingan lebih intensif.

### 3.1.2 Kondisi Pengelolaan Sebelum Sistem Dibangun

Sebelum sistem informasi ini dikembangkan, pengelolaan operasional Fitness Center XYZ masih dilakukan secara manual. Pencatatan data member, transaksi pembayaran, dan kehadiran harian dilakukan menggunakan buku catatan dan lembar Microsoft Excel. Kondisi tersebut menimbulkan sejumlah permasalahan, antara lain:

1. **Kesulitan pencarian data member** — Petugas harus menelusuri daftar manual untuk mencari informasi member yang dibutuhkan, terutama pada jam sibuk.
2. **Tidak adanya sistem check-in otomatis** — Kehadiran member dicatat secara manual sehingga rentan terhadap kesalahan dan manipulasi data.
3. **Laporan keuangan tidak *real-time*** — Rekap pendapatan baru dapat diketahui pada akhir hari atau akhir bulan, sehingga monitoring harian tidak dapat dilakukan.
4. **Pengelolaan masa aktif keanggotaan tidak termonitor** — Member yang masa keanggotaannya sudah habis tidak terdeteksi secara otomatis, sehingga berpotensi menimbulkan kerugian.
5. **Rentan kehilangan data** — Data yang tersimpan dalam buku catatan fisik berisiko rusak atau hilang akibat faktor fisik.

Berdasarkan permasalahan tersebut, penelitian ini bertujuan untuk membangun sebuah Sistem Informasi Manajemen Fitness berbasis web yang mampu mengotomasi dan mengintegrasikan seluruh proses operasional fitness center secara digital.

### 3.1.3 Struktur Organisasi

Struktur organisasi Fitness Center XYZ terdiri dari:

- **Pemilik / Owner** — Bertanggung jawab atas seluruh operasional dan kebijakan bisnis.
- **Manajer / Admin** — Mengelola data pengguna sistem, paket keanggotaan, dan laporan keuangan.
- **Kasir / Staff Front Desk** — Menangani pendaftaran member baru, check-in, perpanjangan keanggotaan, dan transaksi harian.
- **Member** — Pengguna layanan fitness center yang memiliki akses ke informasi keanggotaan dan fitur kebugaran personal.

> *(Gambar III-1: Struktur Organisasi Fitness Center XYZ)*

---

## 3.2 Metode Penelitian

### 3.2.1 Jenis Penelitian

Penelitian ini menggunakan jenis penelitian **Research and Development (R&D)**, yaitu metode penelitian yang digunakan untuk menghasilkan produk tertentu dan menguji keefektifan produk tersebut (Sugiyono, 2019). Dalam konteks penelitian ini, produk yang dihasilkan adalah Sistem Informasi Manajemen Fitness berbasis web untuk Fitness Center XYZ.

Penerapan R&D dalam penelitian ini mengacu pada model pengembangan **4D** yang dikemukakan oleh Thiagarajan et al. (1974), yang diadaptasi sesuai dengan kebutuhan pengembangan sistem informasi. Model 4D terdiri dari empat tahap utama, yaitu:

1. **Define (Pendefinisian)** — Tahap analisis kebutuhan dan permasalahan yang ada pada objek penelitian.
2. **Design (Perancangan)** — Tahap perancangan sistem meliputi desain basis data, arsitektur sistem, antarmuka pengguna, dan alur proses.
3. **Develop (Pengembangan)** — Tahap implementasi sistem menggunakan metodologi **Agile Development** secara iteratif dalam 4 iterasi.
4. **Disseminate (Penyebaran)** — Tahap pengujian sistem kepada pengguna akhir dan evaluasi hasil pengembangan.

### 3.2.2 Tahapan Penelitian

Secara keseluruhan, tahapan penelitian yang dilaksanakan adalah sebagai berikut:

| No | Tahap R&D | Kegiatan | Output |
|----|-----------|---------|--------|
| 1 | Define | Studi literatur, observasi lapangan, wawancara pengelola, identifikasi masalah | Daftar kebutuhan sistem |
| 2 | Design | Pembuatan Use Case, ERD, Activity Diagram, perancangan antarmuka | Dokumen perancangan sistem |
| 3 | Develop | Pengembangan sistem iteratif (4 iterasi × 2 minggu), pengujian black-box tiap iterasi | Sistem yang berfungsi (*working software*) |
| 4 | Disseminate | Pengujian akhir, evaluasi pemenuhan kebutuhan, dokumentasi | Sistem tervalidasi dan laporan penelitian |

Sumber: Diadaptasi dari Thiagarajan et al. (1974).

### 3.2.3 Teknik Pengumpulan Data

Pengumpulan data dalam penelitian ini dilakukan melalui tiga teknik:

1. **Observasi** — Pengamatan langsung terhadap proses operasional harian Fitness Center XYZ,meliputi proses registrasi member, transaksi kasir, dan pengelolaan data member.
2. **Wawancara** — Wawancara terstruktur dengan pemilik dan staf Fitness Center XYZ untuk menggali kebutuhan dan harapan terhadap sistem yang akan dibangun.
3. **Studi Literatur** — Pengkajian referensi ilmiah, buku teks, dan dokumentasi teknis yang berkaitan dengan pengembangan sistem informasi, framework Laravel, dan metodologi Agile.

### 3.2.4 Hubungan antara Metode R&D dan Metodologi Agile Development

Dalam penelitian ini digunakan dua pendekatan sekaligus, yaitu *Research and Development* (R&D) sebagai metode penelitian dan Agile Development sebagai metodologi pengembangan perangkat lunak. Keduanya memiliki cakupan dan fungsi yang berbeda sehingga perlu dijelaskan secara tegas bagaimana posisi dan hubungan di antara keduanya agar tidak menimbulkan tumpang tindih pemahaman.

**R&D berperan sebagai metode penelitian (research method)**, yang mendefinisikan bagaimana penelitian ini dilaksanakan secara keseluruhan — mulai dari mendefinisikan masalah dan kebutuhan, merancang solusi, membangun produk, hingga mengevaluasinya secara ilmiah. Dengan kata lain, R&D adalah *kerangka besar* yang menaungi seluruh proses penelitian ini dari awal hingga akhir. Sementara itu, **Agile Development berperan sebagai metodologi pengembangan perangkat lunak (software development methodology)**, yang mendefinisikan *bagaimana proses pembangunan sistem itu sendiri dijalankan* secara teknis dan terstruktur di dalam laboratorium pengembangan.

Secara posisional yang paling penting untuk dipahami adalah: **Agile Development berada di dalam R&D**, bukan sebaliknya. Agile Development mengisi secara khusus tahap ketiga dari model 4D, yaitu tahap **Develop (Pengembangan)**. Pada tahap inilah sistem informasi secara nyata dibangun dan dikodekan. Agile Development mengisi tahap *Develop* tersebut dengan pendekatan iteratif — membagi seluruh pekerjaan pengembangan ke dalam 4 iterasi berdurasi dua minggu, di mana setiap iterasi menghasilkan fungsionalitas yang dapat langsung diuji. Tahap-tahap lain dalam R&D (*Define*, *Design*, dan *Disseminate*) tidak menggunakan Agile Development; Agile hanya aktif pada saat perangkat lunak dibangun.

Keterkaitan antara keduanya dapat dilihat secara konkret melalui alur berikut: tahap *Define* pada R&D menghasilkan daftar kebutuhan sistem yang kemudian diterjemahkan menjadi *Product Backlog* sebagai acuan pengembangan Agile; tahap *Design* pada R&D menghasilkan dokumen perancangan (Use Case, ERD, Activity Diagram) yang menjadi panduan teknis pada setiap iterasi Agile; tahap *Develop* pada R&D diisi sepenuhnya oleh 4 iterasi Agile Development yang masing-masing menghasilkan *working software* yang dapat diuji; dan tahap *Disseminate* pada R&D diisi oleh kegiatan pengujian akhir menyeluruh, evaluasi pemenuhan kebutuhan, serta dokumentasi hasil pengembangan. Dengan struktur seperti ini, R&D memastikan penelitian memiliki landasan ilmiah dan validasi yang terukur, sementara Agile Development memastikan produk perangkat lunak dibangun secara efisien, adaptif, dan berkualitas.

Perlu ditegaskan bahwa metodologi Agile Development yang diterapkan dalam penelitian ini bersifat generik dan iteratif, mengadaptasi elemen-elemen inti dari pendekatan Agile seperti *Product Backlog*, *User Story*, estimasi kompleksitas dengan *Story Point*, serta siklus iterasi berdurasi tetap — tanpa terikat secara penuh pada satu *framework* Agile tertentu seperti Scrum atau Extreme Programming (XP). Hal ini didasarkan pada pertimbangan bahwa pengembangan dilaksanakan secara individual oleh satu orang peneliti, sehingga elemen-elemen yang bersifat berbasis tim (*team-based*) seperti peran Scrum Master, Product Owner, serta pertemuan harian (*daily standup*) tidak relevan untuk diterapkan. Pendekatan generik ini tetap selaras dengan nilai-nilai Manifesto Agile (Beck et al., 2001) dan diakui secara luas dalam literatur pengembangan perangkat lunak sebagai penerapan Agile yang sah dalam konteks pengembangan individual.

---



## 3.3 Analisis Kebutuhan Sistem

Analisis kebutuhan sistem merupakan tahap identifikasi dan pendefinisian seluruh kebutuhan yang harus dipenuhi oleh Sistem Informasi Manajemen Fitness (SI-BG). Kebutuhan sistem dibagi menjadi dua jenis, yaitu kebutuhan fungsional dan kebutuhan non-fungsional.

---

### 3.3.1 Kebutuhan Fungsional

Kebutuhan fungsional merupakan deskripsi layanan atau fungsi yang harus disediakan oleh sistem, menggambarkan interaksi antara sistem dengan lingkungannya (Sommerville, 2011). Kebutuhan fungsional Sistem Informasi Manajemen Fitness (SI-BG) diidentifikasi berdasarkan analisis proses bisnis fitness center dan wawancara dengan pengelola. Sistem ini melayani tiga peran pengguna utama, yaitu Admin, Kasir (Staff), dan Member, dengan masing-masing hak akses yang berbeda.

Kebutuhan fungsional sistem secara lengkap disajikan pada Tabel 3.1 berikut.

**Tabel 3.1 Kebutuhan Fungsional Sistem**

| No | Kode | Nama Fitur | Deskripsi |
|----|------|-----------|-----------|
| 1 | KF-01 | Login Pengguna | Sistem harus dapat mengautentikasi pengguna (Admin, Staff/Kasir, dan Member) menggunakan email dan kata sandi. |
| 2 | KF-02 | Logout Pengguna | Sistem harus menyediakan fungsi keluar sesi yang mengakhiri sesi pengguna secara aman. |
| 3 | KF-03 | Two-Factor Authentication (2FA) | Sistem harus mendukung verifikasi dua langkah untuk meningkatkan keamanan akun pengguna. |
| 4 | KF-04 | Manajemen Hak Akses (Role) | Sistem harus mengelola hak akses berdasarkan peran pengguna: Admin, Kasir (Staff), dan Member, sehingga setiap peran hanya dapat mengakses fitur yang diizinkan. |
| 5 | KF-05 | Pendaftaran Member Baru | Sistem harus dapat meregistrasi member baru dengan data lengkap (nama, nomor telepon, tanggal lahir, jenis kelamin, foto, dan lain-lain) beserta pemilihan paket keanggotaan. |
| 6 | KF-06 | Pencarian Member via Scan Barcode/QR | Sistem harus dapat mengenali member melalui pemindaian barcode atau QR code menggunakan kamera perangkat untuk proses check-in dan transaksi. |
| 7 | KF-07 | Pencarian Member Manual | Sistem harus menyediakan fitur pencarian member berdasarkan nama, kode member, atau nomor telepon. |
| 8 | KF-08 | Lihat Detail dan Status Member | Sistem harus menampilkan informasi lengkap member meliputi status keanggotaan (aktif/expired/pending), tanggal bergabung, tanggal kadaluarsa, dan riwayat transaksi. |
| 9 | KF-09 | Perpanjangan Keanggotaan (Renewal) | Sistem harus memproses perpanjangan keanggotaan member yang sudah habis masa berlakunya beserta pembayaran dan pembuatan invoice. |
| 10 | KF-10 | Check-in Member Harian | Sistem harus mencatat kehadiran (check-in) member yang datang ke fitness center setiap hari. |
| 11 | KF-11 | Manajemen Paket Keanggotaan | Sistem harus menyediakan fitur CRUD (buat, baca, ubah, hapus) untuk paket-paket keanggotaan yang mencakup harga dan durasi. |
| 12 | KF-12 | Pemrosesan Pembayaran dan Transaksi | Sistem harus mencatat dan memproses transaksi pembayaran pendaftaran dan perpanjangan keanggotaan, termasuk mendukung berbagai metode bayar (tunai dan online via *payment gateway*). |
| 13 | KF-13 | Pembuatan Invoice | Sistem harus menghasilkan invoice/struk pembayaran yang dapat dicetak atau diunduh dalam format PDF setelah transaksi berhasil. |
| 14 | KF-14 | Pencatatan Pengunjung Harian (Non-Member) | Sistem harus memungkinkan pencatatan pengunjung harian yang bukan member terdaftar beserta perhitungan biaya kunjungan. |
| 15 | KF-15 | Manajemen Member Tertunda (Pending) | Sistem harus dapat mengelola member yang sudah mendaftar namun pembayarannya belum terverifikasi (status pending), termasuk konfirmasi atau pembatalan. |
| 16 | KF-16 | Kartu Member Digital | Sistem harus menyediakan kartu anggota digital berisi kode QR unik yang dapat ditampilkan dan diunduh oleh member. |
| 17 | KF-17 | Profil Kebugaran Member | Sistem harus memungkinkan pencatatan dan pembaruan data profil kebugaran member (tinggi badan, berat badan, dan target kebugaran). |
| 18 | KF-18 | Jadwal dan Log Latihan | Sistem harus mendukung pembuatan jadwal latihan (*workout schedule*) dan pencatatan log latihan yang diselesaikan oleh member. |
| 19 | KF-19 | Manajemen Latihan (Exercise) | Sistem harus menyediakan basis data latihan (*exercise*) yang dapat dikelola oleh admin (tambah, edit, hapus data latihan). |
| 20 | KF-20 | Laporan Pendapatan | Sistem harus menampilkan laporan pendapatan dengan grafik tren, dapat difilter berdasarkan periode (harian, bulanan, tahunan), dan dapat diekspor ke format Excel atau PDF. |
| 21 | KF-21 | Laporan Data Member | Sistem harus menampilkan laporan daftar member beserta statusnya dan mendukung ekspor data ke format Excel. |
| 22 | KF-22 | Laporan Riwayat Pembayaran | Sistem harus menampilkan riwayat seluruh transaksi pembayaran yang dapat dicari dan difilter berdasarkan periode, status, atau nama member. |
| 23 | KF-23 | Dashboard Statistik | Sistem harus menampilkan ringkasan statistik pada dashboard meliputi: total member, pendapatan hari ini, jumlah renewal, dan jumlah pengunjung hari ini. |
| 24 | KF-24 | Manajemen Pengguna (Admin) | Sistem harus memungkinkan admin mengelola akun pengguna sistem (tambah, edit, nonaktifkan staff/kasir). |
| 25 | KF-25 | Log Aktivitas Sistem | Sistem harus mencatat seluruh aktivitas penting pengguna (login, transaksi, perubahan data) ke dalam log yang dapat dilihat oleh admin. |

Sumber: Hasil analisis kebutuhan, 2025.

---

### 3.3.2 Kebutuhan Non-Fungsional

Kebutuhan non-fungsional merupakan deskripsi batasan layanan atau fungsi yang ditawarkan oleh sistem, menyangkut aspek kualitas sistem secara keseluruhan (Pressman, 2010). Kebutuhan non-fungsional sistem disajikan pada Tabel 3.2 berikut.

**Tabel 3.2 Kebutuhan Non-Fungsional Sistem**

| No | Kode | Kategori | Deskripsi |
|----|------|----------|-----------|
| 1 | KNF-01 | Keamanan | Sistem harus mengenkripsi kata sandi pengguna menggunakan algoritma hashing bcrypt. |
| 2 | KNF-02 | Keamanan | Sistem harus mengimplementasikan mekanisme kontrol sesi yang memastikan pengguna yang tidak terautentikasi tidak dapat mengakses halaman yang dilindungi. |
| 3 | KNF-03 | Performa | Halaman utama dan dashboard harus dapat dimuat dalam waktu tidak lebih dari 3 (tiga) detik pada koneksi internet stabil (≥10 Mbps). |
| 4 | KNF-04 | Performa | Proses pemindaian barcode/QR harus memberikan respons identifikasi member dalam waktu tidak lebih dari 2 (dua) detik setelah kode berhasil dibaca. |
| 5 | KNF-05 | Kegunaan (Usability) | Antarmuka sistem harus responsif dan dapat digunakan dengan baik pada perangkat desktop (resolusi ≥1024px) dan tablet (resolusi ≥768px). |
| 6 | KNF-06 | Kegunaan (Usability) | Sistem harus menampilkan pesan kesalahan yang informatif dan mudah dipahami pengguna ketika terjadi kesalahan input atau kegagalan proses. |
| 7 | KNF-07 | Ketersediaan | Sistem harus dapat beroperasi secara terus-menerus selama jam operasional fitness center tanpa *downtime* yang tidak terencana. |
| 8 | KNF-08 | Kompatibilitas | Sistem harus dapat diakses melalui browser modern (Google Chrome, Mozilla Firefox, Microsoft Edge) versi terbaru tanpa memerlukan plugin tambahan. |
| 9 | KNF-09 | Skalabilitas | Sistem harus mampu menangani data hingga 10.000 record member tanpa penurunan performa yang signifikan. |
| 10 | KNF-10 | Pemeliharaan | Kode sumber sistem harus mengikuti struktur MVC (Model-View-Controller) menggunakan framework Laravel agar mudah dipelihara dan dikembangkan lebih lanjut. |

Sumber: Hasil analisis kebutuhan, 2025.

---

## 3.4 Perancangan Sistem

Perancangan sistem merupakan tahap penerjemahan kebutuhan yang telah diidentifikasi pada tahap analisis menjadi gambaran teknis mengenai bagaimana sistem akan dibangun. Pada penelitian ini, perancangan sistem mencakup diagram use case, diagram aktivitas (*activity diagram*), diagram hubungan entitas (*entity relationship diagram*/ERD), dan perancangan antarmuka pengguna.

### 3.4.1 Use Case Diagram

*Use Case Diagram* digunakan untuk menggambarkan interaksi antara pengguna (aktor) dengan sistem berdasarkan fungsi-fungsi yang tersedia (Sommerville, 2011). Sistem Informasi Manajemen Fitness (SI-BG) memiliki tiga aktor utama, yaitu **Admin**, **Kasir**, dan **Member**.

**Tabel 3.3 Deskripsi Aktor Sistem**

| Aktor | Deskripsi | Fungsi Utama |
|-------|-----------|--------------|
| Admin | Pengguna dengan hak akses tertinggi yang mengelola seluruh konfigurasi sistem | Manajemen paket, manajemen pengguna sistem, laporan, log aktivitas |
| Kasir (Staff) | Petugas operasional yang menangani transaksi harian | Pendaftaran member, check-in, pembayaran, renewal, daily visitor |
| Member | Pengguna akhir (pelanggan) yang menggunakan layanan fitness center | Lihat dashboard, kartu digital, riwayat transaksi, jadwal latihan |

> *(Gambar III-2: Use Case Diagram Sistem Informasi Manajemen Fitness SI-BG)*

Use case utama yang terdapat dalam sistem berdasarkan masing-masing aktor adalah sebagai berikut:

**Admin:** mengelola paket keanggotaan, mengelola akun pengguna sistem, melihat laporan pendapatan, mengekspor data laporan, melihat log aktivitas, dan mengakses dashboard statistik.

**Kasir:** mendaftarkan member baru, melakukan scan QR Code, mencatat check-in member, memproses pembayaran (tunai dan online), memperpanjang keanggotaan, mencatat pengunjung harian non-member, dan mengelola transaksi berstatus *pending*.

**Member:** mengakses dashboard personal, melihat dan mengunduh kartu member digital, melihat riwayat check-in dan transaksi, memperbarui profil dan data kebugaran, membuat jadwal latihan, dan mengaktifkan Two-Factor Authentication (2FA).

---

### 3.4.2 Activity Diagram

*Activity Diagram* digunakan untuk menggambarkan alur logika atau proses bisnis dalam sistem secara berurutan (Fowler, 2004). Berikut disajikan activity diagram untuk proses-proses utama sistem.

#### a. Activity Diagram Proses Check-in Member

Proses check-in member diawali oleh kasir yang membuka tab Scan Member di halaman kasir. Kasir mengarahkan pemindai ke kartu member atau QR Code member. Sistem secara otomatis mengenali kode dan mengambil data member dari basis data. Jika member ditemukan dan berstatus aktif, sistem mencatat check-in beserta *timestamp*. Jika member berstatus *expired*, sistem menampilkan peringatan dan menawarkan opsi perpanjangan keanggotaan.

> *(Gambar III-3: Activity Diagram Proses Check-in Member)*

#### b. Activity Diagram Proses Pendaftaran Member Baru

Proses pendaftaran dimulai oleh kasir yang mengisi formulir data pribadi member. Sistem memvalidasi seluruh data yang dimasukkan. Kasir kemudian memilih paket keanggotaan dan metode pembayaran. Jika pembayaran dilakukan secara tunai, sistem langsung mengubah status member menjadi aktif setelah kasir mengkonfirmasi. Jika melalui *payment gateway* (Midtrans), sistem membuat token pembayaran dan menunggu konfirmasi dari pihak *gateway*. Setelah pembayaran terkonfirmasi, sistem secara otomatis menghasilkan kartu member digital beserta QR Code unik.

> *(Gambar III-4: Activity Diagram Proses Pendaftaran Member Baru)*

#### c. Activity Diagram Rekomendasi Jadwal Latihan (Forward Chaining)

Proses rekomendasi jadwal latihan menggunakan metode *Forward Chaining*, yaitu proses inferensi yang dimulai dari fakta-fakta yang diketahui untuk kemudian menarik kesimpulan baru berdasarkan aturan (*rules*) yang telah didefinisikan (Russell & Norvig, 2010). Member mengisi formulir kondisi fisik yang mencakup tujuan latihan, tingkat kebugaran, ketersediaan waktu latihan per minggu, dan kondisi kesehatan khusus. *Engine Forward Chaining* memproses fakta-fakta tersebut melalui serangkaian aturan inferensi (*IF-THEN rules*) untuk menghasilkan rekomendasi program latihan yang dipersonalisasi, mencakup jenis latihan, durasi, intensitas, dan frekuensi per minggu.

> *(Gambar III-5: Activity Diagram Proses Rekomendasi Jadwal Latihan dengan Forward Chaining)*

---

### 3.4.3 Entity Relationship Diagram (ERD)

*Entity Relationship Diagram* (ERD) merupakan representasi grafis dari entitas-entitas data dan hubungan antar entitas dalam sistem (Connolly & Begg, 2015). Entitas-entitas utama dalam Sistem Informasi Manajemen Fitness (SI-BG) disajikan pada Tabel 3.4 berikut.

**Tabel 3.4 Daftar Entitas Basis Data Sistem**

| No | Nama Tabel | Deskripsi | Relasi Utama |
|----|-----------|-----------|--------------|
| 1 | `users` | Akun pengguna sistem (admin, kasir, member) | Berelasi ke `members`, `roles` |
| 2 | `members` | Data keanggotaan member | Berelasi ke `users`, `membership_plans`, `transactions` |
| 3 | `membership_plans` | Daftar paket keanggotaan | Berelasi ke `members`, `transactions` |
| 4 | `transactions` | Catatan seluruh transaksi pembayaran | Berelasi ke `members`, `membership_plans` |
| 5 | `member_checkins` | Log kehadiran member harian | Berelasi ke `members` |
| 6 | `daily_visitors` | Catatan pengunjung harian non-member | Independen |
| 7 | `activity_logs` | Log aktivitas seluruh pengguna | Berelasi ke `users` |
| 8 | `exercises` | Basis data gerakan latihan | Berelasi ke `workout_schedules` |
| 9 | `workout_schedules` | Jadwal latihan member | Berelasi ke `members`, `exercises` |
| 10 | `workout_logs` | Catatan sesi latihan yang diselesaikan | Berelasi ke `workout_schedules` |
| 11 | `member_fitness_profiles` | Profil kebugaran member | Berelasi ke `members` |

Sumber: Hasil perancangan basis data, 2025.

> *(Gambar III-6: Entity Relationship Diagram (ERD) Sistem Informasi Manajemen Fitness SI-BG)*

---

### 3.4.4 Perancangan Antarmuka

Perancangan antarmuka (*user interface design*) dilakukan untuk menetapkan tampilan visual dan tata letak setiap halaman sistem sebelum tahap implementasi dimulai. Prinsip perancangan antarmuka yang diterapkan dalam penelitian ini adalah:

1. **Konsistensi** — Menggunakan skema warna, tipografi, dan komponen yang seragam di seluruh halaman.
2. **Kemudahan Navigasi** — Menyediakan navigasi yang jelas dan mudah dipahami untuk setiap peran pengguna.
3. **Responsivitas** — Antarmuka dapat menyesuaikan tampilan secara otomatis dengan ukuran layar perangkat.
4. **Umpan Balik Visual** — Sistem memberikan respons visual yang jelas atas setiap aksi yang dilakukan pengguna, seperti pesan sukses, pesan kesalahan, dan indikator status.

> *(Gambar III-7: Perancangan Antarmuka (Wireframe) Halaman Kasir)*

---

## 3.5 Metodologi Pengembangan Sistem

### 3.5.1 Penerapan Metodologi Agile Development

Pengembangan Sistem Informasi Manajemen Fitness (SI-BG) menggunakan metodologi **Agile Development**. Menurut Pressman (2010), Agile Development adalah pendekatan pengembangan perangkat lunak yang bersifat inkremental dan iteratif, yang menekankan fleksibilitas dalam merespons perubahan kebutuhan, kolaborasi antara pengembang dan pengguna, serta penyerahan perangkat lunak yang berfungsi secara berkala dalam waktu singkat. Pendekatan ini didasarkan pada nilai-nilai yang tertuang dalam Manifesto Agile (Beck et al., 2001), yang mengutamakan: (1) individu dan interaksi di atas proses dan alat; (2) perangkat lunak yang berfungsi di atas dokumentasi yang komprehensif; (3) kolaborasi dengan pelanggan di atas negosiasi kontrak; dan (4) respons terhadap perubahan di atas mengikuti rencana.

Pemilihan metodologi Agile Development dalam penelitian ini didasarkan pada beberapa pertimbangan. Pertama, kebutuhan sistem bersifat dinamis dan dapat mengalami perubahan selama proses pengembangan berlangsung seiring dengan masukan dari pengelola fitness center. Kedua, Agile Development memungkinkan pengiriman fungsionalitas secara bertahap sehingga pengujian dapat dilakukan lebih awal pada setiap akhir iterasi. Ketiga, siklus iterasi yang pendek memudahkan pengelolaan risiko dan adaptasi terhadap perubahan kebutuhan pengguna.

Proses pengembangan sistem dengan metodologi Agile Development dalam penelitian ini terdiri dari komponen-komponen utama berikut:

1. **Product Backlog** — Daftar terurut dari seluruh kebutuhan sistem yang dinyatakan dalam bentuk *User Story*, yang menjadi acuan pengerjaan di setiap iterasi.
2. **Perencanaan Iterasi** — Kegiatan perencanaan di awal setiap iterasi untuk menetapkan tujuan iterasi dan memilih item *Product Backlog* yang akan dikerjakan.
3. **Iterasi** — Siklus pengembangan berdurasi tetap (dua minggu) di mana pengembang mengerjakan item yang telah direncanakan hingga menghasilkan fungsionalitas yang dapat diuji.
4. **Tinjauan Iterasi** — Kegiatan di akhir setiap iterasi untuk meninjau hasil pengerjaan dan melakukan pengujian terhadap fungsionalitas yang telah dibangun.
5. **Evaluasi dan Perbaikan** — Refleksi pengembang setelah setiap iterasi untuk mengidentifikasi hal-hal yang perlu diperbaiki pada iterasi berikutnya.

Pengembangan SI-BG dilaksanakan dalam **4 (empat) iterasi** dengan total durasi **8 (delapan) minggu**, sebagaimana diuraikan pada bagian-bagian berikut.

---

### 3.5.2 Product Backlog

*Product Backlog* adalah daftar terurut dari seluruh kebutuhan yang diketahui dalam suatu produk perangkat lunak. Setiap item dalam *Product Backlog* memiliki deskripsi, urutan prioritas, dan estimasi kompleksitas pengerjaan (Pressman, 2010). Dalam penelitian ini, kebutuhan sistem dinyatakan dalam bentuk *User Story* menggunakan format "Sebagai [peran], saya ingin [fitur] agar [tujuan/manfaat]."

Estimasi kompleksitas setiap *User Story* dilakukan menggunakan *Story Point* dengan skala Fibonacci (1, 2, 3, 5, 8, 13), di mana angka yang lebih besar mencerminkan tingkat kesulitan dan usaha yang lebih tinggi. Prioritas item ditentukan berdasarkan nilai bisnis dan urgensi kebutuhan pengguna, dengan tiga tingkatan: **High** (wajib ada di rilis pertama), **Medium** (penting namun dapat ditunda ke iterasi berikutnya), dan **Low** (fitur tambahan yang bersifat pelengkap).

**Tabel 3.5 Product Backlog Sistem Informasi Manajemen Fitness (SI-BG)**

| No | Kode | Kode KF | User Story | Prioritas | Story Point | Iterasi |
|----|------|---------|-----------|-----------|-------------|---------|
| 1 | US-01 | KF-01 | Sebagai pengguna, saya ingin dapat login menggunakan email dan password agar dapat mengakses sistem sesuai peran saya. | High | 3 | Iterasi 1 |
| 2 | US-02 | KF-02 | Sebagai pengguna, saya ingin dapat logout dari sistem agar sesi saya berakhir dengan aman. | High | 1 | Iterasi 1 |
| 3 | US-03 | KF-04 | Sebagai admin, saya ingin sistem memiliki manajemen hak akses berbasis peran (Admin, Kasir, Member) agar setiap pengguna hanya dapat mengakses fitur yang diizinkan. | High | 5 | Iterasi 1 |
| 4 | US-04 | KF-11 | Sebagai admin, saya ingin dapat menambah, mengedit, dan menghapus paket keanggotaan agar harga dan durasi paket selalu mutakhir. | High | 3 | Iterasi 1 |
| 5 | US-05 | KF-05 | Sebagai kasir, saya ingin dapat mendaftarkan member baru dengan data lengkap agar proses pendaftaran tercatat di sistem. | High | 8 | Iterasi 1 |
| 6 | US-06 | KF-07 | Sebagai kasir, saya ingin dapat mencari member berdasarkan nama, kode member, atau nomor telepon agar dapat menemukan data member dengan cepat. | High | 3 | Iterasi 1 |
| 7 | US-07 | KF-12 | Sebagai kasir, saya ingin dapat memproses transaksi pembayaran (tunai dan online) agar pendapatan fitness center tercatat dengan benar. | High | 8 | Iterasi 2 |
| 8 | US-08 | KF-13 | Sebagai kasir, saya ingin sistem dapat menghasilkan invoice/struk PDF setelah transaksi agar member mendapatkan bukti pembayaran. | High | 5 | Iterasi 2 |
| 9 | US-09 | KF-09 | Sebagai kasir, saya ingin dapat memproses perpanjangan keanggotaan member yang sudah expired agar member dapat kembali aktif. | High | 8 | Iterasi 2 |
| 10 | US-10 | KF-10 | Sebagai kasir, saya ingin dapat melakukan check-in member menggunakan scan QR code agar kehadiran member tercatat otomatis. | High | 8 | Iterasi 2 |
| 11 | US-11 | KF-14 | Sebagai kasir, saya ingin dapat mencatat pengunjung harian non-member agar pendapatan kunjungan harian terdokumentasi. | Medium | 3 | Iterasi 2 |
| 12 | US-12 | KF-15 | Sebagai kasir, saya ingin dapat melihat dan mengonfirmasi member dengan status pending agar proses verifikasi pendaftaran berjalan tertib. | Medium | 5 | Iterasi 2 |
| 13 | US-13 | KF-06 | Sebagai kasir, saya ingin dapat melakukan scan barcode/QR code menggunakan kamera untuk mengidentifikasi member dengan cepat. | High | 5 | Iterasi 2 |
| 14 | US-14 | KF-20 | Sebagai admin, saya ingin dapat melihat laporan pendapatan dengan filter periode dan grafik tren agar keuangan dapat dimonitor. | High | 8 | Iterasi 3 |
| 15 | US-15 | KF-20, KF-21 | Sebagai admin, saya ingin dapat mengekspor laporan data ke format Excel agar data dapat dianalisis lebih lanjut. | Medium | 3 | Iterasi 3 |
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

Berdasarkan Tabel 3.5, *Product Backlog* SI-BG terdiri dari **25 User Story** dengan total estimasi **118 Story Point** yang didistribusikan ke dalam 4 iterasi. Sebanyak 13 *User Story* berkategori prioritas High, 8 *User Story* berkategori Medium, dan 4 *User Story* berkategori Low. Seluruh 25 Kebutuhan Fungsional (KF-01 s.d. KF-25) dari Tabel 3.1 terpetakan ke minimal satu *User Story*, sehingga dapat dipastikan tidak ada kebutuhan yang terlewat dalam perencanaan pengembangan.

---

### 3.5.3 Perencanaan Iterasi dan Rencana Kerja

Perencanaan iterasi adalah kegiatan yang dilakukan di awal setiap iterasi. Pada sesi ini ditetapkan tujuan iterasi, dipilih item dari *Product Backlog* yang akan dikerjakan, dan setiap item dipecah menjadi tugas-tugas teknis yang lebih kecil beserta estimasi pengerjaannya dalam satuan jam (Pressman, 2010).

#### a. Iterasi 1 — Fondasi Sistem dan Manajemen Member (Minggu ke-1 s.d. ke-2)

Iterasi 1 berfokus pada pembangunan komponen fondasi sistem yang bersifat prasyarat bagi seluruh iterasi berikutnya. Tujuan iterasi adalah membangun mekanisme autentikasi pengguna, manajemen hak akses berbasis peran (RBAC), manajemen paket keanggotaan, serta fitur pendaftaran dan pencarian member. Total estimasi: **23 Story Point** (US-01 s.d. US-06).

**Tabel 3.6 Rencana Kerja Iterasi 1 — Fondasi Sistem dan Manajemen Member**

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
| | | | Buat form pendaftaran dengan validasi | 8 | Selesai |
| | | | Implementasi upload foto member | 2 | Selesai |
| | | | Generate kode member unik secara otomatis | 2 | Selesai |
| 6 | US-06 | Pencarian member | Buat fitur search dengan filter (nama/kode/telepon) | 4 | Selesai |
| | | | Tampilkan hasil pencarian di tabel paginasi | 3 | Selesai |

Sumber: Hasil perencanaan iterasi, 2025.

#### b. Iterasi 2 — Modul Kasir dan Transaksi (Minggu ke-3 s.d. ke-4)

Iterasi 2 difokuskan pada pembangunan seluruh fungsionalitas operasional kasir. Tujuan iterasi adalah membangun modul kasir secara lengkap: scan QR code, check-in member, pemrosesan pembayaran, renewal keanggotaan, invoice PDF, pencatatan pengunjung harian, dan pengelolaan member pending. Iterasi ini memiliki beban kerja terbesar: **42 Story Point** (US-07 s.d. US-13).

**Tabel 3.7 Rencana Kerja Iterasi 2 — Modul Kasir dan Transaksi**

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
| | | | Implementasi aksi konfirmasi dan batalkan member | 4 | Selesai |

Sumber: Hasil perencanaan iterasi, 2025.

#### c. Iterasi 3 — Laporan, Dashboard, dan Fitur Member (Minggu ke-5 s.d. ke-6)

Iterasi 3 mencakup pengembangan modul laporan, dashboard statistik, administrasi pengguna sistem, log aktivitas, serta fitur-fitur khusus member. Total estimasi: **34 Story Point** (US-14 s.d. US-20).

**Tabel 3.8 Rencana Kerja Iterasi 3 — Laporan, Dashboard, dan Fitur Member**

| No | Kode | User Story | Task | Estimasi (Jam) | Status |
|----|------|-----------|------|----------------|--------|
| 14 | US-14 | Laporan pendapatan | Buat query agregasi pendapatan per periode | 5 | Selesai |
| | | | Implementasi filter periode (harian/bulanan/tahunan) | 3 | Selesai |
| | | | Integrasi grafik tren pendapatan (Chart) | 4 | Selesai |
| 15 | US-15 | Ekspor laporan | Implementasi ekspor Excel dengan Laravel Excel | 4 | Selesai |
| 16 | US-16 | Dashboard statistik | Buat query statistik: revenue, member, renewal, visitor | 5 | Selesai |
| | | | Render card statistik dan grafik di dashboard | 5 | Selesai |
| | | | Buat tampilan dashboard khusus untuk role Member | 3 | Selesai |
| 17 | US-17 | Manajemen pengguna | Buat CRUD pengguna sistem (admin) | 6 | Selesai |
| | | | Implementasi nonaktifkan/aktifkan akun pengguna | 2 | Selesai |
| 18 | US-18 | Log aktivitas | Implementasi pencatatan log aktivitas | 4 | Selesai |
| | | | Tampilkan halaman log aktivitas dengan filter | 3 | Selesai |
| 19 | US-19 | Kartu member digital | Generate QR code unik per member | 3 | Selesai |
| | | | Buat tampilan kartu member digital yang dapat diunduh | 5 | Selesai |
| 20 | US-20 | Dashboard member | Tampilkan info keanggotaan, status, dan riwayat transaksi | 5 | Selesai |

Sumber: Hasil perencanaan iterasi, 2025.

#### d. Iterasi 4 — Fitur Kebugaran Member dan Keamanan (Minggu ke-7 s.d. ke-8)

Iterasi 4 merupakan iterasi terakhir yang berfokus pada fitur kebugaran member dan peningkatan keamanan. Beban kerja lebih ringan (**19 Story Point**, US-21 s.d. US-25) agar tersedia waktu untuk pengujian menyeluruh dan penyempurnaan sistem di akhir pengembangan.

**Tabel 3.9 Rencana Kerja Iterasi 4 — Fitur Kebugaran Member dan Keamanan**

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

---

## 3.6 Metode Pengujian Sistem

### 3.6.1 Metode Pengujian Black-Box

Pengujian sistem dilakukan menggunakan metode ***Black-Box Testing***. Menurut Pressman (2010), pengujian *black-box* berfokus pada persyaratan fungsional perangkat lunak; pengujian ini tidak memperhatikan struktur logis internal perangkat lunak, melainkan berfokus pada domain informasi — yaitu apa yang dimasukkan (input), apa yang dihasilkan (output), dan apakah output tersebut sesuai dengan yang diharapkan.

Pengujian dilakukan terhadap seluruh modul fungsional sistem yang mencakup: modul autentikasi, modul manajemen member, modul kasir dan transaksi, modul laporan dan dashboard, serta modul administrasi. Setiap kasus uji dirancang berdasarkan kebutuhan fungsional pada Tabel 3.1 dan mengacu pada *User Story* yang telah ditetapkan dalam *Product Backlog* (Tabel 3.5).

Pengujian *black-box* dilaksanakan dalam dua tahap:

1. **Pengujian per Iterasi** — Dilakukan di akhir setiap iterasi untuk memverifikasi fungsionalitas yang baru selesai dibangun. Hasil pengujian ini disajikan pada Bab IV (subbab Tinjauan Iterasi).
2. **Pengujian Komprehensif per Modul** — Dilakukan setelah seluruh iterasi selesai untuk memverifikasi secara menyeluruh seluruh fungsionalitas sistem. Hasil pengujian ini disajikan pada Bab IV (subbab Pengujian Sistem).

---

*Dokumen ini merupakan BAB III — Metode Penelitian.*
*Referensi: Pressman (2010), Sommerville (2011), Beck et al. (2001), Sugiyono (2019), Thiagarajan et al. (1974), Fowler (2004), Connolly & Begg (2015), Russell & Norvig (2010).*
