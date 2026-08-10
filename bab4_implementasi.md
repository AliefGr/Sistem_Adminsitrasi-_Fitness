# BAB IV
# HASIL DAN PEMBAHASAN

## 4.1 Hasil Implementasi Sistem

Hasil implementasi merupakan tahap akhir dari proses pengembangan sistem yang menggambarkan tampilan antarmuka aplikasi yang telah dibangun. Sistem Administrasi Fitness Bandy Gym dikembangkan menggunakan framework Laravel sebagai *back-end*, React (Inertia.js) sebagai *front-end*, serta Tailwind CSS untuk antarmuka. Setiap halaman dirancang dengan memperhatikan kemudahan penggunaan (*usability*) dan keterbacaan informasi bagi pengguna. Berikut uraian setiap halaman beserta penjelasan fungsionalnya.

---

## 4.1.1 Halaman Landing Page

Halaman *landing page* merupakan halaman pembuka yang pertama kali dilihat oleh pengunjung ketika mengakses alamat sistem. Halaman ini menampilkan informasi umum mengenai layanan gym, mulai dari fitur unggulan, alur kerja sistem, kemampuan platform, paket harga, testimoni pengguna, hingga ajakan untuk bergabung (*call to action*). Tampilan halaman ini menggunakan tema gelap (*dark mode*) dengan latar belakang pola titik (*dot grid*) yang memberikan kesan modern dan profesional.

Bagian atas (*navbar*) memuat logo aplikasi beserta tautan navigasi ke setiap seksi halaman. Seksi *hero* menampilkan tagline utama sistem beserta tombol *call-to-action* yang mengarahkan pengguna ke halaman pendaftaran atau *login*. Seksi *features* memperkenalkan fitur-fitur inti seperti manajemen member, sistem kasir, check-in berbasis QR, dan laporan. Seksi *workflow* menjelaskan alur kerja sistem secara berurutan. Seksi *pricing* menampilkan berbagai pilihan paket keanggotaan beserta harganya. Bagian bawah (*footer*) memuat informasi kontak dan tautan sosial media.

> **Gambar IV-1** Tampilan Halaman *Landing Page*

---

## 4.1.2 Halaman Login

Halaman *login* berfungsi sebagai gerbang autentikasi bagi seluruh pengguna sistem, baik administrator, kasir, maupun member. Halaman ini memiliki desain dua kolom pada tampilan *desktop*: kolom kiri menampilkan formulir masuk, sedangkan kolom kanan menampilkan gambar latar (*background image*) gym dengan efek grayscale. Pada tampilan *mobile*, hanya formulir yang ditampilkan secara penuh.

Formulir *login* terdiri dari beberapa elemen sebagai berikut:

1. **Kolom Email Address** — Pengguna memasukkan alamat email yang telah terdaftar di dalam sistem.
2. **Kolom Password** — Pengguna memasukkan kata sandi. Terdapat tautan *Forgot Password?* di sebelah kanan label untuk mengarahkan ke halaman pemulihan kata sandi.
3. **Checkbox Remember this device** — Opsi agar sesi *login* diingat pada perangkat tersebut.
4. **Tombol AUTHORIZE SESSION** — Tombol utama berwarna oranye untuk mengirimkan data autentikasi.
5. **Tombol Google** — Alternatif masuk menggunakan akun Google.
6. **Tautan Apply for Membership** — Tautan untuk calon member baru yang belum terdaftar.

Ketika terjadi kegagalan autentikasi, sistem menampilkan pesan kesalahan di bawah kolom yang bersangkutan. Setelah berhasil masuk, pengguna diarahkan ke halaman *dashboard* sesuai dengan peran (*role*) yang dimiliki.

> **Gambar IV-2** Tampilan Halaman *Login*

---

## 4.1.3 Halaman Dashboard (Admin/Staff)

Halaman *dashboard* administrator merupakan pusat informasi utama yang memberikan ringkasan kondisi operasional gym secara keseluruhan. Halaman ini hanya dapat diakses oleh pengguna dengan peran *admin* atau *super-admin*. Terdapat pesan sambutan yang menyebutkan nama pengguna, peran, dan tanggal login terakhir.

Halaman ini terbagi menjadi beberapa bagian:

**a. Kartu Statistik Utama**
Terdapat empat kartu statistik yang tersusun dalam satu baris, yaitu:
- **Revenue Today** — menampilkan total pendapatan hari ini beserta pertumbuhan dibandingkan bulan lalu, pendapatan bulan ini, dan pendapatan tahun ini.
- **Total Members** — menampilkan jumlah total member, jumlah member aktif, dan member dalam status *pending*.
- **Renewals Today** — menampilkan jumlah perpanjangan keanggotaan hari ini, minggu ini, dan bulan ini.
- **Visitors Today** — menampilkan jumlah pengunjung harian hari ini, minggu ini, dan rata-rata per hari.

**b. Grafik Analitik**
Terdapat dua grafik yang ditampilkan secara berdampingan, yaitu:
- **Revenue Trend (6 Months)** — *Line chart* yang menggambarkan tren pendapatan enam bulan terakhir.
- **New Members (6 Months)** — *Bar chart* yang menggambarkan pertumbuhan member baru enam bulan terakhir.

**c. Tabel Aktivitas Terkini**
Terdapat dua tabel di bagian bawah, yaitu:
- **Recent Transactions** — daftar transaksi terbaru beserta nama member, kode transaksi, jumlah pembayaran, dan tanggal.
- **Recent Members** — daftar member terbaru beserta kode member, paket keanggotaan, dan tanggal bergabung.

> **Gambar IV-3** Tampilan Halaman *Dashboard* Administrator

---

## 4.1.4 Halaman Kasir

Halaman kasir merupakan modul operasional utama yang digunakan oleh petugas *front desk* untuk mengelola seluruh aktivitas harian gym. Halaman ini dapat diakses melalui menu navigasi dan hanya tersedia bagi pengguna berperan admin atau kasir.

