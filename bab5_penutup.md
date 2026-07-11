# BAB V
# PENUTUP

## 5.1 Kesimpulan

Berdasarkan hasil penelitian, pengembangan, implementasi, dan pengujian yang telah dilaksanakan, dapat ditarik kesimpulan sebagai berikut.

Sistem Informasi Manajemen Fitness (SI-BG) berhasil dibangun menggunakan metode penelitian *Research and Development* (R&D) model 4D (*Define, Design, Develop, Disseminate*) dengan metodologi pengembangan Agile Development secara iteratif dalam 4 (empat) iterasi berdurasi dua minggu atau delapan minggu secara keseluruhan. Sistem dikembangkan berbasis web menggunakan framework Laravel sebagai *back-end*, React dengan Inertia.js sebagai *front-end*, dan MySQL sebagai basis data.

Seluruh 25 kebutuhan fungsional (KF-01 s.d. KF-25) berhasil diimplementasikan, mencakup modul autentikasi dan hak akses berbasis peran (RBAC), modul manajemen member, modul kasir dan transaksi, modul laporan dan dashboard statistik, serta modul administrasi sistem. Sistem mendukung tiga peran pengguna utama, yaitu Admin, Kasir, dan Member, dengan hak akses yang dibatasi sesuai perannya masing-masing.

Hasil pengujian *black-box* yang dilakukan terhadap seluruh modul fungsional sistem menunjukkan tingkat keberhasilan 100% dari total 45 kasus uji yang mencakup modul autentikasi, manajemen member, kasir dan transaksi, laporan dan dashboard, serta administrasi. Tidak ditemukan kegagalan pada seluruh skenario pengujian, sehingga sistem dinyatakan layak diimplementasikan di lingkungan fitness center yang sesungguhnya. Selain itu, seluruh 10 kebutuhan non-fungsional (KNF-01 s.d. KNF-10) juga berhasil dipenuhi, meliputi aspek keamanan (enkripsi bcrypt, kontrol sesi, Two-Factor Authentication), performa (waktu muat halaman < 2 detik, respons scan QR < 1,5 detik), *usability* (antarmuka responsif dan pesan kesalahan informatif), serta aspek ketersediaan, kompatibilitas, skalabilitas, dan kemudahan pemeliharaan.

Metodologi Agile Development terbukti efektif diterapkan dalam penelitian pengembangan sistem informasi secara individual. Total 118 *Story Point* yang direncanakan berhasil diselesaikan 100% tanpa keterlambatan dalam waktu delapan minggu, dengan rata-rata penyelesaian 29,75 *Story Point* per iterasi. Pendekatan iteratif memungkinkan pengujian dilakukan sejak dini di setiap akhir iterasi sehingga risiko kegagalan dapat diminimalkan dan penyesuaian terhadap kebutuhan dapat dilakukan secara fleksibel selama proses pengembangan berlangsung.

---

## 5.2 Saran

Berdasarkan hasil penelitian dan keterbatasan yang ditemukan, terdapat beberapa saran yang diajukan untuk perbaikan dan pengembangan lebih lanjut:

### 5.2.1 Saran Praktis (untuk Pengelola Fitness Center XYZ)

1. **Melakukan pelatihan (*training*) kepada seluruh staf** sebelum sistem diimplementasikan secara penuh, khususnya untuk petugas kasir yang akan menggunakan fitur scan QR Code, proses pembayaran, dan pengelolaan transaksi *pending*.

2. **Memastikan ketersediaan infrastruktur pendukung** yang memadai, seperti koneksi internet yang stabil (minimal 10 Mbps), perangkat komputer dengan kamera untuk fitur scan QR, dan server hosting yang handal untuk menjamin *uptime* sistem selama jam operasional.

3. **Melakukan pencadangan data (*backup*) secara rutin** setidaknya setiap hari untuk mencegah kehilangan data transaksi dan keanggotaan yang bersifat kritis.

4. **Memanfaatkan fitur laporan pendapatan dan dashboard statistik** secara maksimal untuk pengambilan keputusan bisnis, seperti menentukan paket keanggotaan yang paling diminati, memantau tren pendapatan, dan mengidentifikasi waktu puncak kunjungan member.

### 5.2.2 Saran Akademis (untuk Penelitian Selanjutnya)

1. **Pengembangan fitur notifikasi otomatis** — Penelitian selanjutnya dapat menambahkan fitur pengiriman notifikasi otomatis melalui WhatsApp atau email kepada member yang masa keanggotaannya akan segera berakhir (misalnya H-7 dan H-3 sebelum tanggal kedaluwarsa), sehingga *renewal* dapat dilakukan lebih proaktif.

2. **Pengembangan aplikasi mobile native** — Sistem dapat dikembangkan lebih lanjut dengan membangun aplikasi mobile berbasis Android dan/atau iOS untuk memberikan kemudahan akses bagi member dalam memantau keanggotaan, melakukan perpanjangan, dan mengakses jadwal latihan dari perangkat *smartphone*.

3. **Perluasan basis pengetahuan *Forward Chaining*** — Penelitian selanjutnya dapat mengembangkan fitur rekomendasi jadwal latihan dengan memperkaya basis pengetahuan (*knowledge base*) menggunakan data dari literatur ilmiah kebugaran, atau menggabungkan metode *Forward Chaining* dengan algoritma *Machine Learning* untuk menghasilkan rekomendasi yang lebih adaptif berdasarkan histori latihan member.

4. **Pengujian performa dengan *load testing*** — Penelitian selanjutnya disarankan untuk melakukan pengujian beban (*load testing*) pada lingkungan produksi dengan mensimulasikan jumlah pengguna aktif yang besar secara bersamaan, untuk memastikan performa sistem tetap memadai pada kondisi penggunaan nyata di lapangan.

5. **Penambahan integrasi *payment gateway*** — Sistem dapat diperluas dengan mendukung lebih banyak metode pembayaran digital seperti GoPay, OVO, Dana, atau LinkAja, untuk meningkatkan fleksibilitas pembayaran bagi member dan menyesuaikan dengan kebiasaan transaksi digital masyarakat.

6. **Penelitian dengan pendekatan *User Acceptance Testing* (UAT)** — Penelitian lanjutan dapat melakukan pengujian penerimaan pengguna (*User Acceptance Testing*/UAT) secara formal dengan melibatkan pengguna nyata (admin, kasir, dan member) menggunakan instrumen kuesioner terstandar seperti **System Usability Scale (SUS)** untuk mengukur tingkat kepuasan dan kemudahan penggunaan sistem secara lebih objektif.

---

*Dokumen ini merupakan BAB V — Penutup dari Skripsi Sistem Informasi Manajemen Fitness (SI-BG).*
