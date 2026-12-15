# Gambaran Proyek Warcoffe 13 Management System

Dokumen ini menjelaskan **apa, mengapa, dan bagaimana** Warcoffe 13 Management System dibangun. Cocok untuk reviewer capstone, anggota tim baru, atau siapa pun yang ingin memahami project tanpa membaca kode terlebih dahulu.

> **Untuk panduan teknis:** lihat [Menjalankan Proyek](MENJALANKAN_PROYEK.md).
> **Untuk panduan pemakaian:** lihat [Panduan Pengguna](PANDUAN_PENGGUNA.md).

---

## Daftar Isi

1. [Identitas Proyek](#1-identitas-proyek)
2. [Latar Belakang](#2-latar-belakang)
3. [Pengguna dan Kebutuhan](#3-pengguna-dan-kebutuhan)
4. [Solusi yang Ditawarkan](#4-solusi-yang-ditawarkan)
5. [Fitur per Modul](#5-fitur-per-modul)
6. [Alur Bisnis Harian](#6-alur-bisnis-harian)
7. [Alur Data](#7-alur-data)
8. [Arsitektur Sistem](#8-arsitektur-sistem)
9. [Struktur Repository](#9-struktur-repository)
10. [Teknologi](#10-teknologi)
11. [Peran AI dalam Produk](#11-peran-ai-dalam-produk)
12. [Keamanan](#12-keamanan)
13. [Batasan dan Asumsi](#13-batasan-dan-asumsi)
14. [Status dan Capaian](#14-status-dan-capaian)

---

## 1. Identitas Proyek

| Item | Keterangan |
|---|---|
| **Nama aplikasi** | Warcoffe 13 Management System |
| **Judul use case** | Sistem Pencatatan Keuangan Bulanan dan Pemantauan Stok Warcoffe 13 |
| **UMKM** | Warcoffe 13 - Kuliner / F&B |
| **Program** | Capstone Project Asah 2026 |
| **Team ID** | A26-CS187 |
| **Learning path** | Full-Stack, Gen AI, Data Science |
| **Bentuk** | Aplikasi web responsif (desktop & ponsel) |
| **Status** | Prototype capstone yang sudah di-deploy (Vercel + Render + UptimeRobot) |

---

## 2. Latar Belakang

### Kondisi saat ini

Warcoffe 13 menjual minuman kemasan, minuman racikan/sachet, dan makanan. Sebagian besar pencatatan masih dilakukan secara manual:

- Penjualan dicatat di buku atau nota.
- Pengeluaran operasional dicatat terpisah.
- Stok dicek dengan melihat fisik barang di rak.
- Rekap bulanan dihitung ulang saat dibutuhkan.

### Masalah yang muncul

1. **Data terfragmentasi.** Penjualan, pengeluaran, dan stok tidak berada dalam satu sistem.
2. **Rekap lambat dan rawan salah.** Penjumlahan manual memakan waktu dan mudah keliru.
3. **Stok tidak terprediksi.** Barang habis baru diketahui saat dibutuhkan.
4. **Sulit menjawab pertanyaan bisnis.** Pemilik tidak bisa cepat menjawab “menu apa yang paling laris bulan ini?”.
5. **Tidak ada jejak perubahan.** Koreksi atau penghapusan data tidak tercatat.
6. **Input transaksi memakan waktu.** Mengetik satu per satu item di kasir bisa memperlambat pelayanan.

### Peluang

Data transaksi harian sebenarnya cukup untuk menjawab pertanyaan bisnis sederhana, asalkan dicatat konsisten. Dengan antarmuka yang mudah dipakai, pemilik dapat:

- mencatat penjualan dalam beberapa klik,
- melihat rekap otomatis,
- memantau stok,
- dan memakai AI untuk mengubah kalimat sehari-hari menjadi draft transaksi.

---

## 3. Pengguna dan Kebutuhan

### Persona utama - Pemilik Warcoffe 13

| Aspek | Keterangan |
|---|---|
| **Peran** | Pemilik sekaligus operator warung |
| **Tujuan** | Mengetahui kondisi keuangan dan stok tanpa rekap manual |
| **Kebiasaan** | Mencatat sambil melayani pembeli; memakai ponsel dan laptop |
| **Kemampuan teknis** | Dasar; tidak perlu memahami database atau API |
| **Kebutuhan** | Antarmuka sederhana, bahasa Indonesia, umpan balik jelas, laporan bisa diekspor |

### Kebutuhan fungsional

- Mencatat penjualan dengan cepat, termasuk varian suhu dan metode pembayaran.
- Mencatat pengeluaran operasional.
- Mengelola menu, harga, dan status aktif.
- Mencatat stok masuk/keluar dan melihat peringatan stok menipis.
- Melihat rekap bulanan dan mengekspornya.
- Bertanya tentang data bisnis dengan bahasa sehari-hari.
- Menelusuri siapa mengubah data dan apa yang berubah.

### Kebutuhan non-fungsional

- **Aman:** hanya pemilik yang bisa masuk; data tidak bocor ke publik.
- **Cepat:** halaman utama dan POS responsif.
- **Andal:** data tersimpan persisten; kegagalan layanan AI tidak memblokir fitur inti.
- **Mobile-friendly:** bisa dipakai dari ponsel.
- **Dapat diaudit:** perubahan data tercatat.

### Di luar cakupan

- Akun staf dengan peran berbeda.
- Pembayaran online/langganan.
- Akuntansi formal, pajak, dan laporan keuangan standar.
- Prediksi penjualan atau rekomendasi stok otomatis.
- Integrasi WhatsApp/Telegram.

---

## 4. Solusi yang Ditawarkan

Warcoffe 13 Management System menyatukan pencatatan operasional harian dalam satu aplikasi:

```text
Input harian            Pengolahan                 Output
─────────────           ───────────                ──────
POS / penjualan   ──┐
Pengeluaran       ──┼──>  Kalkulasi otomatis  ──>  Dashboard
Stok masuk/keluar ──┤     Rekap periode            Laporan bulanan
Menu & harga      ──┘     Audit trail              Ekspor CSV/XLSX/PDF
                                                     Chat & draft AI
```

**Nilai utama:**

1. **Satu sumber data** untuk penjualan, pengeluaran, menu, dan stok.
2. **Rekap otomatis** per hari, minggu, bulan, atau rentang tanggal.
3. **Keputusan berbasis data** lewat dashboard dan laporan.
4. **Input lebih cepat** lewat draft transaksi AI.
5. **Akuntabilitas** lewat audit log append-only.
6. **Akses aman** lewat Supabase Auth dan RLS owner-only.

---

## 5. Fitur per Modul

### 5.1 Login pemilik (`/`)

- Login email + password melalui Supabase Auth.
- Tidak ada registrasi publik.
- Seluruh route bisnis diproteksi; pengguna yang belum login diarahkan kembali ke halaman login.
- Jika Supabase belum dikonfigurasi, halaman menampilkan panduan konfigurasi dan **tidak** mengizinkan akses.

### 5.2 Dashboard (`/dashboard`)

- Kartu ringkasan: penjualan hari ini, pemasukan, pengeluaran, selisih bersih, jumlah transaksi.
- Filter periode: **Hari, Minggu, Bulan, Rentang**.
- Grafik tren pemasukan vs pengeluaran.
- Menu terlaris.
- Peringatan stok menipis.
- Label peringatan jika periode memuat data demo.

### 5.3 Kasir / POS (`/pos`)

- Pencarian dan filter kategori.
- Varian suhu sesuai konfigurasi menu: Panas, Dingin, atau Standar.
- Keranjang dengan kuantitas dan subtotal.
- Metode pembayaran: **TUNAI, QRIS, TRANSFER**.
- Perhitungan kembalian otomatis untuk tunai.
- Modal konfirmasi sebelum transaksi disimpan.
- Struk siap cetak (print browser / simpan PDF).

### 5.4 Riwayat Transaksi (`/transactions`)

- Gabungan transaksi penjualan dan pengeluaran.
- Filter periode (Hari/Minggu/Bulan/Rentang), jenis, kategori, dan pencarian kata kunci.
- Detail struk.
- Edit dan hapus dengan konfirmasi.
- Perubahan langsung memengaruhi dashboard dan laporan.

### 5.5 Manajemen Menu (`/menu`)

- Katalog awal 57 item resmi:
  - 20 minuman kemasan,
  - 23 minuman racikan/sachet,
  - 14 makanan.
- CRUD menu dan kategori.
- Harga integer Rupiah.
- Mode suhu: `NONE`, `HOT_ONLY`, `HOT_COLD`, `UNSPECIFIED`.
- Status aktif/nonaktif.
- Reset tampilan katalog ke 57 seed resmi (untuk perubahan permanen di Supabase, jalankan ulang seed SQL/CLI).

### 5.6 Manajemen Stok (`/stock`)

- Stok awal, stok masuk, stok keluar, dan penyesuaian opname.
- Batas minimum stok per item.
- Riwayat pergerakan stok.
- Peringatan stok menipis di dashboard dan sidebar.
- Stok awal sengaja `NULL` sampai pemilik mengisi.

### 5.7 Pengeluaran (`/expenses`)

- CRUD pengeluaran operasional.
- Kategori tetap: Bahan Baku & Kemasan, Gas/Listrik/Air, Operasional Warung, Perlengkapan & Peralatan, Transportasi & Belanja, Lainnya.
- Validasi nominal: tidak kosong, tidak nol/negatif, tidak mengandung huruf.

### 5.8 Laporan Bulanan (`/reports`)

- Rekap pemasukan, pengeluaran, selisih bersih.
- Grafik tren harian.
- Tabel rincian harian dan transaksi.
- Opsi menyembunyikan data demo.
- Ekspor:
  - **CSV** - data mentah,
  - **Excel (.xlsx)** - sheet Ringkasan, Rekap Harian, Rincian Transaksi,
  - **PDF** - siap cetak dengan grafik.

### 5.9 AI Assistant (`/ai-assistant`)

Dua fungsi utama:

1. **Chat bisnis** - menjawab pertanyaan tentang omzet, pengeluaran, selisih, menu terlaris, stok menipis, dan perbandingan bulan.
   - Periode dapat ditulis eksplisit (“Oktober 2026”), relatif (“bulan lalu”, “3 bulan terakhir”), atau mengikuti periode pertanyaan sebelumnya.
   - Jika tidak disebut, sistem memakai periode terakhir yang tersedia.
2. **Draft transaksi** - mengubah kalimat seperti “10 november terjual 5 kopi, 3 indomie qris” menjadi draft terstruktur.
   - Mendukung beberapa tanggal sekaligus.
   - Membaca metode pembayaran.
   - Menampilkan status `SUCCESS`, `INCOMPLETE`, `OUT_OF_CONTEXT`, atau `SERVICE_UNAVAILABLE`.
   - Draft **wajib dikonfirmasi** dan bisa disimpan massal.

### 5.10 Audit Log (`/audit-log`)

- Mencatat `CREATE`, `UPDATE`, `DELETE`, `STOCK_MOVE`, `AI_CONFIRM`.
- Menyimpan data sebelum dan sesudah perubahan.
- Filter modul, jenis aksi, tanggal, dan pencarian.
- Append-only: tidak bisa diubah/dihapus dari aplikasi.
- Menampilkan hingga 300 aktivitas terbaru.

---

## 6. Alur Bisnis Harian

```mermaid
flowchart TD
  A["Buka aplikasi & login"] --> B["Cek Dashboard<br/>stok menipis & menu aktif"]
  B --> C["Layani pembeli di POS"]
  C --> D["Pilih menu, varian, jumlah"]
  D --> E["Pilih pembayaran & konfirmasi"]
  E --> F["Struk tercetak / tersimpan"]
  F --> G["Catat pengeluaran hari ini"]
  G --> H["Catat stok masuk/keluar/opname"]
  H --> I["Periksa Riwayat Transaksi"]
  I --> J["Akhir bulan: buka Laporan"]
  J --> K["Sembunyikan data demo jika perlu"]
  K --> L["Ekspor CSV / Excel / PDF"]
```

**Catatan penting:** stok tidak berkurang otomatis dari POS. Pemilik mencatat stok keluar secara manual agar angka fisik tetap terkendali.

---

## 7. Alur Data

### 7.1 Penjualan

```text
POS
  -> validasi keranjang & pembayaran
  -> simpan sales_transactions + sales_transaction_items
  -> tulis audit_logs (CREATE)
  -> dashboard & laporan menghitung ulang dari data tersimpan
```

### 7.2 Pengeluaran

```text
Form pengeluaran
  -> validasi nominal & kategori
  -> simpan expenses
  -> tulis audit_logs (CREATE)
  -> dashboard & laporan ikut berubah
```

### 7.3 Stok

```text
Form stok
  -> hitung stok baru (INITIAL / IN / OUT / ADJUSTMENT)
  -> simpan stock_movements
  -> update menu_items.current_stock
  -> tulis audit_logs (STOCK_MOVE)
```

### 7.4 Draft AI

```text
Kalimat pemilik
  -> Next.js /api/ai/parse-transactions (proxy)
  -> FastAPI: parser tanggal, item, qty, harga, pembayaran
  -> classifier TF-IDF + Logistic Regression (kategori menu)
  -> respons drafts[]
  -> pemilik memeriksa pratinjau
  -> simpan ke sales_transactions / expenses
  -> tulis audit_logs (AI_CONFIRM)
```

### 7.5 Chat AI

```text
Pertanyaan
  -> aplikasi Next.js menyusun context_summary dari data terpilih
  -> Next.js /api/ai/chat (proxy)
  -> FastAPI menerima pertanyaan + context_summary
  -> Gemini (jika tersedia) atau fallback aturan
  -> jawaban + referenced_metrics
  -> riwayat chat disimpan di sessionStorage browser
```

---

## 8. Arsitektur Sistem

```mermaid
flowchart TB
  subgraph Client["Browser pemilik"]
    UI["Next.js UI<br/>Dashboard, POS, Laporan, AI"]
  end

  subgraph Vercel["Next.js di Vercel"]
    RH["Route Handlers<br/>/api/ai/*"]
  end

  subgraph Supabase["Supabase Cloud"]
    AUTH["Auth<br/>owner-only"]
    DB[("PostgreSQL<br/>7 tabel + RLS")]
  end

  subgraph AI["FastAPI AI Service"]
    API["REST API<br/>/api/v1/*"]
    ML["Model scikit-learn<br/>TF-IDF + LogReg"]
    GEN["Gemini API<br/>(opsional)"]
  end

  UI -->|Supabase JS| AUTH
  UI -->|Supabase JS| DB
  UI -->|POST /api/ai/*| RH
  RH -->|HTTP| API
  API --> ML
  API --> GEN
```

### Komponen

| Komponen | Tanggung jawab |
|---|---|
| **Next.js App Router** | Halaman UI, proteksi route, kalkulasi tampilan, ekspor laporan, proxy AI |
| **Supabase Auth** | Login owner, sesi, JWT dengan `app_metadata.role` |
| **Supabase PostgreSQL** | Penyimpanan 7 tabel bisnis + RLS |
| **Route Handlers** | Menyembunyikan URL service AI dari browser, timeout, error mapping |
| **FastAPI** | Parsing transaksi, klasifikasi kategori, chat, health check, Swagger |
| **scikit-learn** | Model klasifikasi kategori menu |
| **Gemini** | Jawaban chat generatif; opsional, ada fallback aturan |

### Prinsip desain

1. **Fitur inti tidak bergantung pada AI.** POS, stok, pengeluaran, dan laporan tetap berjalan tanpa service AI.
2. **AI hanya memberi draft.** Keputusan akhir ada pada pemilik.
3. **Database adalah sumber kebenaran.** Ringkasan dihitung dari data tersimpan, bukan angka hardcode.
4. **Data demo diberi label.** `is_demo` dan prefix `demo-` memudahkan pemisahan.
5. **Keamanan berlapis.** Auth, RLS, least-privilege grant, dan audit log.

---

## 9. Struktur Repository

```text
warcoffe-13/
├── src/
│   ├── app/                     # Halaman & route handler Next.js
│   │   ├── page.tsx             # Login owner
│   │   ├── dashboard/
│   │   ├── pos/
│   │   ├── transactions/
│   │   ├── menu/
│   │   ├── stock/
│   │   ├── expenses/
│   │   ├── reports/
│   │   ├── ai-assistant/
│   │   ├── audit-log/
│   │   └── api/ai/              # Proxy ke FastAPI
│   ├── components/              # Komponen UI & layout
│   ├── context/                 # Auth & data provider
│   ├── hooks/                   # Hook (mis. riwayat chat)
│   ├── lib/                     # Kalkulasi, Supabase, ekspor, AI adapter
│   └── types/                   # Tipe TypeScript
├── scripts/                     # Seed, data dummy, tes kalkulasi, ekspor katalog
├── supabase/
│   ├── schema.sql               # 7 tabel + RLS
│   ├── seed.sql                 # 3 kategori + 57 menu
│   └── dummy/                   # Data uji + ringkasan + script hapus
├── ai-service/                  # FastAPI + model + dataset + notebook
│   ├── app/
│   ├── data/
│   ├── models/
│   ├── notebooks/
│   ├── scripts/
│   └── tests/
├── docs/                        # Dokumentasi
└── README.md
```

---

## 10. Teknologi

| Kebutuhan | Pilihan | Alasan singkat |
|---|---|---|
| Framework web | Next.js 15 App Router | SSR/CSR fleksibel, routing file-based, API route terintegrasi |
| Bahasa | TypeScript strict | Mengurangi bug tipe pada kalkulasi uang dan data |
| UI | Tailwind CSS + komponen kustom | Konsisten, responsif, mudah disesuaikan dengan tema warung |
| Grafik | Recharts | Ringan dan cukup untuk tren harian |
| Database | Supabase PostgreSQL | Terkelola, mendukung RLS dan Auth |
| Auth | Supabase Auth | Owner-only, JWT `app_metadata` |
| AI serving | FastAPI | Cepat, OpenAPI/Swagger otomatis, cocok untuk scikit-learn |
| Model | TF-IDF + Logistic Regression | Akurat, ringan, interpretable, punya `predict_proba` |
| Generative AI | Gemini API (opsional) | Chat bahasa alami; fallback aturan jika gagal |
| Ekspor | ExcelJS + jsPDF | CSV/XLSX/PDF tanpa layanan pihak ketiga |

---

## 11. Peran AI dalam Produk

AI di project ini dibagi menjadi dua bagian yang berbeda:

### 11.1 Model klasifikasi lokal (scikit-learn)

- **Tugas:** memprediksi kategori menu dari teks transaksi.
- **Kelas:** `Minuman Kemasan`, `Minuman Racikan / Sachet`, `Makanan`.
- **Fungsi:** membantu parser menampilkan `predicted_category` dan confidence.
- **Bukan:** model intent 4 kelas, model sentimen, atau RAG.

### 11.2 Gemini untuk chat (opsional)

- **Tugas:** menjawab pertanyaan bisnis dari `context_summary` yang dikirim Next.js.
- **Konteks:** hanya ringkasan data warung (omzet, pengeluaran, menu terlaris, stok, riwayat bulanan).
- **Batasan:** menolak pertanyaan di luar konteks usaha; jika API gagal, fallback aturan tetap menjawab.
- **Bukan:** chatbot bebas yang bisa menjawab topik umum.

### 11.3 Draft transaksi

- Parser aturan mengekstrak tanggal, item, kuantitas, harga, dan metode pembayaran.
- Model kategori membantu ketika teks tidak menyebut kategori.
- Semua hasil berupa **draft**; pemilik wajib memeriksa dan mengonfirmasi.

Detail teknis dan kontrak API ada di [Integrasi AI](INTEGRASI_AI.md) dan [Learning Path Gen AI](LEARNING-PATHS/GEN-AI.md).

---

## 12. Keamanan

| Lapisan | Mekanisme |
|---|---|
| **Autentikasi** | Supabase Auth, email + password, tanpa sign-up publik |
| **Otorisasi** | RLS memeriksa `auth.jwt() -> 'app_metadata' ->> 'role' = 'owner'` |
| **Grant** | `anon`/`PUBLIC` dicabut; `authenticated` hanya SELECT/INSERT/UPDATE/DELETE pada tabel bisnis |
| **Audit** | `audit_logs` append-only (SELECT + INSERT) |
| **Secret** | Service role key hanya untuk CLI lokal; API key Gemini hanya di service AI |
| **Proxy AI** | Browser memanggil route Next.js, bukan FastAPI langsung |
| **Validasi** | CHECK constraint di database, validasi TypeScript, Pydantic di FastAPI |

**Catatan:** service AI belum memiliki autentikasi bawaan. Untuk production, tambahkan autentikasi/rate limit di proxy atau hosting. Detail keamanan ada di [Panduan Deployment](DEPLOYMENT.md).

---

## 13. Batasan dan Asumsi

### Batasan produk

1. **Prototype capstone.** Tidak menggantikan pembukuan akuntansi formal.
2. **Owner-only.** Belum ada peran staf/kasir terpisah.
3. **Stok tidak otomatis.** Penjualan tidak mengurangi stok; pemilik mencatat stok keluar manual.
4. **Tidak ada resep/bahan baku.** Stok dihitung per item menu, bukan per bahan.
5. **AI bisa salah.** Draft dan jawaban chat harus diperiksa.
6. **Riwayat chat tidak persisten di database.** Hanya `sessionStorage` (maksimal 100 pesan).
7. **Belum ada integrasi kanal eksternal.** Tidak ada WhatsApp/Telegram.
8. **URL deployment publik tersedia:** Website `https://warcoffe-13.vercel.app/` (Vercel), AI Service `https://warcoffe-13.onrender.com/` (Render). Aplikasi sudah online dan dapat diakses; service AI dijaga tetap hangat dengan monitor UptimeRobot ke `/api/v1/health` setiap 5 menit.

### Asumsi data

- Harga disimpan sebagai integer Rupiah, tanpa desimal.
- Transaksi penjualan dianggap pemasukan; pengeluaran dianggap biaya operasional.
- Selisih bersih = pemasukan − pengeluaran (bukan laba akuntansi).
- Data dummy hanya untuk demonstrasi dan pengujian, bukan data pelanggan nyata.

---

## 14. Status dan Capaian

### Yang sudah berjalan

- Login owner-only + proteksi seluruh route.
- Dashboard dengan filter periode dan grafik.
- POS lengkap dengan konfirmasi dan struk.
- Riwayat transaksi + edit/hapus.
- Manajemen menu 57 item + kategori + reset seed.
- Manajemen stok + peringatan.
- Pengeluaran + validasi.
- Laporan bulanan + ekspor CSV/XLSX/PDF.
- AI chat + draft transaksi multi-tanggal.
- Audit log append-only.
- 7 rangkaian uji kalkulasi, 193 test Python, typecheck lulus.
- Data dummy 3 bulan + ringkasan pembanding.
- Deployment publik live: website Vercel `https://warcoffe-13.vercel.app/`, AI service Render `https://warcoffe-13.onrender.com/`, keep-alive UptimeRobot ke `/api/v1/health` setiap 5 menit.

### Yang belum / perlu dilanjutkan

- RAG + vector database.
- Klasifikasi intent 4 kelas.
- Model sentimen ulasan.
- Integrasi WhatsApp/Telegram.
- Penyimpanan riwayat chat ke database.
- Data refresh lewat unggahan file di dashboard.

Status checklist lengkap per learning path ada di [Learning Paths](LEARNING-PATHS/README.md).

---

## Dokumen Terkait

- [Pusat Dokumentasi](README.md)
- [Menjalankan Proyek](MENJALANKAN_PROYEK.md)
- [Panduan Pengguna](PANDUAN_PENGGUNA.md)
- [Kamus Data](KAMUS_DATA.md)
- [Integrasi AI](INTEGRASI_AI.md)
- [Panduan Deployment](DEPLOYMENT.md)
- [Learning Path Full-Stack](LEARNING-PATHS/FULL-STACK.md)
- [Learning Path Gen AI](LEARNING-PATHS/GEN-AI.md)
- [Learning Path Data Science](LEARNING-PATHS/DATA-SCIENCE.md)

---

*Terakhir diperbarui: 15 Desember 2026.*