**a. Header dan Informasi Waktu**
Bagian atas menampilkan judul "Kasir", tanggal hari ini dalam format lengkap, tombol *Ringkasan Shift*, dan tombol *Refresh*. Sistem melakukan pembaruan statistik secara otomatis setiap 30 detik (*auto-refresh*) dengan indikator *countdown* yang terlihat di pojok kanan atas.

**b. Kartu Statistik Real-Time**
Terdapat empat kartu statistik yang diperbarui secara *real-time*:
- **Member Check-in** — jumlah member yang sudah check-in hari ini.
- **Pengunjung Harian** — jumlah kunjungan harian (*daily visitor*) hari ini.
- **Revenue Hari Ini** — total pendapatan hari ini yang mencakup pendapatan dari pengunjung harian, renewal, dan registrasi.
- **Perlu Renewal** — jumlah member yang masa keanggotaannya sudah habis dan perlu diperpanjang. Kartu ini akan berwarna merah jika terdapat member yang perlu diperpanjang.

**c. Panel Tab Operasi**
Bagian utama halaman kasir menggunakan antarmuka berbasis tab. Terdapat lima tab yang dapat dipilih dengan pintasan keyboard (Alt+1 hingga Alt+5):

| Tab | Ikon | Fungsi |
|---|---|---|
| Scan Member | Scan | Memindai kartu member untuk check-in |
| Daftar Member | UserPlus | Mendaftarkan member baru |
| Daily Visitor | Users | Mencatat kunjungan harian non-member |
| Renewal | CreditCard | Memperpanjang keanggotaan member |
| Pending | AlertTriangle | Mengelola transaksi yang masih tertunda |

Setiap tab memiliki lencana (*badge*) penghitung yang menampilkan jumlah data relevan, misalnya jumlah member yang perlu renewal atau transaksi yang masih *pending*.

**d. Modal Ringkasan Shift**
Tombol *Ringkasan Shift* membuka modal yang merangkum seluruh aktivitas kasir selama shift berlangsung, mencakup total check-in member, pengunjung harian, renewal selesai, perlu renewal, dan total revenue. Modal ini dilengkapi dengan tombol cetak untuk keperluan pelaporan.

> **Gambar IV-4** Tampilan Halaman Kasir

---

## 4.1.5 Tab Check-In (Scan Member)

Tab Scan Member merupakan fitur yang digunakan untuk mencatat kehadiran member gym melalui pemindaian kartu. Tab ini aktif secara *default* saat halaman kasir dibuka.

**a. Form Scan Kartu**
Bagian atas tab ini menampilkan kolom teks yang berfungsi sebagai area penerima input dari perangkat pemindai (*barcode scanner*) maupun keyboard. Kolom ini otomatis mendapatkan fokus (*autofocus*) sehingga petugas dapat langsung mengarahkan pemindai tanpa perlu mengklik kolom terlebih dahulu. Sistem mendukung dua metode input, yaitu nomor kartu fisik dan kode QR.

**b. Hasil Scan dan Konfirmasi Check-In**
Setelah kartu dipindai, sistem menampilkan informasi member yang bersangkutan beserta status keanggotaannya. Jika member aktif, kartu hasil akan berwarna hijau dan menampilkan tombol **Check-in Member**. Jika member sudah tidak aktif (*expired*), kartu akan berwarna merah dan menampilkan informasi perpanjangan serta tombol **Switch to Renewal** untuk beralih ke tab Renewal.

Informasi yang ditampilkan meliputi: nama member, kode member, paket keanggotaan, tanggal kedaluwarsa, sisa hari masa aktif, dan total check-in hari ini.

**c. Riwayat Check-In Hari Ini**
Bagian bawah tab menampilkan daftar member yang telah melakukan check-in hari ini, terurut dari yang paling baru.

> **Gambar IV-5** Tampilan Tab Check-In (Scan Member) pada Halaman Kasir

---

## 4.1.6 Tab Pendaftaran Member (Daftar Member)

Tab Daftar Member menyediakan formulir pendaftaran member baru yang terintegrasi langsung dalam antarmuka kasir. Formulir ini merupakan versi ringkas dari halaman pendaftaran lengkap, dirancang agar petugas dapat mendaftarkan member dengan cepat tanpa meninggalkan halaman kasir.

Formulir pendaftaran mencakup:
- **Data Pribadi** — nama lengkap, alamat email, nomor telepon, dan jenis kelamin.
- **Paket Keanggotaan** — dropdown pemilihan paket, jenis member (umum atau pelajar/mahasiswa), dan foto member (opsional).
- **Metode Pembayaran** — pilihan antara pembayaran tunai (*cash*) atau melalui *payment gateway* Midtrans.

Ketika petugas memilih paket keanggotaan, sistem secara otomatis menampilkan rincian paket yang dipilih termasuk harga, durasi, dan estimasi tanggal kedaluwarsa. Setelah formulir dikirimkan, sistem akan memproses pendaftaran, membuat transaksi pembayaran, dan menghasilkan kartu member digital secara otomatis.

> **Gambar IV-6** Tampilan Tab Pendaftaran Member pada Halaman Kasir

---

## 4.1.7 Tab Daily Visitor (Pengunjung Harian)

Tab Daily Visitor digunakan untuk mencatat kunjungan tamu (*non-member*) yang menggunakan fasilitas gym dengan membayar tiket harian. Halaman ini terbagi menjadi dua bagian utama.

**a. Form Pencatatan Kunjungan**
Bagian kiri menampilkan formulir pencatatan yang terdiri dari:
- Pilihan jenis tiket harian (ditampilkan dari daftar paket *daily* yang tersedia di sistem).
- Kolom nama pengunjung (opsional).
- Ringkasan harga yang dipilih.
- Tombol konfirmasi pencatatan kunjungan.

