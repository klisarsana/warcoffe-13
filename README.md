# Warcoffe 13 Management System

**Sistem Pencatatan Keuangan Bulanan dan Pemantauan Stok UMKM Warcoffe 13**

Capstone Project **Asah 2026** · Tim **A26-CS187** · UMKM **Warcoffe 13** (Kuliner / F&B)

Aplikasi web responsif untuk membantu pemilik Warcoffe 13 mencatat penjualan, pengeluaran, menu, dan stok; melihat rekap bulanan; mengekspor laporan; serta bertanya kepada asisten AI berbasis data warung.

> Aplikasi ini adalah **prototype capstone**, bukan sistem akuntansi formal. Semua angka ringkasan dihitung dari data yang benar-benar dicatat pemilik.

---

## Daftar Isi

1. [Masalah yang Diselesaikan](#1-masalah-yang-diselesaikan)
2. [Fitur Utama](#2-fitur-utama)
3. [Arsitektur](#3-arsitektur)
4. [Teknologi](#4-teknologi)
5. [Quickstart](#5-quickstart)
6. [Dokumentasi](#6-dokumentasi)
7. [Status Learning Path](#7-status-learning-path)
8. [Data dan Pengujian](#8-data-dan-pengujian)
9. [Keamanan dan Batasan](#9-keamanan-dan-batasan)
10. [Sumber Data](#10-sumber-data)

---

## 1. Masalah yang Diselesaikan

Warcoffe 13 adalah usaha makanan dan minuman yang mencatat penjualan dan pengeluaran secara manual. Pola ini menimbulkan beberapa masalah:

- **Catatan terpencar** di buku, nota, dan ingatan pemilik sehingga sulit direkap.
- **Stok fisik tidak terpantau** dan sering baru diketahui habis saat pembeli datang.
- **Rekap bulanan memakan waktu** karena pemilik harus menjumlahkan ulang transaksi.
- **Pertanyaan bisnis** seperti “menu apa yang paling laris?” atau “berapa selisih bulan ini?” sulit dijawab cepat.
- **Riwayat perubahan data** tidak tercatat, sehingga kesalahan input sulit ditelusuri.

Warcoffe 13 Management System menjawab masalah tersebut dengan satu tempat untuk mencatat transaksi, mengelola menu dan stok, membaca laporan, serta memakai AI untuk membantu membaca data dan membuat draft transaksi.

**Pengguna utama:** pemilik Warcoffe 13. Aplikasi bersifat **owner-only** dan belum menyediakan akun staf.

---

## 2. Fitur Utama

| Modul | Fungsi |
|---|---|
| **Login pemilik** | Supabase Auth (email + password), tanpa registrasi publik. Seluruh halaman bisnis diproteksi. |
| **Dashboard** | Penjualan hari ini, pemasukan, pengeluaran, selisih bersih, jumlah transaksi, grafik tren, menu terlaris, dan peringatan stok menipis. Filter **Hari, Minggu, Bulan, Rentang**. |
| **Kasir (POS)** | Cari/filter menu, pilih varian suhu, atur keranjang, pilih pembayaran **TUNAI / QRIS / TRANSFER**, hitung kembalian, konfirmasi, lalu cetak struk. |
| **Riwayat Transaksi** | Gabungan penjualan dan pengeluaran; filter periode (Hari/Minggu/Bulan/Rentang), jenis, kategori, kata kunci; lihat detail, edit, dan hapus. |
| **Manajemen Menu** | Katalog awal **57 item** (20 minuman kemasan, 23 minuman racikan/sachet, 14 makanan), CRUD menu dan kategori, harga Rupiah, mode suhu, status aktif, dan reset tampilan ke seed resmi. |
| **Manajemen Stok** | Stok awal, stok masuk, stok keluar, penyesuaian opname, batas minimum, riwayat pergerakan, dan peringatan stok menipis. |
| **Pengeluaran** | CRUD pengeluaran operasional dengan validasi nominal ketat dan kategori tetap. |
| **Laporan Bulanan** | Rekap pemasukan, pengeluaran, selisih bersih, tren harian, rincian transaksi, opsi menyembunyikan data demo, dan ekspor **CSV, Excel (.xlsx), PDF**. |
| **AI Assistant** | Chat bisnis berbasis ringkasan data dan konversi kalimat sehari-hari menjadi **draft transaksi** (satu atau banyak tanggal) yang wajib dikonfirmasi pemilik. |
| **Audit Log** | Riwayat append-only untuk CREATE, UPDATE, DELETE, STOCK_MOVE, dan AI_CONFIRM, lengkap dengan data sebelum/sesudah. |

Detail cara memakai setiap modul ada di [Panduan Pengguna](docs/PANDUAN_PENGGUNA.md).

---

## 3. Arsitektur

```mermaid
flowchart LR
  U["Browser pemilik<br/>(desktop & ponsel)"] -->|HTTPS| N["Next.js 15<br/>App Router"]
  N -->|Supabase JS + JWT| S["Supabase<br/>Auth + PostgreSQL"]
  N -->|POST /api/ai/*| P["Route Handler Next.js<br/>(proxy)"]
  P -->|HTTP| F["FastAPI AI Service<br/>scikit-learn + Gemini opsional"]
  F -->|opsional| G["Gemini API"]
  F --> M["Model .joblib<br/>TF-IDF + Logistic Regression"]
```

**Alur penting:**

- Browser **tidak** memanggil layanan AI secara langsung. Semua permintaan AI melewati route handler Next.js (`/api/ai/*`) yang meneruskan ke `AI_SERVICE_URL`.
- Data bisnis disimpan di Supabase PostgreSQL dengan **Row Level Security owner-only**. Jika koneksi database gagal setelah login, aplikasi dapat memakai **local fallback** di browser (lihat [Panduan Pengguna §14](docs/PANDUAN_PENGGUNA.md#14-mode-penyimpanan-data)).
- Layanan AI bersifat **opsional**. Tanpa layanan AI, fitur inti (POS, pengeluaran, stok, laporan) tetap berjalan penuh.
- Gemini bersifat **opsional**. Tanpa `GEMINI_API_KEY`, chat memakai fallback aturan deterministik.

### Kontrak Integrasi API

Semua permintaan AI melewati proxy Next.js. Kontrak lengkap ada di [Integrasi AI](docs/INTEGRASI_AI.md); ringkasan endpoint:

| Proxy Next.js | Endpoint FastAPI | Fungsi |
|---|---|---|
| `POST /api/ai/parse-transactions` | `POST /api/v1/parse-transactions` | Draft transaksi multi-tanggal |
| `POST /api/ai/parse-transaction` | `POST /api/v1/parse-transaction` | Draft transaksi tunggal |
| `POST /api/ai/chat` | `POST /api/v1/chat` | Chat bisnis |

Kontrak mencakup format request/response, status, kode error, timeout, dan fallback.

---

## 4. Teknologi

| Lapisan | Teknologi |
|---|---|
| **Frontend** | Next.js 15.5.29 (App Router), React 19, TypeScript strict, Tailwind CSS 3.4, Lucide React, Recharts |
| **Backend web** | Next.js Route Handlers (`/api/ai/*`), Supabase JS |
| **Database & Auth** | Supabase PostgreSQL, Supabase Auth, Row Level Security |
| **Layanan AI** | Python 3.12+, FastAPI, scikit-learn 1.9.1, joblib, Gemini API (opsional) |
| **Ekspor laporan** | ExcelJS, jsPDF + jspdf-autotable |
| **Pengujian** | `tsx` (7 rangkaian uji kalkulasi), pytest (193 test) |
| **Deployment** | Vercel (web), Supabase Cloud, Render (AI service), UptimeRobot (keep-alive AI) |

---

## 5. Quickstart

### Prasyarat

- Node.js **20 atau 22 LTS** (minimum 18.18)
- npm 9+
- Project Supabase (URL + publishable/anon key)
- Python **3.12+** - hanya jika ingin menjalankan layanan AI

### Langkah minimal

```bash
# 1. Install dependensi web
npm install

# 2. Siapkan environment
cp .env.example .env.local
# isi NEXT_PUBLIC_SUPABASE_URL dan salah satu key Supabase

# 3. Jalankan schema + seed di Supabase SQL Editor
#    supabase/schema.sql  -> 7 tabel
#    supabase/seed.sql    -> 3 kategori + 57 menu

# 4. Buat akun owner di Supabase Auth,
#    lalu set app_metadata.role = 'owner'

# 5. Jalankan aplikasi
npm run dev
# buka http://localhost:3000
```

### Menjalankan layanan AI (opsional)

```bash
cd ai-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Lalu pastikan `.env.local` berisi:

```bash
AI_SERVICE_URL=http://localhost:8000
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8000
```

Panduan lengkap - termasuk setup Supabase, akun owner, data dummy, dan troubleshooting - ada di [Menjalankan Proyek](docs/MENJALANKAN_PROYEK.md).

### Perintah penting

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Menjalankan Next.js di mode pengembangan |
| `npm test` | 7 rangkaian uji kalkulasi dan validasi bisnis |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm run build` | Build produksi |
| `npm run seed` | Seed 3 kategori + 57 menu ke Supabase (butuh service role key) |
| `npm run ai:export-catalog` | Ekspor ulang katalog menu untuk layanan AI |
| `cd ai-service && pytest -q` | 193 test layanan AI |
| `cd ai-service && python scripts/train_model.py` | Latih ulang model AI |

---

## 6. Dokumentasi

| Dokumen | Untuk siapa | Isi |
|---|---|---|
| [Pusat Dokumentasi](docs/README.md) | Semua pembaca | Peta dokumen dan jalur baca yang disarankan |
| [Gambaran Proyek](docs/GAMBARAN_PROYEK.md) | Reviewer, dosen, tim | Latar belakang, pengguna, fitur, arsitektur, batasan |
| [Menjalankan Proyek](docs/MENJALANKAN_PROYEK.md) | Developer | Setup lokal, Supabase, AI service, data dummy, verifikasi |
| [Panduan Pengguna](docs/PANDUAN_PENGGUNA.md) | Pemilik warung | Panduan operasional lengkap dengan FAQ dan glosarium |
| [Kamus Data](docs/KAMUS_DATA.md) | Data Scientist, developer | ERD, kamus 7 tabel, enum, metrik, dataset AI |
| [Integrasi AI](docs/INTEGRASI_AI.md) | Full-Stack, AI Engineer | Kontrak endpoint, status, error, timeout, fallback |
| [Panduan Deployment](docs/DEPLOYMENT.md) | Developer / operator | Deploy Vercel, Supabase, service AI, keamanan |
| [Learning Paths](docs/LEARNING-PATHS/README.md) | Reviewer capstone | Status checklist tiap learning path + bukti |
| [Service AI](ai-service/README.md) | AI Engineer | Training model, endpoint, evaluasi, deployment |
| [Model Artifacts](ai-service/models/README.md) | ML Engineer | File model dan cara membuat ulang |

---

## 7. Status Learning Path

Checklist CSV yang diberikan adalah **template** (semua sel masih `FALSE`). Status di bawah diisi berdasarkan **bukti nyata di repository** per **15 Desember 2026**, bukan klaim sepihak.

| Learning Path | ✅ Terpenuhi | 🟡 Sebagian | ⬜ Belum | Total | Detail |
|---|---:|---:|---:|---:|---|
| **Full-Stack** | 15 | 3 | 4 | 22 | [Buka](docs/LEARNING-PATHS/FULL-STACK.md) |
| **Gen AI** | 14 | 2 | 3 | 19 | [Buka](docs/LEARNING-PATHS/GEN-AI.md) |
| **Data Science** | 16 | 4 | 1 | 21 | [Buka](docs/LEARNING-PATHS/DATA-SCIENCE.md) |
| **Total** | **45** | **9** | **8** | **62** | - |

Arti status:

- ✅ **Terpenuhi** - ada implementasi dan bukti yang bisa dicek di repo.
- 🟡 **Sebagian** - ada implementasi/alternatif, tetapi belum sepenuhnya sesuai checklist.
- ⬜ **Belum** - belum ada bukti di repo atau memang di luar cakupan.

Gap yang paling menonjol: **RAG dan klasifikasi 4 intent belum dibangun**, **integrasi Telegram/WhatsApp belum ada**, **model sentimen belum ada**, dan **riwayat chat AI belum disimpan ke database**. **Deployment publik sudah live:** Website `https://warcoffe-13.vercel.app/` (Vercel), AI Service `https://warcoffe-13.onrender.com/` (Render), dengan keep-alive UptimeRobot ke `/api/v1/health` setiap 5 menit. Semua gap dan rencana tindak lanjut dicatat di masing-masing dokumen learning path.

---

## 8. Data dan Pengujian

### Data

- **Katalog menu:** 57 item resmi Warcoffe 13.
- **Data dummy uji coba:** periode **1 Sep – 10 Des 2026**, berisi **3.133 transaksi penjualan**, **5.685 baris item**, **247 pengeluaran**, dan **1.438 pergerakan stok**.
- Seluruh data dummy diberi label `is_demo = TRUE` dan ID berawalan `demo-`. Cara menghapusnya ada di [`supabase/dummy/99-hapus-data-dummy.sql`](supabase/dummy/99-hapus-data-dummy.sql).
- Ringkasan angka dummy untuk mencocokkan Dashboard/Laporan/AI ada di [`supabase/dummy/RINGKASAN-DATA-DUMMY.md`](supabase/dummy/RINGKASAN-DATA-DUMMY.md).

### Pengujian

| Perintah | Hasil terakhir (15 Des 2026) |
|---|---|
| `npm test` | **7/7 rangkaian lulus** |
| `npm run typecheck` | **Lulus** |
| `cd ai-service && pytest -q` | **193 passed** |

### Model AI

- **Tugas:** klasifikasi kategori menu (3 kelas) dari teks transaksi.
- **Dataset:** 1.293 sampel sintetis dari 57 item menu + 40 kalimat uji manual.
- **Model:** TF-IDF word + char n-gram + **Logistic Regression**.
- **Perbandingan:** Logistic Regression vs Linear SVC.
- **Metrik utama:** manual test macro-F1 **1.0000** untuk kedua model; group split (nama menu baru) **0.6713** vs **0.6591** - Logistic Regression dipilih.
- **Uji konteks chat:** 10 pertanyaan di luar konteks usaha diuji; **10/10 ditolak** dengan status `OUT_OF_CONTEXT`.

Tabel lengkap dan alasan pemilihan model ada di [Learning Path Gen AI](docs/LEARNING-PATHS/GEN-AI.md#7-bukti-model-dan-evaluasi).

---

## 9. Keamanan dan Batasan

### Keamanan

- **Owner-only:** login Supabase Auth, tanpa registrasi publik.
- **RLS ketat:** akses tabel hanya untuk JWT dengan `app_metadata.role = 'owner'`.
- **Least privilege:** `anon` dan `PUBLIC` tidak memiliki akses ke tabel bisnis.
- **Audit log append-only:** hanya `SELECT` dan `INSERT`.
- **Service role key** tidak boleh ditaruh di `NEXT_PUBLIC_*` atau Vercel.
- **AI tidak dipanggil langsung dari browser:** request melewati route handler Next.js.

### Batasan yang perlu diketahui

- Ini **prototype**, bukan laporan akuntansi formal.
- **Stok tidak berkurang otomatis** dari penjualan; pemilik mencatat stok keluar/opname manual.
- **Draft AI wajib dikonfirmasi**; AI bisa salah membaca menu, jumlah, atau harga.
- **Local fallback** hanya menyimpan data di browser dan tidak cocok untuk multi-perangkat.
- **Riwayat chat AI** disimpan di `sessionStorage` (hilang saat tab ditutup), bukan di database.
- **Belum ada rate limit/autentikasi khusus** di service AI; untuk production perlu ditambahkan di lapisan proxy/hosting.
- **URL deployment publik:** Website `https://warcoffe-13.vercel.app/` (Vercel), AI Service `https://warcoffe-13.onrender.com/` (Render). Aplikasi sudah online dan dapat diakses; service AI dijaga tetap hangat dengan monitor UptimeRobot ke `/api/v1/health` setiap 5 menit.

---

## 10. Sumber Data

| Data | Sumber / cara pembuatan | Keterangan |
|---|---|---|
| Katalog 57 menu | Data operasional UMKM Warcoffe 13, distrukturkan di `src/lib/menu-seed-data.ts` | Nama, kategori, harga, mode suhu |
| Data penjualan/pengeluaran/stok | Dibuat sintetis oleh `scripts/generate-dummy-data.ts` | Periode 1 Sep – 10 Des 2026; label `is_demo`; bukan data pelanggan nyata |
| Dataset training AI | Dibuat dari 57 item menu oleh `ai-service/scripts/build_dataset.py` | 1.293 sampel sintetis; variasi nama, kuantitas, suhu, typo ringan |
| Manual test AI | Ditulis tim di `ai-service/data/manual_test_samples.csv` | 40 kalimat, tidak dipakai training |
| Library & framework | Next.js, React, Supabase, FastAPI, scikit-learn, Gemini API, ExcelJS, jsPDF | Dependensi tercatat di `package.json` dan `ai-service/requirements.txt` |

Tidak ada data pribadi pelanggan yang digunakan. Data dummy diberi label jelas dan bisa dihapus tanpa menyentuh data asli.

---

**Warcoffe 13 Management System** - Capstone Project Asah 2026, Team ID **A26-CS187**.

*Terakhir diperbarui: 15 Desember 2026.*
