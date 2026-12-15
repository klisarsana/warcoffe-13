# Menjalankan Proyek Warcoffe 13

Panduan lengkap untuk **menyiapkan, menjalankan, dan memverifikasi** Warcoffe 13 Management System di komputer lokal.

> **Untuk production:** lihat [Panduan Deployment](DEPLOYMENT.md).
> **Deployment live saat ini:** web `https://warcoffe-13.vercel.app/` (Vercel), AI service `https://warcoffe-13.onrender.com/` (Render, keep-alive UptimeRobot ke `/api/v1/health`).
> **Untuk pemakaian sehari-hari:** lihat [Panduan Pengguna](PANDUAN_PENGGUNA.md).

---

## Daftar Isi

1. [Prasyarat](#1-prasyarat)
2. [Quickstart](#2-quickstart)
3. [Environment Variables](#3-environment-variables)
4. [Setup Supabase](#4-setup-supabase)
5. [Menjalankan Website](#5-menjalankan-website)
6. [Menjalankan Layanan AI](#6-menjalankan-layanan-ai)
7. [Seed Menu dan Data Dummy](#7-seed-menu-dan-data-dummy)
8. [Verifikasi End-to-End](#8-verifikasi-end-to-end)
9. [Perintah Penting](#9-perintah-penting)
10. [Mode Penyimpanan Data](#10-mode-penyimpanan-data)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Prasyarat

| Kebutuhan | Versi | Catatan |
|---|---|---|
| **Node.js** | 18.18+ (disarankan 20/22 LTS) | Next.js 15 |
| **npm** | 9+ | Ikut bersama Node.js |
| **Python** | 3.12+ | Hanya untuk layanan AI |
| **Project Supabase** | - | Database + Auth |
| **Browser modern** | - | Chrome, Edge, Firefox, Safari |
| **Git** | - | Clone repository |

Opsional:

- **Gemini API key** - untuk jawaban chat generatif. Tanpa key, chat memakai fallback aturan.
- **Service role key Supabase** - hanya untuk `npm run seed` dari CLI. Jangan dipakai di browser/Vercel.

Cek versi:

```bash
node --version
npm --version
python3 --version
git --version
```

---

## 2. Quickstart

```bash
# 1. Masuk ke repository
cd warcoffe-13

# 2. Install dependensi web
npm install

# 3. Siapkan environment
cp .env.example .env.local
# edit .env.local, isi URL + key Supabase

# 4. Jalankan schema & seed di Supabase SQL Editor
#    supabase/schema.sql lalu supabase/seed.sql

# 5. Buat akun owner dan set app_metadata.role = 'owner'

# 6. Jalankan website
npm run dev
# buka http://localhost:3000
```

Layanan AI (opsional):

```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Tambahkan ke `.env.local` di root:

```bash
AI_SERVICE_URL=http://localhost:8000
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8000
```

Lalu restart `npm run dev`.

---

## 3. Environment Variables

### 3.1 Website (`.env.local`)

Salin dari [`.env.example`](../.env.example).

| Variabel | Wajib | Deskripsi |
|---|---:|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL project Supabase, mis. `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | salah satu | Key format baru (`sb_publishable_...`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | salah satu | Key format lama (anon key) |
| `SUPABASE_SERVICE_ROLE_KEY` | opsional | Hanya untuk `npm run seed` dari lokal; **jangan** diekspos ke browser/Vercel |
| `AI_SERVICE_URL` | opsional | Base URL FastAPI yang dipakai proxy server-side, mis. `http://localhost:8000` |
| `NEXT_PUBLIC_AI_SERVICE_URL` | opsional | URL yang ditampilkan di UI/status; boleh sama dengan `AI_SERVICE_URL` |

**Aturan key Supabase:**

- Cukup isi **salah satu** publishable key atau anon key.
- Jika keduanya diisi, kode memprioritaskan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Jangan pernah memakai service role key di variabel `NEXT_PUBLIC_*`.

**Aturan AI:**

- `AI_SERVICE_URL` dibaca oleh route handler server-side. Ini yang benar-benar dipakai untuk meneruskan request.
- `NEXT_PUBLIC_AI_SERVICE_URL` hanya untuk label/status di UI.
- Jika keduanya kosong, fitur inti tetap berjalan; halaman AI menampilkan layanan tidak tersedia.

### 3.2 Layanan AI (`ai-service/.env`)

Salin dari [`ai-service/.env.example`](../ai-service/.env.example).

| Variabel | Default | Deskripsi |
|---|---|---|
| `GEMINI_API_KEY` | kosong | API key Gemini. Tanpa ini, chat memakai fallback aturan |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model utama chat |
| `GEMINI_FALLBACK_MODEL` | `gemini-3.8-flash` | Model cadangan saat model utama gagal/429 |
| `GEMINI_TIMEOUT_SECONDS` | `8` | Timeout satu percobaan Gemini |
| `GEMINI_TOTAL_BUDGET_SECONDS` | `10` | Total anggaran chat |
| `GEMINI_MAX_OUTPUT_TOKENS` | `1024` | Batas output Gemini |
| `TIMEZONE` | `Asia/Jakarta` | Zona waktu parser tanggal |
| `MENU_MATCH_THRESHOLD` | `80` | Ambang pencocokan nama menu (0–100) |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Origin yang diizinkan untuk CORS |
| `AI_DATA_DIR` | `ai-service/data` | Lokasi katalog/dataset |
| `AI_MODEL_DIR` | `ai-service/models` | Lokasi artifact model |

Service memuat `.env.local` lalu `.env`; environment OS tetap menang. Jangan commit file berisi secret.

---

## 4. Setup Supabase

### 4.1 Buat project

1. Buka [supabase.com](https://supabase.com) dan buat project.
2. Pilih region **Southeast Asia (Singapore)** untuk pengguna Indonesia.
3. Catat **Project URL** dan **publishable/anon key** dari **Project Settings → API**.

### 4.2 Jalankan schema

1. Buka **SQL Editor**.
2. Salin seluruh isi [`supabase/schema.sql`](../supabase/schema.sql).
3. Jalankan.

Schema membuat **7 tabel**:

| Tabel | Fungsi |
|---|---|
| `menu_categories` | Kategori menu |
| `menu_items` | Katalog menu, harga, stok, batas minimum |
| `sales_transactions` | Header transaksi penjualan |
| `sales_transaction_items` | Detail item per transaksi |
| `expenses` | Pengeluaran operasional |
| `stock_movements` | Riwayat pergerakan stok |
| `audit_logs` | Jejak aktivitas (append-only) |

Schema juga membuat indeks, fungsi `is_warcoffe_owner()`, GRANT least-privilege, dan RLS owner-only.

> Schema ini menghapus policy bernama sama sebelum membuat ulang, sehingga aman dijalankan ulang pada database yang dibuat dengan schema ini. Jika memakai schema lama/custom, periksa policy manual terlebih dahulu.

### 4.3 Seed katalog menu

**Opsi A - SQL Editor (paling mudah):**

1. Buka [`supabase/seed.sql`](../supabase/seed.sql).
2. Salin seluruh isinya ke SQL Editor.
3. Jalankan.

**Opsi B - CLI:**

```bash
set -a
source .env.local
set +a
npm run seed
```

`npm run seed` membaca environment dari shell dan **tidak** otomatis memuat `.env.local`. Pastikan `SUPABASE_SERVICE_ROLE_KEY` terisi.

Hasil seed: **3 kategori + 57 item menu**, tanpa transaksi/pengeluaran dummy.

### 4.4 Buat akun owner

1. Buka **Authentication → Users → Add user**.
2. Isi email dan password pemilik.
3. Centang **Auto Confirm User**.
4. Simpan.

Aplikasi **tidak** menyediakan registrasi publik. Akun dibuat dari dashboard Supabase.

### 4.5 Set `app_metadata.role = 'owner'`

RLS hanya mengizinkan JWT dengan klaim `app_metadata.role = 'owner'`. Jalankan di SQL Editor:

```sql
update auth.users
set raw_app_meta_data =
  coalesce(raw_app_meta_data, '{}'::jsonb)
  || jsonb_build_object('role', 'owner')
where email = 'owner@warcoffe13.id';
```

Ganti email sesuai akun. **Gunakan `app_metadata`, bukan `user_metadata`.**

Verifikasi:

```sql
select email, raw_app_meta_data
from auth.users
where email = 'owner@warcoffe13.id';
```

Setelah mengubah metadata, **logout lalu login ulang** agar JWT baru memuat role owner.

### 4.6 Pengaturan Auth

Di **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` untuk lokal.
- **Redirect URLs:** tambahkan `http://localhost:3000/**` dan domain production nanti.

Di **Authentication → Providers → Email**:

- Aktifkan provider Email.
- Nonaktifkan pendaftaran publik jika tidak diperlukan.

---

## 5. Menjalankan Website

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000), lalu login dengan akun owner.

Yang terjadi saat login:

1. Supabase Auth memvalidasi email/password.
2. Aplikasi membaca JWT dan memeriksa sesi.
3. `WarcoffeProvider` memuat data dari Supabase.
4. Jika query database gagal, aplikasi dapat beralih ke **local fallback** (lihat [§10](#10-mode-penyimpanan-data)).

Build produksi lokal:

```bash
npm run build
npm start
```

---

## 6. Menjalankan Layanan AI

### 6.1 Instalasi

```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Isi `.env` jika ingin chat berbasis Gemini:

```bash
GEMINI_API_KEY=...
```

Tanpa key, service tetap berjalan dan chat memakai fallback aturan.

### 6.2 Jalankan

```bash
uvicorn app.main:app --reload --port 8000
```

Endpoint penting:

| Endpoint | Kegunaan |
|---|---|
| `GET /api/v1/health` | Health check + status model |
| `POST /api/v1/parse-transaction` | Draft transaksi tunggal (kompatibilitas) |
| `POST /api/v1/parse-transactions` | Draft transaksi multi-tanggal |
| `POST /api/v1/chat` | Chat bisnis |
| `GET /docs` | Swagger UI |
| `GET /openapi.json` | OpenAPI schema |

Tes health:

```bash
curl http://localhost:8000/api/v1/health
```

Respons sehat:

```json
{
  "status": "ok",
  "service": "Warcoffe 13 AI Service",
  "version": "0.1.0",
  "model_loaded": true,
  "best_model": "TF-IDF (word + char n-gram) + Logistic Regression",
  "classes": ["Makanan", "Minuman Kemasan", "Minuman Racikan / Sachet"]
}
```

Jika `model_loaded: false`, pastikan folder `ai-service/models/` berisi `best_model.joblib`, `tfidf_logreg.joblib`, dan `model_metadata.json`.

### 6.3 Hubungkan ke website

Di `.env.local` root:

```bash
AI_SERVICE_URL=http://localhost:8000
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8000
```

Restart `npm run dev`. Buka `/ai-assistant` dan coba salah satu contoh pertanyaan.

### 6.4 Latih ulang model (opsional)

```bash
cd ai-service
python scripts/build_dataset.py   # opsional, membuat ulang dataset
python scripts/train_model.py     # melatih & membandingkan model
pytest -q                         # 193 test
```

Output training:

- `models/tfidf_logreg.joblib`
- `models/tfidf_linearsvc.joblib`
- `models/best_model.joblib`
- `models/model_metadata.json`

Jika katalog menu berubah di `src/lib/menu-seed-data.ts`, ekspor ulang:

```bash
npm run ai:export-catalog
```

---

## 7. Seed Menu dan Data Dummy

### 7.1 Seed menu resmi

Sudah dijelaskan di [§4.3](#43-seed-katalog-menu). Hasilnya 57 item tanpa data transaksi.

### 7.2 Import data dummy (opsional, untuk demo)

Folder [`supabase/dummy/`](../supabase/dummy/) berisi data uji coba **1 Sep – 10 Des 2026**.

Jalankan **berurutan** di SQL Editor:

1. `01-penjualan-2026-09.sql`
2. `02-penjualan-2026-10.sql`
3. `03-penjualan-2026-11.sql`
4. `04-penjualan-2026-12.sql`
5. `05-pengeluaran.sql`
6. `06-persediaan-stok.sql`

Ringkasan data:

| Bulan | Transaksi | Pemasukan | Pengeluaran | Selisih Bersih |
|---|---:|---:|---:|---:|
| September 2026 | 869 | Rp13.064.000 | Rp10.519.400 | Rp2.544.600 |
| Oktober 2026 | 990 | Rp14.162.500 | Rp10.557.100 | Rp3.605.400 |
| November 2026 | 975 | Rp14.368.000 | Rp12.181.300 | Rp2.186.700 |
| Desember 2026 (1–10) | 299 | Rp4.187.000 | Rp2.360.200 | Rp1.826.800 |

Total: **3.133 transaksi**, **5.685 baris item**, **247 pengeluaran**, **1.438 pergerakan stok**.

Gunakan [`RINGKASAN-DATA-DUMMY.md`](../supabase/dummy/RINGKASAN-DATA-DUMMY.md) untuk mencocokkan Dashboard, Laporan, dan jawaban AI.

### 7.3 Hapus data dummy

Jalankan [`99-hapus-data-dummy.sql`](../supabase/dummy/99-hapus-data-dummy.sql) di SQL Editor.

Script ini:

- menghapus transaksi/pengeluaran/pergerakan stok ber-ID `demo-`,
- mengembalikan stok ke `NULL` hanya untuk produk yang seluruh riwayat stoknya dummy,
- **tidak** menyentuh data asli.

---

## 8. Verifikasi End-to-End

### Website

- [ ] Halaman login terbuka tanpa peringatan konfigurasi.
- [ ] Login owner berhasil dan diarahkan ke `/dashboard`.
- [ ] Dashboard menampilkan angka; tidak ada peringatan penyimpanan lokal.
- [ ] Buat transaksi POS, konfirmasi, lalu refresh - data tetap ada.
- [ ] Struk bisa dicetak/disimpan sebagai PDF.
- [ ] Riwayat transaksi menampilkan transaksi baru.
- [ ] Edit/hapus transaksi memperbarui dashboard dan laporan.
- [ ] Tambah/edit/hapus menu dan kategori.
- [ ] Isi stok awal, stok masuk, stok keluar, dan opname.
- [ ] Tambah/edit/hapus pengeluaran.
- [ ] Laporan bulanan menampilkan rekap; ekspor CSV, Excel, dan PDF berhasil.
- [ ] AI Assistant menjawab pertanyaan dan membuat draft.
- [ ] Simpan draft AI; transaksi muncul di riwayat.
- [ ] Audit Log mencatat aktivitas.
- [ ] Logout; route bisnis tidak bisa diakses tanpa login.

### Layanan AI

- [ ] `GET /api/v1/health` → `status: "ok"`, `model_loaded: true`.
- [ ] `POST /api/v1/parse-transactions` → `drafts` terisi.
- [ ] `POST /api/v1/chat` → `status: "SUCCESS"` dan `answer`.
- [ ] Pertanyaan di luar konteks → `OUT_OF_CONTEXT`.
- [ ] Input kosong → `INCOMPLETE`/422 dengan pesan jelas.
- [ ] Jika Gemini gagal, fallback aturan tetap menjawab.

### Perintah verifikasi

```bash
npm test
npm run typecheck
npm run build

cd ai-service
.venv/bin/python -m pytest -q
```

Hasil terakhir: **7/7 rangkaian npm test**, **193 pytest**, typecheck lulus.

---

## 9. Perintah Penting

| Perintah | Lokasi | Kegunaan |
|---|---|---|
| `npm run dev` | root | Jalankan Next.js |
| `npm run build` | root | Build produksi |
| `npm start` | root | Jalankan hasil build |
| `npm test` | root | 7 rangkaian uji kalkulasi |
| `npm run test:ai-period` | root | Uji resolver periode AI |
| `npm run typecheck` | root | TypeScript strict |
| `npm run seed` | root | Seed 3 kategori + 57 menu |
| `npm run ai:export-catalog` | root | Ekspor katalog untuk AI |
| `npx tsx scripts/generate-dummy-data.ts` | root | Regenerasi file SQL data dummy |
| `uvicorn app.main:app --reload --port 8000` | `ai-service` | Jalankan FastAPI |
| `pytest -q` | `ai-service` | 193 test |
| `python scripts/train_model.py` | `ai-service` | Latih & bandingkan model |

> Script data dummy dibuat dengan TypeScript. Jalankan `npx tsx scripts/generate-dummy-data.ts` dari root jika ingin membuat ulang file SQL dummy.

---

## 10. Mode Penyimpanan Data

Aplikasi memiliki dua mode penyimpanan.

### 10.1 Mode Supabase (normal)

- Data disimpan di PostgreSQL.
- Bisa diakses dari beberapa perangkat.
- Data tetap ada meskipun browser dibersihkan.
- Digunakan untuk pemakaian normal.

Ciri: tidak ada peringatan penyimpanan lokal.

### 10.2 Mode Local Fallback

- Data disimpan di `localStorage` browser.
- Hanya terlihat di browser tersebut.
- Tidak dibagi ke perangkat lain.
- Bisa hilang jika cache/data browser dibersihkan.
- Muncul jika **login Supabase berhasil**, tetapi tabel/RLS/query database bermasalah.

Ciri: muncul peringatan **“Menggunakan penyimpanan lokal”**.

**Penting:** local fallback **bukan** mode tanpa login. Jika kredensial Supabase belum dikonfigurasi, aplikasi menampilkan status `UNCONFIGURED` dan **tidak mengizinkan akses** ke data bisnis. Jadi:

| Kondisi | Perilaku |
|---|---|
| Supabase URL/key kosong | Login diblokir, halaman menampilkan panduan konfigurasi |
| Login berhasil, query DB gagal | Data memakai local fallback + peringatan |
| Login berhasil, query DB normal | Mode Supabase |

Jika muncul peringatan local fallback:

1. Jangan lanjutkan input data penting.
2. Periksa schema, RLS, role owner, dan key Supabase.
3. Setelah diperbaiki, logout/login ulang.

---

## 11. Troubleshooting

| Gejala | Kemungkinan penyebab | Solusi |
|---|---|---|
| Halaman login: “Supabase belum dikonfigurasi” | `.env.local` kosong/salah | Isi URL + key, restart `npm run dev` |
| Login gagal “Email atau kata sandi salah” | Kredensial salah | Periksa email/password; reset dari dashboard Supabase |
| Login sukses, data kosong | `app_metadata.role` belum owner | Jalankan SQL role, logout/login ulang |
| “Menggunakan penyimpanan lokal” | Query Supabase gagal/RLS menolak | Cek schema, role, key, console browser |
| `npm run seed` gagal | Service role key kosong / env tidak diekspor | `set -a; source .env.local; set +a; npm run seed` atau pakai `seed.sql` |
| “Policy already exists” | Memakai schema lama/custom | Periksa dan hapus policy lama, atau gunakan migration |
| AI 503 | `AI_SERVICE_URL` kosong/salah atau service mati | Jalankan FastAPI, isi URL, restart Next.js |
| AI timeout | Cold start / service lambat | Hangatkan service, cek timeout proxy |
| AI health `degraded` | Model `.joblib` tidak ditemukan | Pastikan folder `models/` lengkap |
| Draft AI tidak menyimpan | Draft `INCOMPLETE`/`OUT_OF_CONTEXT` | Perbaiki teks atau catat manual |
| Data berbeda antar perangkat | Local fallback | Perbaiki Supabase/RLS |
| Ekspor gagal | Browser memblokir unduhan / data kosong | Cek console, coba periode lain |
| `npm run build` gagal | Type error / env tidak terbaca | Jalankan `npm run typecheck`, cek log |

Jika masih bermasalah, buka [Panduan Deployment](DEPLOYMENT.md) untuk panduan production dan troubleshooting.

---

## Dokumen Terkait

- [Gambaran Proyek](GAMBARAN_PROYEK.md)
- [Panduan Pengguna](PANDUAN_PENGGUNA.md)
- [Kamus Data](KAMUS_DATA.md)
- [Integrasi AI](INTEGRASI_AI.md)
- [Panduan Deployment](DEPLOYMENT.md)
- [Service AI](../ai-service/README.md)

---

*Terakhir diperbarui: 15 Desember 2026.*