**b. Riwayat Pengunjung Hari Ini**
Bagian kanan menampilkan daftar pengunjung harian yang sudah tercatat hari ini, beserta nama, jenis tiket, harga, dan waktu kunjungan. Terdapat juga ringkasan statistik total pengunjung dan total pendapatan harian.

> **Gambar IV-7** Tampilan Tab *Daily Visitor* pada Halaman Kasir

---

## 4.1.8 Tab Renewal (Perpanjangan Keanggotaan)

Tab Renewal memungkinkan petugas kasir memproses perpanjangan keanggotaan member yang masa aktifnya telah habis atau akan segera berakhir. Tab ini menampilkan lencana merah pada navigasi tab apabila terdapat member yang perlu diperpanjang.

**a. Pencarian Member**
Petugas dapat mencari member melalui dua cara: menginput nomor kartu member secara manual, atau menggunakan pemindai kartu. Sistem kemudian menampilkan informasi lengkap member yang bersangkutan.

**b. Pemilihan Paket Baru**
Setelah member ditemukan, petugas memilih paket keanggotaan baru. Sistem menghitung secara otomatis biaya perpanjangan dan estimasi tanggal kedaluwarsa baru.

**c. Proses Pembayaran**
Petugas memilih metode pembayaran (tunai atau online via Midtrans). Untuk pembayaran tunai, petugas mengkonfirmasi pembayaran secara langsung. Untuk pembayaran online, sistem membuat tautan pembayaran yang dapat dibagikan ke member.

> **Gambar IV-8** Tampilan Tab *Renewal* pada Halaman Kasir

---

## 4.1.9 Tab Pending (Transaksi Tertunda)

Tab Pending digunakan untuk mengelola transaksi yang belum terselesaikan, seperti member yang sudah mendaftar namun belum menyelesaikan pembayaran. Tab ini memiliki lencana berwarna kuning pada navigasi tab untuk menandai keberadaan transaksi *pending*.

Halaman ini menampilkan daftar transaksi yang masih berstatus *pending* beserta nama member, kode transaksi, jumlah tagihan, dan waktu transaksi dibuat. Petugas dapat melakukan tiga aksi untuk setiap transaksi:

1. **Konfirmasi Cash** — Menandai transaksi sebagai lunas dengan metode tunai.
2. **Regenerate Token** — Membuat ulang token pembayaran Midtrans jika token sebelumnya sudah kedaluwarsa.
3. **Batalkan** — Membatalkan transaksi dan mengubah status member kembali ke *inactive*.

> **Gambar IV-9** Tampilan Tab *Pending* pada Halaman Kasir

---

## 4.1.10 Halaman Data Member

Halaman Data Member merupakan pusat pengelolaan seluruh data keanggotaan gym. Halaman ini hanya dapat diakses oleh pengguna dengan izin (*permission*) yang sesuai.

**a. Header dan Tombol Tambah Member**
Bagian atas menampilkan judul "Data Member" beserta deskripsi singkat. Terdapat tombol **Tambah Member** di pojok kanan atas yang mengarahkan ke formulir pendaftaran melalui modul kasir.

**b. Kartu Statistik**
Tiga kartu statistik menampilkan ringkasan data member: total keseluruhan, jumlah member aktif, dan jumlah member *expired*.

**c. Filter dan Pencarian**
Terdapat tiga kontrol filter yang tersusun dalam satu baris:
- **Kolom pencarian** — mencari member berdasarkan nama, email, atau kode member. Pencarian berjalan secara otomatis dengan teknologi *debounce* 500ms.
- **Dropdown status** — menyaring berdasarkan status (semua, aktif, *expired*).
- **Dropdown paket** — menyaring berdasarkan paket keanggotaan.

**d. Tabel Data Member**
Tabel menampilkan daftar member dengan kolom: nomor urut, foto dan nama member, kontak (email dan telepon), paket keanggotaan, status, tanggal kedaluwarsa, dan tombol aksi. Status member ditampilkan dengan lencana berwarna: hijau untuk *Active*, oranye untuk *Expired*. Terdapat fitur pilihan multi-data (*bulk select*) menggunakan *checkbox* untuk penghapusan massal.

**e. Navigasi Halaman**
Bagian bawah tabel menampilkan informasi jumlah data yang ditampilkan dari total keseluruhan, beserta tombol navigasi halaman (*pagination*) ke halaman sebelumnya atau berikutnya.

> **Gambar IV-10** Tampilan Halaman Data Member

---

## 4.1.11 Halaman Tambah Member

Halaman Tambah Member menyediakan formulir lengkap untuk mendaftarkan member baru secara manual oleh administrator. Halaman ini memiliki tata letak tiga kolom pada tampilan *desktop*, dengan dua kolom di kiri untuk informasi utama dan satu kolom di kanan untuk foto dan aksi.

**a. Informasi Pribadi**
Kartu pertama memuat form data pribadi member yang mencakup nama lengkap, alamat email, nomor telepon, jenis kelamin (pilihan radio), dan alamat lengkap (*textarea*).

**b. Detail Keanggotaan**
Kartu kedua memuat form detail keanggotaan yang mencakup jenis member (Umum atau Pelajar/Mahasiswa) dan paket keanggotaan. Ketika paket dipilih, sistem menampilkan ringkasan detail paket meliputi nama paket, durasi, harga, dan estimasi tanggal kedaluwarsa.

**c. Foto Member**
Kartu di kolom kanan memuat area *upload* foto member. Foto yang diunggah akan ditampilkan sebagai pratinjau (*preview*). Foto ini digunakan untuk kartu member digital.

**d. Panel Aksi**
Kartu terakhir menampilkan tombol **Register Member** berwarna oranye dan tombol **Cancel** berwarna putih. Terdapat pula informasi tahapan proses yang akan terjadi setelah pendaftaran berhasil: penyimpanan data, pembuatan kartu member dan kode QR, serta siap cetak.

> **Gambar IV-11** Tampilan Halaman Tambah Member

---

