# Panduan Pengguna Warcoffe 13

Panduan ini dibuat untuk **pemilik Warcoffe 13** yang memakai aplikasi sehari-hari. Tidak perlu memahami istilah teknis untuk mengikuti panduan ini. Saat ini aplikasi hanya memiliki akun pemilik; belum ada akun staf terpisah.

> **Untuk developer/operator:** lihat [README utama](../README.md), [Menjalankan Proyek](MENJALANKAN_PROYEK.md), dan [Panduan Deployment](DEPLOYMENT.md).

---

## Daftar Isi

1. [Tentang Aplikasi](#1-tentang-aplikasi)
2. [Sebelum Mulai](#2-sebelum-mulai)
3. [Login dan Logout](#3-login-dan-logout)
4. [Mengenal Halaman Aplikasi](#4-mengenal-halaman-aplikasi)
5. [Dashboard](#5-dashboard)
6. [Kasir (POS)](#6-kasir-pos)
7. [Riwayat Transaksi](#7-riwayat-transaksi)
8. [Manajemen Menu](#8-manajemen-menu)
9. [Manajemen Stok](#9-manajemen-stok)
10. [Pengeluaran](#10-pengeluaran)
11. [Laporan Bulanan](#11-laporan-bulanan)
12. [AI Assistant](#12-ai-assistant)
13. [Audit Log](#13-audit-log)
14. [Mode Penyimpanan Data](#14-mode-penyimpanan-data)
15. [Alur Harian yang Disarankan](#15-alur-harian-yang-disarankan)
16. [FAQ & Troubleshooting](#16-faq--troubleshooting)
17. [Glosarium](#17-glosarium)
18. [Tips Keamanan](#18-tips-keamanan)

---

## 1. Tentang Aplikasi

Warcoffe 13 Management System membantu pemilik warung untuk:

- mencatat penjualan harian lewat kasir (POS),
- mencatat pengeluaran operasional,
- mengelola daftar menu, harga, dan varian suhu,
- memantau stok sederhana dan peringatan stok menipis,
- melihat rekap pemasukan, pengeluaran, dan selisih bersih per periode,
- mengekspor laporan ke **CSV, Excel, atau PDF**,
- memakai AI untuk mengubah kalimat sehari-hari menjadi **draft transaksi**,
- bertanya tentang kondisi bisnis lewat **chat AI**,
- melihat riwayat aktivitas perubahan data.

Aplikasi ini **bukan** laporan akuntansi formal. Angka yang tampil dihitung dari transaksi dan pengeluaran yang benar-benar dicatat. Istilah “selisih bersih” berarti pemasukan dikurangi pengeluaran, bukan laba akuntansi.

---

## 2. Sebelum Mulai

Yang perlu disiapkan:

- **Akun pemilik** (email dan password) dari admin sistem.
- Browser modern: Chrome, Edge, Firefox, atau Safari versi terbaru.
- Koneksi internet.
- Untuk mencetak struk: printer atau opsi **Save as PDF** di browser.

Hal yang perlu diketahui:

- Aplikasi ini **khusus pemilik**; belum ada akun staf terpisah.
- Tidak ada menu registrasi publik. Akun dibuat oleh admin melalui Supabase.
- Data bisa tersimpan di database pusat (Supabase) atau hanya di browser (mode lokal). Lihat [bagian 14](#14-mode-penyimpanan-data).
- Agar bisa login, aplikasi **harus sudah dikonfigurasi** dengan Supabase Auth. Tanpa konfigurasi, halaman login hanya menampilkan panduan dan tidak mengizinkan akses.

---

## 3. Login dan Logout

### Login

1. Buka alamat aplikasi.
2. Masukkan **email pemilik** dan **password**.
3. Klik **Masuk**.
4. Jika berhasil, Anda diarahkan ke **Dashboard**.

Jika muncul pesan:

| Pesan | Arti | Tindakan |
|---|---|---|
| **“Email atau kata sandi salah”** | Kredensial tidak cocok | Periksa email/password; minta admin reset jika lupa |
| **“Konfigurasi Supabase Auth belum tersedia”** | Aplikasi belum dihubungkan ke Supabase | Hubungi admin |
| **“Alamat email pemilik belum dikonfirmasi”** | Akun belum dikonfirmasi | Hubungi admin untuk konfirmasi |
| **“Terlalu banyak percobaan masuk”** | Rate limit Supabase | Tunggu beberapa saat, lalu coba lagi |
| **“Sesi login Anda telah berakhir”** | Sesi kedaluwarsa | Masuk kembali |

### Logout

Klik tombol **Keluar** di sidebar atau menu. Selalu logout jika memakai komputer/browser bersama.

---

## 4. Mengenal Halaman Aplikasi

| Halaman | Fungsi utama |
|---|---|
| **Dashboard** | Ringkasan penjualan, pemasukan, pengeluaran, selisih, grafik, menu terlaris, stok menipis |
| **Kasir (POS)** | Mencatat penjualan dan mencetak struk |
| **Riwayat Transaksi** | Melihat, mencari, mengedit, dan menghapus transaksi |
| **Manajemen Menu** | Mengelola katalog menu, kategori, harga, dan status |
| **Manajemen Stok** | Mencatat stok awal/masuk/keluar/opname dan batas minimum |
| **Pengeluaran** | Mencatat biaya operasional |
| **Laporan Bulanan** | Rekap periode dan ekspor CSV/Excel/PDF |
| **AI Assistant** | Chat bisnis dan draft transaksi dari kalimat |
| **Audit Log** | Riwayat perubahan data |

Di sidebar juga muncul **peringatan stok menipis** jika ada produk aktif pada atau di bawah batas minimum (default 5 jika ambang belum diisi).

---

## 5. Dashboard

Dashboard memberi gambaran cepat kondisi warung.

### Filter periode

Di kanan atas tersedia pilihan:

- **Hari** - pilih satu tanggal.
- **Minggu** - pilih tanggal; sistem menghitung minggu yang memuat tanggal tersebut.
- **Bulan** - pilih bulan.
- **Rentang** - pilih tanggal mulai dan tanggal akhir.

Filter ini memengaruhi kartu pemasukan, pengeluaran, selisih, jumlah transaksi, grafik, menu terlaris, dan status data demo. Kartu **Penjualan Hari Ini** selalu memakai tanggal hari ini.

### Kartu ringkasan

| Kartu | Arti |
|---|---|
| **Penjualan Hari Ini** | Total penjualan pada tanggal hari ini |
| **Pemasukan (periode)** | Total penjualan pada periode terpilih |
| **Pengeluaran (periode)** | Total pengeluaran pada periode terpilih |
| **Selisih Bersih** | Pemasukan − pengeluaran (bukan laba akuntansi formal) |
| **Jumlah Transaksi** | Banyaknya transaksi penjualan pada periode |

### Grafik dan daftar

- **Grafik tren** - perbandingan pemasukan dan pengeluaran per hari.
- **Menu terlaris** - menu yang paling banyak terjual.
- **Peringatan stok menipis** - produk aktif dengan stok pada atau di bawah batas minimum.

Jika periode memuat data demo, muncul label **“MENGANDUNG DATA DEMO / UJI”**. Data demo bisa disembunyikan di halaman Laporan.

---

## 6. Kasir (POS)

Gunakan halaman **Kasir (POS)** saat melayani pembeli.

### Langkah mencatat penjualan

1. Cari menu lewat kolom pencarian atau filter kategori.
2. Klik menu yang dibeli.
3. Pilih varian suhu jika tersedia:
   - **Panas**
   - **Dingin**
   - **Standar** (jika menu tidak memakai varian suhu)
4. Atur jumlah item di keranjang.
5. Isi **Catatan Pesanan / Pelanggan** jika perlu (opsional).
6. Pilih metode pembayaran:
   - **TUNAI**
   - **QRIS**
   - **TRANSFER**
7. Jika tunai, isi **uang dibayar**. Aplikasi menghitung kembalian otomatis.
8. Klik tombol konfirmasi.
9. Periksa kembali **modal konfirmasi penjualan**.
10. Setelah disimpan, struk pembayaran muncul dan bisa dicetak.

### Hal penting

- Penjualan **tidak akan tersimpan** sebelum Anda menyetujui modal konfirmasi.
- Untuk QRIS/TRANSFER, isi nominal yang dibayar sesuai nilai transaksi.
- Pastikan jumlah, varian, dan metode pembayaran benar sebelum menyimpan.
- Struk bisa dicetak dengan tombol **Cetak** atau disimpan sebagai PDF lewat dialog print browser.
- Stok **tidak berkurang otomatis** dari penjualan. Catat stok keluar secara manual di halaman **Stok** jika ingin memantau pemakaian.

---

## 7. Riwayat Transaksi

Halaman **Riwayat Transaksi** menampilkan gabungan:

- transaksi penjualan dari POS,
- transaksi pengeluaran operasional.

### Yang bisa dilakukan

- Filter **periode** (Hari, Minggu, Bulan, Rentang).
- Filter **jenis transaksi** (semua, penjualan, pengeluaran).
- Filter **kategori**.
- Cari berdasarkan kata kunci.
- Lihat detail struk.
- **Edit** transaksi penjualan atau pengeluaran.
- **Hapus** transaksi dengan dialog konfirmasi.

Setelah edit atau hapus, Dashboard dan Laporan Bulanan ikut diperbarui.

> **Berhati-hatilah saat menghapus transaksi.** Data yang dihapus tidak bisa dikembalikan dari aplikasi. Ekspor laporan terlebih dahulu jika perlu arsip.

### Mengedit penjualan

1. Klik **Edit** pada transaksi penjualan.
2. Ubah tanggal, item, jumlah, metode pembayaran, uang dibayar, atau catatan.
3. Simpan.
4. Periksa kembali total dan kembalian.

### Mengedit pengeluaran

1. Klik **Edit** pada transaksi pengeluaran.
2. Ubah tanggal, deskripsi, kategori, nominal, atau catatan.
3. Simpan.

---

## 8. Manajemen Menu

Halaman **Manajemen Menu** berisi katalog menu Warcoffe 13.

### Isi katalog awal

- **57 item menu resmi**:
  - 20 Minuman Kemasan,
  - 23 Minuman Racikan / Sachet,
  - 14 Makanan.
- **3 kategori awal**: Minuman Kemasan, Minuman Racikan / Sachet, Makanan.

### Yang bisa dilakukan

- Tambah, edit, dan hapus item menu.
- Tambah, edit, dan hapus kategori.
- Atur harga dalam Rupiah (bilangan bulat, tanpa desimal).
- Atur mode suhu:
  - **NONE** - tidak memakai varian suhu.
  - **HOT_ONLY** - hanya panas.
  - **HOT_COLD** - tersedia panas dan dingin dengan harga masing-masing.
  - **UNSPECIFIED** - varian suhu belum jelas; harga tetap tercatat.
- Aktifkan/nonaktifkan menu.
- **Reset 57 Seed Awal** untuk mengembalikan tampilan katalog ke daftar resmi.

> **Catatan tentang Reset 57 Seed Awal:** tombol ini mengembalikan katalog pada sesi yang sedang berjalan. Pada mode Supabase, perubahan reset **belum tentu tersimpan permanen** ke database. Untuk mengembalikan katalog secara permanen, jalankan ulang [`supabase/seed.sql`](../supabase/seed.sql) melalui SQL Editor atau `npm run seed`. Tombol ini tetap berguna untuk kembali cepat ke tampilan awal saat menguji aplikasi.

### Saran

- Nonaktifkan menu yang sedang habis, jangan langsung hapus, agar riwayat transaksi lama tetap terbaca.
- Periksa harga setelah mengubah menu.
- Kategori yang masih memiliki item tidak bisa dihapus; pindahkan atau hapus itemnya terlebih dahulu.

---

## 9. Manajemen Stok

Halaman **Stok** membantu memantau jumlah fisik produk.

### Jenis pencatatan

| Jenis | Arti |
|---|---|
| **Stok Awal** | Menetapkan jumlah stok fisik pertama kali. |
| **Stok Masuk** | Menambah stok karena pembelian/restock. |
| **Stok Keluar** | Mengurangi stok karena pemakaian/penjualan. |
| **Penyesuaian Opname** | Mengganti total stok dengan hasil hitung fisik terbaru. |

### Fitur lain

- **Batas minimum stok** per item.
- **Riwayat pergerakan stok** beserta alasan dan catatan.
- **Peringatan stok menipis** di Dashboard dan sidebar.
- Satuan stok (mis. pcs, botol, sachet, porsi) sesuai item.

### Hal penting

- Stok awal sengaja dibiarkan **kosong** sampai pemilik mengisi jumlah fisik.
- Stok tidak otomatis berkurang saat transaksi POS. Catat stok keluar secara manual.
- Lakukan opname berkala agar angka stok sesuai kondisi warung.
- Jika stok sudah pernah diisi, gunakan **Stok Masuk/Keluar** atau **Opname**, bukan “Stok Awal” lagi.

---

## 10. Pengeluaran

Halaman **Pengeluaran** dipakai untuk mencatat biaya operasional.

### Langkah

1. Klik **Tambah Pengeluaran Baru**.
2. Isi tanggal, deskripsi, kategori, dan nominal.
3. Tambahkan catatan jika perlu.
4. Klik simpan.

### Kategori yang tersedia

- Bahan Baku & Kemasan
- Gas, Listrik & Air
- Operasional Warung
- Perlengkapan & Peralatan
- Transportasi & Belanja
- Lainnya

### Validasi

- Nominal tidak boleh kosong.
- Nominal tidak boleh nol atau negatif.
- Nominal tidak boleh mengandung huruf atau tanda baca yang tidak valid.
- Deskripsi wajib diisi.

Pengeluaran bisa diedit atau dihapus dari halaman ini atau dari Riwayat Transaksi.

---

## 11. Laporan Bulanan

Halaman **Laporan Bulanan** menampilkan rekap per periode.

### Isi laporan

- Total pemasukan.
- Total pengeluaran.
- Selisih bersih.
- Grafik tren harian.
- Tabel rincian harian.
- Rincian transaksi.
- Status data: data asli, kosong, atau mengandung DEMO.

### Filter dan opsi

- Pilih **periode** (Hari, Minggu, Bulan, Rentang).
- Aktifkan **Sembunyikan transaksi berlabel DEMO** jika tidak ingin data uji masuk ke rekap.

### Ekspor laporan

Klik menu ekspor, lalu pilih format:

| Format | Isi | Cocok untuk |
|---|---|---|
| **CSV** | Data mentah transaksi + baris rekap | Diolah lagi di Excel/Google Sheets |
| **Excel (.xlsx)** | Sheet **Ringkasan**, **Rekap Harian**, **Rincian Transaksi** | Arsip dan analisis |
| **PDF** | Rekap siap cetak dengan grafik | Dilaporkan ke pihak lain / dicetak |

Nama file mengikuti periode yang dipilih. Jika ekspor gagal, muncul pesan error; coba lagi atau pilih periode lain.

### Saran

- Ekspor laporan setiap akhir bulan sebagai arsip.
- Periksa status data sebelum mengambil kesimpulan dari angka.
- Jika periode kosong, file mungkin hanya berisi header/rekap nol.

---

## 12. AI Assistant

Halaman **AI Assistant** punya dua tab:

1. **Chat Bisnis** - tanya jawab tentang data warung.
2. **Input Teks ke Draft Transaksi** - ubah kalimat menjadi draft.

> Layanan AI bersifat opsional. Jika service AI mati, fitur inti tetap berjalan. Gunakan POS/Pengeluaran manual.

### A. Chat bisnis

Contoh pertanyaan:

- “Berapa omzet bulan ini?”
- “Menu apa yang paling laris?”
- “Berapa pengeluaran bulan ini?”
- “Apakah ada stok yang menipis?”
- “Bandingkan selisih kas November dengan Oktober.”

#### Cara menentukan periode

AI membaca periode dari pertanyaan:

| Cara menulis | Contoh | Perilaku |
|---|---|---|
| **Eksplisit** | “Oktober 2026”, “September–November 2026” | Memakai bulan atau rentang bulan yang disebut |
| **Relatif** | “bulan ini”, “bulan lalu”, “3 bulan terakhir” | Dihitung dari bulan berjalan (Asia/Jakarta) |
| **Mengikuti sebelumnya** | Pertanyaan tanpa periode | Memakai periode pertanyaan sebelumnya |
| **Default** | Pertanyaan pertama tanpa periode | Memakai bulan berjalan; jika belum ada data, memakai bulan terakhir yang tersedia |

Label **Periode:** muncul di atas jawaban agar Anda tahu data mana yang dipakai.

#### Riwayat chat

- Riwayat disimpan di `sessionStorage` browser.
- Bertahan selama tab browser masih terbuka, maksimal **100 pesan**.
- Hilang saat tab ditutup atau browser dibersihkan.
- Tombol **Bersihkan Percakapan** menghapus riwayat.

#### Batasan chat

- AI menjawab dari ringkasan data yang dikirim aplikasi, bukan dari seluruh database mentah.
- Pertanyaan di luar konteks usaha (cuaca, politik, resep, kode, curhat) akan ditolak dengan sopan.
- AI bisa salah membaca angka jika data sumber tidak lengkap. Cocokkan dengan Dashboard/Laporan.
- Jika Gemini gagal atau kuota habis, service memakai fallback aturan dan tetap menjawab sebisa mungkin.

### B. Kalimat menjadi draft transaksi

Contoh input:

```text
10 november terjual 5 kopi
7 november terjual 3 indomie
```

Atau:

```text
laku Kopi Liong panas 2, Indomie Telur 1 qris
beli gas lpg 3 kg 22 ribu
```

#### Aturan input

- Bisa menulis beberapa tanggal sekaligus.
- Bisa menyebut metode pembayaran: `tunai`, `qris`, `transfer`.
- Format tanggal yang didukung:
  - `hari ini`, `kemarin`, `besok`, `kemarin lusa`, `besok lusa`
  - `3 hari lalu`, `2 hari lagi`, `minggu lalu`, `bulan depan`, `tahun depan`
  - `tanggal 25` / `tgl 25`
  - `20 November 2026`, `20 Nov 2026`, `20 Desember`
  - `20/11/2026`, `20-11-26`, `2026-11-20`
- Baris baru dan `;` memisahkan input.
- Setiap tanggal baru memulai draft baru.
- Baris tanpa tanggal mengikuti tanggal terakhir.
- Maksimal **4.000 karakter** dan **20 draft** per request.
- Di desktop/layar lebar, tekan **Enter** untuk membuat draft dan **Shift+Enter** untuk baris baru. Di ponsel/tablet, **Enter** membuat baris baru; gunakan tombol buat draft.

#### Status draft

| Status | Arti | Tindakan |
|---|---|---|
| **SUCCESS** | Draft lengkap | Periksa lalu konfirmasi simpan |
| **INCOMPLETE** | Ada data kurang | Perbaiki teks atau isi manual |
| **OUT_OF_CONTEXT** | Bukan transaksi | Tulis ulang kalimat |
| **SERVICE_UNAVAILABLE** | Layanan AI tidak bisa dihubungi | Catat manual lewat POS/Pengeluaran |

#### Menyimpan draft

1. Periksa item, varian, jumlah, harga, tanggal, dan metode pembayaran.
2. Draft penjualan dan pengeluaran tampil terpisah.
3. Klik **Simpan Semua Draft Valid** untuk menyimpan seluruh draft `SUCCESS`.
4. Draft `INCOMPLETE`/`OUT_OF_CONTEXT` tidak disimpan dan tetap tampil.
5. Jika hanya sebagian draft gagal, teks input diisi ulang hanya dengan bagian yang belum tersimpan agar tidak terjadi duplikasi.

> **AI hanya membantu.** Keputusan akhir ada di pemilik. Selalu periksa pratinjau sebelum menyimpan.

### C. Jika AI tidak aktif

- Pastikan service AI sudah dijalankan dan `AI_SERVICE_URL` benar (developer).
- Layanan bisa tidur (cold start) dan butuh waktu untuk bangun.
- Coba lagi beberapa saat.
- Jika tetap gagal, catat transaksi manual lewat **Kasir (POS)** atau **Pengeluaran**.

---

## 13. Audit Log

Halaman **Audit Log** menampilkan riwayat aktivitas:

- tambah data (`CREATE`),
- ubah data (`UPDATE`),
- hapus data (`DELETE`),
- pergerakan stok (`STOCK_MOVE`),
- konfirmasi draft AI (`AI_CONFIRM`).

### Yang bisa dilakukan

- Filter **modul**: transaksi penjualan, pengeluaran, katalog menu, kategori, stok.
- Filter **jenis aksi**.
- Filter **tanggal**.
- Cari berdasarkan ringkasan, ID, atau email pelaku.
- Lihat perbandingan data **sebelum** dan **sesudah** perubahan.

### Hal penting

- Audit log bersifat **append-only**: data lama tidak boleh diubah/dihapus dari aplikasi.
- Halaman ini memuat hingga **300 aktivitas terbaru**.
- Jika perubahan dilakukan di luar aplikasi (langsung di database), audit log aplikasi tidak mencatatnya.

---

## 14. Mode Penyimpanan Data

Aplikasi bisa berjalan dalam dua mode.

### Mode Supabase (disarankan)

- Data disimpan di database pusat.
- Bisa diakses dari beberapa perangkat.
- Data tetap ada meskipun browser dibersihkan.
- Digunakan untuk pemakaian normal.

Ciri: tidak ada peringatan penyimpanan lokal.

### Mode Local Fallback

- Data disimpan di `localStorage` browser.
- Hanya terlihat di browser tersebut.
- Tidak dibagi ke perangkat lain.
- Bisa hilang jika cache/data browser dibersihkan.
- Muncul jika **login Supabase berhasil**, tetapi tabel/RLS/query database bermasalah.

Ciri: muncul peringatan **“Menggunakan penyimpanan lokal”**.

> **Penting:** mode lokal **bukan** pengganti database pusat, dan **bukan** cara masuk tanpa login. Jika Supabase belum dikonfigurasi, aplikasi menolak akses.

Jika muncul peringatan tersebut:

1. Jangan melanjutkan input data penting.
2. Hubungi admin.
3. Minta admin memeriksa koneksi Supabase, schema, dan role owner.
4. Setelah diperbaiki, logout dan login ulang.

---

## 15. Alur Harian yang Disarankan

### Pagi

- Buka Dashboard.
- Cek stok menipis.
- Cek menu yang aktif.
- Siapkan kasir.

### Saat melayani pembeli

- Catat setiap penjualan lewat POS.
- Pilih metode pembayaran yang benar.
- Cetak/simpan struk jika diperlukan.

### Setelah tutup

- Catat pengeluaran hari ini.
- Catat stok keluar/masuk jika ada.
- Periksa Riwayat Transaksi.
- Cek Dashboard.

### Akhir bulan

- Buka Laporan Bulanan.
- Pilih periode yang sesuai.
- Periksa status data (asli/DEMO).
- Ekspor **CSV/Excel/PDF**.
- Simpan arsip laporan.
- Lakukan opname stok fisik.

---

## 16. FAQ & Troubleshooting

### Saya tidak bisa login

- Periksa email dan password.
- Pastikan akun sudah dikonfirmasi.
- Hubungi admin jika muncul pesan konfigurasi.
- Tunggu beberapa saat jika muncul pesan “terlalu banyak percobaan”.
- Jika lupa password, hubungi admin; aplikasi belum menyediakan halaman reset password mandiri. Admin dapat mereset password lewat dashboard Supabase.

### Login berhasil, tetapi data kosong

Kemungkinan akun belum memiliki role owner di Supabase. Hubungi admin untuk mengatur `app_metadata.role = 'owner'`, lalu logout dan login ulang.

### Muncul “Menggunakan penyimpanan lokal”

Data hanya tersimpan di browser. Hubungi admin untuk memperbaiki koneksi Supabase/RLS. Jangan mengandalkan mode ini untuk data penting.

### Data tidak muncul di perangkat lain

Kemungkinan aplikasi memakai local fallback. Pastikan mode Supabase aktif.

### AI Assistant tidak menjawab

- Layanan AI mungkin belum dinyalakan.
- Layanan AI bisa tidur (cold start) dan butuh waktu untuk bangun.
- Coba lagi beberapa saat.
- Jika tetap gagal, gunakan input manual.

### Draft AI salah membaca menu

Perbaiki pratinjau sebelum menyimpan, atau catat manual lewat POS. AI hanya membantu; keputusan akhir ada di pemilik.

### Stok tidak berkurang setelah penjualan

Memang begitu. Stok tidak otomatis berkurang dari POS. Catat **Stok Keluar** secara manual.

### Reset 57 Seed Awal tidak bertahan setelah refresh

Pada mode Supabase, tombol reset hanya mengembalikan tampilan sesi berjalan. Untuk perubahan permanen, jalankan `supabase/seed.sql` atau `npm run seed` (lihat [Menjalankan Proyek §4.3](MENJALANKAN_PROYEK.md#43-seed-katalog-menu)).

### Struk tidak tercetak rapi

- Gunakan dialog print browser.
- Pilih ukuran kertas yang sesuai.
- Aktifkan opsi background graphics jika perlu.
- Alternatif: simpan sebagai PDF.

### File CSV/Excel/PDF tidak bisa dibuka

- CSV: buka dengan Excel/Google Sheets; pastikan pemisah koma.
- Excel: pastikan ekstensi `.xlsx` tidak diubah.
- PDF: gunakan pembaca PDF modern.
- Jika unduhan diblokir browser, izinkan unduhan dari situs ini.

### Saya salah menghapus transaksi

Aplikasi tidak menyediakan undo. Gunakan backup CSV atau hubungi admin. Untuk ke depan, ekspor laporan secara berkala.

### Angka di Dashboard berbeda dari Laporan

- Periksa filter periode di kedua halaman.
- Pastikan opsi “Sembunyikan transaksi DEMO” sama.
- Dashboard dan laporan menghitung dari data yang sama; perbedaan biasanya karena periode/opsi demo berbeda.

---

## 17. Glosarium

| Istilah | Arti sederhana |
|---|---|
| **Supabase** | Layanan database dan login yang menyimpan data aplikasi. |
| **RLS** | Aturan keamanan database yang membatasi siapa yang boleh melihat data. |
| **Owner** | Pemilik akun dengan akses penuh. |
| **POS** | Point of Sale; halaman kasir. |
| **Draft** | Rancangan transaksi yang belum disimpan. |
| **CSV** | File tabel yang bisa dibuka di Excel/Google Sheets. |
| **XLSX** | Format file Excel. |
| **PDF** | Format dokumen siap cetak. |
| **LocalStorage** | Penyimpanan kecil di browser; bukan database pusat. |
| **SessionStorage** | Penyimpanan sementara per tab; riwayat chat hilang saat tab ditutup. |
| **Cold start** | Waktu tunggu saat layanan yang tidur dibangunkan kembali. |
| **API** | Jalur komunikasi antar aplikasi. |
| **Environment variable** | Pengaturan rahasia/konfigurasi di server. |
| **Stok opname** | Penghitungan fisik stok untuk menyesuaikan angka sistem. |
| **Selisih bersih** | Pemasukan dikurangi pengeluaran; bukan laba akuntansi formal. |

---

## 18. Tips Keamanan

- Gunakan password yang kuat dan tidak dipakai di akun lain.
- Jangan berbagi password pemilik.
- Logout setelah memakai komputer/browser bersama.
- Jangan membersihkan data browser jika sedang memakai mode local fallback.
- Ekspor laporan secara berkala sebagai arsip.
- Jangan mengubah pengaturan Supabase/Vercel tanpa bantuan admin.
- Laporkan segera jika melihat data atau transaksi yang tidak dikenal.
- Waspadai email/link palsu yang meminta password. Aplikasi tidak meminta password lewat email.

---

**Warcoffe 13 Management System** - Capstone Project Asah 2026, Team ID **A26-CS187**.

*Terakhir diperbarui: 15 Desember 2026.*