## 4.1.12 Halaman Detail Member

Halaman Detail Member menampilkan seluruh informasi lengkap seorang member dalam satu tampilan terpadu. Halaman ini dapat diakses dari tabel Data Member melalui ikon mata (*view*).

Informasi yang ditampilkan meliputi:
- **Profil Member** — foto, nama, kode member, email, telepon, jenis kelamin, alamat, dan tanggal bergabung.
- **Informasi Keanggotaan** — paket aktif, status, tanggal kedaluwarsa, dan sisa hari masa aktif.
- **Kartu Member Digital** — pratinjau kartu member yang dapat dicetak.
- **Riwayat Transaksi** — daftar transaksi pembayaran yang pernah dilakukan.
- **Riwayat Check-in** — daftar kehadiran member di gym.

Terdapat tombol aksi di bagian atas untuk mengedit data, mencetak kartu member, atau menghapus data member.

> **Gambar IV-12** Tampilan Halaman Detail Member

---

## 4.1.13 Halaman Paket Membership

Halaman Paket Membership digunakan untuk mengelola paket-paket keanggotaan yang ditawarkan oleh gym. Paket-paket ini menjadi referensi utama saat proses pendaftaran dan perpanjangan member.

**a. Header dan Tombol Tambah Paket**
Bagian atas menampilkan ikon paket, judul "Paket Membership", dan deskripsi singkat. Tombol **Tambah Paket** berwarna oranye tersedia di pojok kanan atas.

**b. Kartu Statistik**
Tiga kartu statistik menampilkan jumlah paket aktif, paket nonaktif, dan total member yang menggunakan seluruh paket.

**c. Grid Kartu Paket**
Setiap paket ditampilkan dalam bentuk kartu dengan warna dan ikon berbeda berdasarkan jenisnya:
- **Harian** — biru muda (*sky blue*), ikon petir.
- **Bulanan** — oranye, ikon kalender.
- **3 Bulan** — ungu, ikon kalender.
- **Tahunan** — kuning kecokelatan, ikon tren naik.

Setiap kartu menampilkan nama paket, jenis, harga, durasi akses (dalam hari), jumlah member aktif yang menggunakan paket tersebut, dan fitur-fitur yang tersedia. Terdapat empat tombol aksi di bagian bawah setiap kartu: Detail, Edit, Toggle Aktif/Nonaktif, dan Hapus.

**d. Modal Detail Paket**
Ketika tombol Detail diklik, sistem membuka modal yang menampilkan informasi lengkap paket termasuk harga, durasi, status, jumlah member, dan daftar fitur secara rinci.

> **Gambar IV-13** Tampilan Halaman Paket Membership

---

## 4.1.14 Halaman Laporan Pendapatan

Halaman Laporan Pendapatan menyediakan analisis komprehensif terhadap pendapatan gym dalam suatu periode waktu tertentu. Halaman ini dilengkapi dengan visualisasi data dan fitur ekspor laporan.

**a. Header dan Tombol Ekspor**
Bagian atas menampilkan judul laporan beserta rentang tanggal yang sedang dianalisis. Tersedia tiga tombol ekspor: **Excel**, **PDF**, dan **Refresh** untuk memperbarui data.

**b. Preset Rentang Waktu**
Terdapat tombol-tombol preset untuk memilih rentang waktu dengan cepat, seperti: Hari ini, 7 Hari, 30 Hari, 3 Bulan, dan 1 Tahun.

**c. Panel Filter Lanjutan**
Tombol **Filter** membuka panel yang menyediakan kontrol filter lebih rinci, meliputi: rentang tanggal kustom, tipe transaksi (Registrasi, Perpanjangan, Kunjungan Harian), metode pembayaran (Tunai atau Online), dan status transaksi.

**d. Kartu Statistik**
Lima kartu statistik menampilkan: total pendapatan, rata-rata per transaksi, pendapatan dari registrasi, pendapatan dari perpanjangan, dan pendapatan dari kunjungan harian. Setiap kartu menampilkan persentase kontribusi terhadap total pendapatan dan pertumbuhan dibandingkan periode sebelumnya.

**e. Grafik Analitik**
Terdapat dua grafik yang ditampilkan secara berdampingan:
- ***Bar chart* Tren Pendapatan Harian** — menampilkan tren pendapatan per hari dalam periode yang dipilih.
- ***Pie chart* Metode Pembayaran** — menampilkan komposisi pembayaran berdasarkan metode (tunai dan online).

**f. Tabel Detail Transaksi**
Bagian bawah menampilkan tabel lengkap seluruh transaksi dalam periode yang dipilih, dengan kolom: tanggal, nomor invoice, nama member, tipe transaksi, metode pembayaran, status, dan jumlah. Tabel ini mendukung paginasi untuk data dalam jumlah besar.

> **Gambar IV-14** Tampilan Halaman Laporan Pendapatan

---

## 4.1.15 Halaman Dashboard Member

Halaman Dashboard Member adalah halaman utama yang dilihat oleh member ketika berhasil *login* ke dalam sistem. Halaman ini menampilkan ringkasan informasi keanggotaan secara personal dan hanya dapat diakses oleh pengguna berperan *member*.

**a. Header dan Tombol Perpanjang**
Bagian atas menampilkan judul "Dashboard Member" dan tanggal hari ini. Tombol **Perpanjang Membership** berwarna oranye tersedia di pojok kanan atas untuk memudahkan member melakukan perpanjangan keanggotaan secara mandiri.

**b. Banner Peringatan Expired**
Apabila keanggotaan member sudah kedaluwarsa, sistem menampilkan banner merah di bagian atas halaman yang menginformasikan bahwa keanggotaan telah berakhir dan mengajak member untuk segera memperpanjang.

**c. Seksi Sambutan**
Kartu sambutan menampilkan nama member, status keanggotaan dengan indikator titik berwarna (hijau untuk aktif, merah untuk *expired*, kuning untuk *pending*), dan kode member.

**d. Kartu Statistik Personal**
Empat kartu statistik menampilkan informasi personal member:
- **Sisa Masa Aktif** — jumlah hari tersisa beserta tanggal kedaluwarsa.
- **Paket Saat Ini** — nama paket keanggotaan yang sedang aktif.
- **Total Check-in** — jumlah total kehadiran beserta kehadiran bulan ini.
- **Status Akun** — status keanggotaan (Aktif/Nonaktif).

**e. Konten Utama (Dua Kolom)**
Bagian utama dibagi menjadi dua kolom:
- **Kolom Kiri** — menampilkan *progress bar* masa aktif keanggotaan dan pratinjau kartu member digital beserta tautan unduh PDF.
- **Kolom Kanan** — menampilkan riwayat check-in terakhir dan daftar transaksi terbaru.

> **Gambar IV-15** Tampilan Halaman *Dashboard* Member

---

## 4.1.16 Halaman Profil Member

Halaman Profil Member memungkinkan member untuk melihat dan memperbarui data diri mereka secara mandiri. Halaman ini dapat diakses melalui menu navigasi *member*.

**a. Bagian Foto Profil**
Member dapat mengunggah atau mengganti foto profil dengan melakukan klik pada area foto. Foto yang diunggah akan langsung ditampilkan sebagai pratinjau sebelum disimpan.

**b. Form Informasi Pribadi**
Formulir edit data pribadi mencakup nama lengkap, nomor telepon, jenis kelamin, dan alamat. Email tidak dapat diubah karena berfungsi sebagai identitas unik akun.

**c. Form Ubah Kata Sandi**
Seksi terpisah menyediakan formulir untuk mengubah kata sandi, yang terdiri dari kolom kata sandi saat ini, kata sandi baru, dan konfirmasi kata sandi baru.

**d. Informasi Keanggotaan (Read-Only)**
Bagian ini menampilkan informasi keanggotaan yang hanya bisa dibaca, seperti kode member, paket aktif, tanggal bergabung, dan tanggal kedaluwarsa.

> **Gambar IV-16** Tampilan Halaman Profil Member

---

## 4.1.17 Halaman Perpanjangan Membership (Member)

Halaman Perpanjangan Membership memungkinkan member untuk memperbarui atau memperpanjang masa aktif keanggotaan mereka secara mandiri. Halaman ini dapat diakses melalui tombol perpanjang di *dashboard* atau melalui menu navigasi samping.

**a. Informasi Keanggotaan Saat Ini**
Bagian atas menampilkan informasi terkait status keanggotaan member saat ini, meliputi tipe member (Pelajar atau Umum), paket yang sedang aktif, tanggal kedaluwarsa, dan sisa hari masa aktif.

**b. Pemilihan Paket Perpanjangan**
Member disajikan dengan daftar paket perpanjangan yang tersedia sesuai dengan kategori member. Jika member terdaftar sebagai pelajar, sistem akan menampilkan tab khusus yang merekomendasikan paket pelajar dengan harga khusus, selain tab paket umum. Member memilih paket dengan mengklik salah satu kartu paket yang tersedia.

**c. Ringkasan Transaksi dan Kalkulasi**
Setelah paket dipilih, sistem akan menghitung detail perpanjangan dan menampilkan ringkasan transaksi, termasuk estimasi masa berlaku baru dan total harga paket yang harus dibayar.

**d. Metode Pembayaran**
Member memilih metode pembayaran secara online (Midtrans) yang mencakup Virtual Account, QRIS, dan Kartu. Dengan mengklik tombol "Bayar Sekarang", sistem akan memproses transaksi dan meneruskannya ke halaman *payment gateway*.

> **Gambar IV-17** Tampilan Halaman Perpanjangan Membership

---

## 4.1.18 Halaman Riwayat Transaksi Member

Halaman Riwayat Transaksi Member menampilkan catatan seluruh aktivitas pembayaran dan transaksi yang pernah dilakukan oleh member. Halaman ini dapat diakses melalui menu navigasi member.

**a. Kartu Statistik Transaksi**
Tiga kartu statistik menampilkan ringkasan transaksi: Total Transaksi, Total Pengeluaran (dalam format Rupiah), dan Transaksi Terakhir.

**b. Filter Transaksi**
Member dapat memfilter riwayat transaksi berdasarkan:
- **Status** — menyaring transaksi yang Berhasil, Menunggu, Gagal, Kedaluwarsa, atau Dibatalkan.
- **Periode** — menyaring berdasarkan rentang waktu tertentu seperti Hari Ini, Minggu Ini, atau Bulan Ini.

**c. Tab Transaksi**
Halaman ini menggunakan sistem tab untuk memisahkan:
- **Semua Transaksi** — daftar lengkap seluruh transaksi.
- **Menunggu Pembayaran** — transaksi khusus yang berstatus *pending* dan perlu segera dilunasi.

**d. Tabel Riwayat Transaksi**
Tabel menampilkan detail transaksi meliputi tanggal, kode transaksi, tipe, metode pembayaran, status, dan jumlah total. Member dapat melihat detail transaksi, mengunduh invoice (PDF), atau membatalkan transaksi yang masih *pending*. Untuk pembayaran online (*Midtrans*) yang berstatus *pending*, terdapat tombol "Bayar Sekarang" yang langsung mengarahkan member ke halaman *checkout*. Transaksi yang berstatus gagal, kedaluwarsa, atau dibatalkan juga dapat dihapus secara massal oleh member.

> **Gambar IV-18** Tampilan Halaman Riwayat Transaksi Member

---

## 4.1.19 Halaman Riwayat Check-In Member

Halaman Riwayat Check-In Member menampilkan catatan seluruh kehadiran member di gym secara kronologis. Halaman ini dapat diakses melalui menu navigasi atau dengan mengklik kartu statistik Total Check-in di *dashboard* member.

Halaman ini menampilkan tabel riwayat check-in yang mencakup: tanggal dan waktu check-in, serta metode check-in (melalui scan kartu atau manual oleh petugas). Informasi statistik di bagian atas menampilkan total check-in sepanjang waktu dan jumlah check-in bulan ini.

> **Gambar IV-19** Tampilan Halaman Riwayat Check-In Member

---

## 4.1.20 Halaman Jadwal Latihan (Workout Scheduling)

Halaman Jadwal Latihan merupakan fitur unggulan sistem yang menggunakan metode *Forward Chaining* untuk menghasilkan rekomendasi program latihan personal secara otomatis berdasarkan kondisi dan tujuan latihan member.

**a. Form Pengisian Kondisi Latihan**
Member mengisi formulir yang mencakup: tujuan latihan (menurunkan berat badan, menambah massa otot, menjaga kebugaran), tingkat kebugaran saat ini (pemula, menengah, mahir), ketersediaan waktu latihan per minggu, serta kondisi fisik khusus yang perlu diperhatikan.

**b. Hasil Rekomendasi Program**
Berdasarkan input member, *engine forward chaining* memproses aturan-aturan yang telah didefinisikan dan menghasilkan program latihan yang dipersonalisasi. Program mencakup jenis latihan, durasi, intensitas, dan frekuensi latihan per minggu.

**c. Daftar Latihan dan Pelacakan Progress**
Setiap sesi latihan ditampilkan dengan detail gerakan, set, repetisi, dan durasi. Member dapat menandai sesi latihan sebagai selesai (*mark done*) atau melewatinya (*skip*), sehingga sistem dapat melacak konsistensi latihan.

> **Gambar IV-20** Tampilan Halaman Jadwal Latihan Member

---

## 4.1.21 Halaman Manajemen Pengguna (User Management)

Halaman Manajemen Pengguna tersedia khusus untuk *super-admin* dan admin dengan izin khusus untuk mengelola akun pengguna sistem (bukan member). Pengguna yang dimaksud mencakup kasir, admin, dan staf lainnya.

**a. Tabel Daftar Pengguna**
Tabel menampilkan seluruh pengguna sistem beserta kolom: nama, email, peran (*role*), status, dan tanggal dibuat. Tersedia tombol aksi untuk melihat detail, mengedit, mengatur ulang kata sandi, dan menghapus pengguna.

**b. Formulir Tambah/Edit Pengguna**
Formulir mencakup nama, email, kata sandi (untuk pengguna baru), dan pemilihan peran. Peran yang tersedia antara lain: *super-admin*, *admin*, dan *kasir*.

**c. Fitur Aksi Massal**
Tersedia fitur *bulk action* untuk melakukan tindakan sekaligus terhadap beberapa pengguna yang dipilih, seperti menonaktifkan atau menghapus akun.

> **Gambar IV-21** Tampilan Halaman Manajemen Pengguna

---

## 4.1.22 Halaman Manajemen Akses (Admin)

Halaman Manajemen Akses digunakan oleh *super-admin* untuk mengatur *permissions* (hak akses) dari setiap *role* atau peran pengguna yang ada dalam sistem (seperti admin dan kasir).

**a. Daftar Peran (Roles)**
Sistem menampilkan kartu untuk setiap peran pengguna. Pada tiap kartu terdapat informasi jumlah *permission* yang aktif dari total keseluruhan *permission*.

**b. Pengaturan Permission**
Hak akses dikelompokkan berdasarkan modul, seperti Member, Kasir, Pembayaran, Paket, Laporan, dan Pengaturan. Terdapat fitur "Aktifkan Semua" atau "Nonaktifkan Semua" untuk tiap modul. Admin dapat menghidupkan (*toggle on*) atau mematikan (*toggle off*) setiap *permission* secara spesifik sesuai kebutuhan.

**c. Hak Akses Super Admin**
Sistem menampilkan informasi khusus untuk *super-admin* yang menyatakan bahwa peran ini memiliki akses penuh terhadap seluruh fitur dan *permission*-nya tidak dapat dibatasi.

> **Gambar IV-22** Tampilan Halaman Manajemen Akses

---

## 4.1.23 Halaman Log Aktivitas

Halaman Log Aktivitas menampilkan catatan lengkap seluruh aktivitas yang dilakukan oleh semua pengguna di dalam sistem. Fitur ini penting untuk keperluan audit dan pemantauan keamanan sistem.

Setiap entri log mencakup: nama pengguna yang melakukan aksi, jenis aksi yang dilakukan (misalnya: *login*, tambah member, ubah paket, hapus transaksi), waktu kejadian, dan detail perubahan yang dilakukan. Tersedia filter berdasarkan nama pengguna, jenis aksi, dan rentang tanggal untuk memudahkan pencarian log tertentu.

> **Gambar IV-23** Tampilan Halaman Log Aktivitas

---

## 4.1.24 Halaman Riwayat Pembayaran (Admin)

Halaman Riwayat Pembayaran merupakan modul khusus yang menyajikan rekap seluruh transaksi keuangan yang pernah terjadi di dalam sistem, baik yang berstatus selesai, tertunda, gagal, maupun dibatalkan. Halaman ini hanya dapat diakses oleh pengguna dengan izin admin dan berfungsi sebagai pusat audit transaksi pembayaran.

**a. Header dan Tombol Refresh**
Bagian atas menampilkan judul "Riwayat Pembayaran" beserta deskripsi singkat "Pantau seluruh transaksi pembayaran member". Tombol *Refresh* tersedia di pojok kanan untuk memperbarui data secara manual.

**b. Kartu Statistik Transaksi**
Lima kartu statistik memberikan gambaran umum kondisi transaksi secara keseluruhan, yaitu:
- **Total Transaksi** — jumlah keseluruhan transaksi yang tercatat.
- **Completed** — jumlah transaksi yang telah selesai (berwarna hijau).
- **Pending** — jumlah transaksi yang masih menunggu pembayaran (berwarna kuning).
- **Failed** — jumlah transaksi yang gagal (berwarna merah).
- **Total Pendapatan** — akumulasi pendapatan dari seluruh transaksi *completed*, ditampilkan dalam format Rupiah (berwarna oranye).

**c. Bar Pencarian dan Tombol Filter**
Terdapat kolom pencarian yang memungkinkan admin mencari berdasarkan nomor invoice atau nama member. Pencarian dapat dijalankan dengan menekan tombol **Cari** atau tombol Enter. Tombol **Filter** membuka panel filter lanjutan yang dapat dikembangkan atau disembunyikan.

**d. Panel Filter Lanjutan**
Panel filter menampilkan empat kontrol penyaringan dalam satu baris, yaitu: Status (Completed, Pending, Failed, Cancelled), Tipe Transaksi (Registrasi, Perpanjangan, Kunjungan Harian, Personal Training), Metode Pembayaran (Tunai atau Online/Midtrans), dan Rentang Tanggal (*date range*). Setelah filter dipilih, tombol **Terapkan** mengirimkan parameter pencarian ke server. Tombol **Reset** menghapus semua filter aktif. Ketika terdapat filter aktif, tombol Filter berubah menjadi warna utama (*primary*) dan menampilkan tanda seru (!) sebagai indikator.

**e. Tabel Riwayat Transaksi**
Tabel utama menampilkan data transaksi dengan kolom: *checkbox* seleksi, nomor invoice (format *monospace*), nama dan kode member, tipe transaksi, nama paket, tanggal transaksi, jumlah pembayaran, metode pembayaran, status, dan kolom aksi. Status transaksi ditampilkan menggunakan lencana berwarna yang konsisten: hijau untuk *Completed*, kuning untuk *Pending*, merah untuk *Failed*, dan abu-abu untuk *Cancelled*.

**f. Fitur Aksi Per Baris**
Setiap baris transaksi memiliki tombol aksi berbentuk tiga titik (⋯) yang membuka *dropdown menu* berisi pilihan:
- **Lihat Detail** — mengarahkan ke halaman detail transaksi.
- **Ubah Status ke:** — opsi untuk mengubah status transaksi ke salah satu dari empat status yang tersedia (selain status saat ini).
- **Hapus Transaksi** — menghapus catatan transaksi dengan konfirmasi terlebih dahulu.

**g. Fitur Pilihan Massal (Bulk Select)**
Admin dapat memilih beberapa transaksi sekaligus menggunakan *checkbox* di kolom pertama. Ketika terdapat transaksi yang dipilih, bilah atas tabel berubah menampilkan jumlah data yang dipilih dan tombol **Hapus yang Dipilih** berwarna merah, sehingga penghapusan data dalam jumlah besar dapat dilakukan sekaligus.

**h. Navigasi Halaman**
Tabel mendukung paginasi untuk menangani data transaksi dalam jumlah besar. Bilah bawah menampilkan informasi halaman saat ini dari total halaman, beserta tombol navigasi ke halaman sebelumnya dan berikutnya.

> **Gambar IV-24** Tampilan Halaman Riwayat Pembayaran (Admin)

---

## 4.1.24a Halaman Detail Transaksi

Halaman Detail Transaksi dapat diakses dari menu aksi pada tabel Riwayat Pembayaran maupun tabel Transaksi Member. Halaman ini menampilkan informasi lengkap satu transaksi secara rinci dalam tata letak tiga kolom.

**Kolom Kiri (utama)** memuat tiga kartu informasi:
- **Informasi Transaksi** — nomor invoice, status, tipe transaksi, metode pembayaran, tanggal dibuat, tanggal lunas (*paid at*, jika tersedia), dan total jumlah pembayaran yang ditampilkan menonjol dalam warna hijau.
- **Informasi Member** — nama, kode member, email, dan nomor telepon member yang bersangkutan.
- **Informasi Paket Keanggotaan** — nama paket, harga, dan durasi (dalam hari).

**Kolom Kanan** memuat kartu aksi yang tersedia sesuai status transaksi:
- Tombol *Print Invoice* dan *Download PDF* selalu tersedia.
- Khusus untuk transaksi berstatus *pending* (di sisi Admin), terdapat tiga tombol tambahan: **Mark as Success** (hijau), **Mark as Failed** (merah), dan **Mark as Cancelled** (putih).
- Khusus untuk transaksi berstatus *pending* (di sisi Member, metode pembayaran online), terdapat tombol **Bayar Sekarang** untuk meneruskan ke *payment gateway*.

Terdapat pula kartu **Audit** di bagian bawah kolom kanan yang menampilkan nama pengguna yang membuat transaksi tersebut.

> **Gambar IV-24a** Tampilan Halaman Detail Transaksi

---

## 4.1.25 Halaman Pengaturan (Settings)

Halaman Pengaturan menyediakan pusat konfigurasi akun pengguna yang dapat diakses oleh semua peran, termasuk admin dan member. Halaman ini menggunakan layout dua kolom: kolom kiri menampilkan menu navigasi pengaturan, sedangkan kolom kanan menampilkan konten pengaturan yang dipilih. Terdapat lima sub-halaman pengaturan yang dapat diakses melalui navigasi sidebar.

**a. Profile Settings (Pengaturan Profil)**
Sub-halaman ini memungkinkan pengguna memperbarui informasi identitas akun, yaitu nama lengkap dan alamat email. Terdapat validasi email dengan fitur *resend verification link* bagi pengguna yang belum memverifikasi alamat email. Tombol **Save** menyimpan perubahan dan menampilkan pesan konfirmasi "Saved" yang muncul sesaat setelah penyimpanan berhasil. Terdapat juga bagian **Delete Account** di bagian bawah yang memungkinkan pengguna menghapus akun secara permanen disertai konfirmasi kata sandi.

**b. Password Settings (Pengaturan Kata Sandi)**
Sub-halaman ini menyediakan formulir penggantian kata sandi yang terdiri dari tiga kolom input: *Current password* (kata sandi saat ini), *New password* (kata sandi baru), dan *Confirm password* (konfirmasi kata sandi baru). Validasi dilakukan di sisi server untuk memastikan kata sandi baru memenuhi standar keamanan minimum. Setelah berhasil disimpan, kolom kata sandi dikosongkan secara otomatis (*reset on success*) dan pesan "Saved" ditampilkan.

**c. Appearance Settings (Pengaturan Tampilan)**
Sub-halaman ini memungkinkan pengguna memilih tema tampilan antarmuka aplikasi. Pilihan yang tersedia mencakup tiga mode: **Light** (terang), **Dark** (gelap), dan **System** (mengikuti pengaturan sistem operasi perangkat pengguna). Perubahan tema diterapkan secara langsung (*real-time*) tanpa perlu menyimpan ulang, sehingga pengguna dapat melihat pratinjau tampilan sebelum memutuskan pilihan akhir.

**d. Two-Factor Authentication (Autentikasi Dua Faktor)**
Sub-halaman ini menyediakan pengaturan keamanan tambahan melalui mekanisme autentikasi dua faktor (*2FA*). Pengguna dapat mengaktifkan atau menonaktifkan fitur 2FA pada akun mereka. Ketika diaktifkan, sistem akan meminta kode verifikasi tambahan setiap kali pengguna melakukan *login* dari perangkat yang belum dikenal. Fitur ini meningkatkan keamanan akun secara signifikan, terutama untuk akun dengan peran admin atau *super-admin*.

**e. Kartu Member (Khusus Member)**
Sub-halaman ini secara eksklusif ditampilkan hanya untuk pengguna yang masuk sebagai member. Bagian ini memungkinkan member untuk melihat pratinjau kartu keanggotaan digital mereka, yang berisi nama, foto, ID member, dan kode QR yang digunakan untuk melakukan check-in di gym.

> **Gambar IV-25** Tampilan Halaman Pengaturan

---

## 4.2 Pengujian Sistem

Pengujian sistem dilakukan untuk memastikan seluruh fungsionalitas yang dibangun berjalan sesuai dengan kebutuhan yang telah ditetapkan. Pengujian menggunakan metode *black-box testing* yang berfokus pada hasil keluaran sistem berdasarkan masukan yang diberikan, tanpa memperhatikan struktur internal kode program.

### 4.2.1 Hasil Pengujian *Black-Box*

Tabel berikut menyajikan rangkuman hasil pengujian pada fungsi-fungsi utama sistem:

| No | Fungsi yang Diuji | Masukan | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| 1 | Login dengan kredensial valid | Email & password benar | Masuk ke *dashboard* | ✅ Berhasil |
| 2 | Login dengan kredensial tidak valid | Email/password salah | Pesan kesalahan ditampilkan | ✅ Berhasil |
| 3 | Pendaftaran member baru | Data lengkap + paket valid | Member terdaftar, transaksi dibuat | ✅ Berhasil |
| 4 | Scan kartu member aktif | Nomor kartu valid | Data member tampil, check-in berhasil | ✅ Berhasil |
| 5 | Scan kartu member expired | Nomor kartu expired | Peringatan expired, opsi renewal muncul | ✅ Berhasil |
| 6 | Pencatatan pengunjung harian | Pilih tiket + nama pengunjung | Kunjungan tercatat, receipt dihasilkan | ✅ Berhasil |
| 7 | Perpanjangan keanggotaan (cash) | Data member + paket baru | Status member diperbarui, transaksi selesai | ✅ Berhasil |
| 8 | Pembayaran via Midtrans | Pilih metode online | Snap payment page terbuka | ✅ Berhasil |
| 9 | Filter data member | Keyword pencarian | Hasil sesuai filter ditampilkan | ✅ Berhasil |
| 10 | Ekspor laporan pendapatan | Pilih format Excel/PDF | File laporan berhasil diunduh | ✅ Berhasil |
| 11 | Tambah paket membership | Data paket lengkap | Paket tersimpan dan muncul di daftar | ✅ Berhasil |
| 12 | Toggle aktif/nonaktif paket | Klik tombol toggle | Status paket berubah | ✅ Berhasil |
| 13 | Rekomendasi jadwal latihan | Isi form kondisi fisik | Program latihan personal dihasilkan | ✅ Berhasil |
| 14 | Update profil member | Ubah data + simpan | Data diperbarui di database | ✅ Berhasil |
| 15 | Konfirmasi transaksi pending | Klik konfirmasi cash | Status transaksi berubah ke *completed* | ✅ Berhasil |
| 16 | Filter riwayat pembayaran | Pilih status + tipe + rentang tanggal | Tabel menampilkan data sesuai filter | ✅ Berhasil |
| 17 | Ubah status transaksi dari dropdown | Pilih status baru via menu aksi | Status transaksi diperbarui di database | ✅ Berhasil |
| 18 | Bulk delete transaksi | Pilih beberapa transaksi, klik hapus | Semua transaksi terpilih terhapus | ✅ Berhasil |
| 19 | Ubah tema tampilan (Appearance) | Pilih mode Dark/Light/System | Tema antarmuka berubah secara langsung | ✅ Berhasil |
| 20 | Ganti kata sandi (Password Settings) | Isi current + new + confirm password | Kata sandi diperbarui, form direset | ✅ Berhasil |

Berdasarkan hasil pengujian *black-box*, seluruh fungsi utama sistem telah berjalan sesuai dengan keluaran yang diharapkan. Tidak ditemukan kegagalan pada fungsi-fungsi kritis, sehingga sistem dinyatakan layak untuk diimplementasikan.

---

*Catatan: Setiap referensi gambar (Gambar IV-1 hingga Gambar IV-25) perlu dilengkapi dengan tangkapan layar (*screenshot*) aktual dari sistem yang berjalan.*
