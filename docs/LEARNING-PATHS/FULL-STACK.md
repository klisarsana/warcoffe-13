# Learning Path Full-Stack

**Tim A26-CS187 · Capstone Asah 2026 · Warcoffe 13 Management System**

Dokumen ini memetakan checklist **Full-Stack (Front End and Back End)** dari CSV capstone ke implementasi nyata di repository, lengkap dengan bukti, status, dan gap.

> Indeks semua path: [Learning Paths](README.md). Ringkasan project: [Gambaran Proyek](../GAMBARAN_PROYEK.md).

---

## Daftar Isi

1. [Peran dan Ruang Lingkup](#1-peran-dan-ruang-lingkup)
2. [Arsitektur yang Relevan](#2-arsitektur-yang-relevan)
3. [Main Quest](#3-main-quest)
4. [Side Quest - Arsitektur & Teknologi](#4-side-quest---arsitektur--teknologi)
5. [Side Quest - Integrasi & Data](#5-side-quest---integrasi--data)
6. [Side Quest - Keandalan](#6-side-quest---keandalan)
7. [Side Quest - Pengalaman Pengguna](#7-side-quest---pengalaman-pengguna)
8. [Side Quest - Kolaborasi & Distribusi](#8-side-quest---kolaborasi--distribusi)
9. [Bukti Implementasi](#9-bukti-implementasi)
10. [Cara Verifikasi](#10-cara-verifikasi)
11. [Gap dan Rencana Tindak Lanjut](#11-gap-dan-rencana-tindak-lanjut)
12. [Ringkasan Status](#12-ringkasan-status)

---

## 1. Peran dan Ruang Lingkup

Learning path Full-Stack bertanggung jawab membangun:

- antarmuka web yang dipakai pemilik,
- alur autentikasi dan proteksi halaman,
- integrasi database dan penyimpanan,
- kalkulasi bisnis dan ekspor laporan,
- jembatan ke layanan AI tim Gen AI,
- kualitas UI/UX dan penanganan error.

**Kontribusi utama di repo:**

- Seluruh halaman di `src/app/` kecuali logika model AI.
- Komponen UI di `src/components/`.
- Context/provider di `src/context/`.
- Kalkulasi dan adapter di `src/lib/`.
- Schema database di `supabase/schema.sql`.
- Test kalkulasi di `scripts/test-calculations.ts`.

**Bukan tanggung jawab Full-Stack:**

- Melatih model klasifikasi (Gen AI/DS).
- Menyusun dataset training (DS/Gen AI).
- Men-deploy service FastAPI (Gen AI/ops).

---

## 2. Arsitektur yang Relevan

```mermaid
flowchart LR
  B["Browser"] --> N["Next.js 15 App Router"]
  N --> A["Supabase Auth"]
  N --> D[("Supabase PostgreSQL")]
  N --> R["Route Handler /api/ai/*"]
  R --> F["FastAPI AI Service"]
```

**Poin arsitektur:**

- Next.js menangani UI, routing, kalkulasi tampilan, ekspor, dan proxy AI.
- Supabase menangani Auth + database + RLS.
- FastAPI terpisah untuk model AI.
- Browser tidak memanggil FastAPI langsung.

---

## 3. Main Quest

> **Minimum Viable Product (MVP) / Checklist Wajib**

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Menyelesaikan satu masalah UMKM yang jelas untuk pengguna yang spesifik | ✅ | [README](../../README.md), [Gambaran Proyek](../GAMBARAN_PROYEK.md) | Masalah pencatatan keuangan/stok Warcoffe 13; pengguna = pemilik |
| 2 | Memiliki minimal 2 fitur utama yang menjawab masalah | ✅ | `src/app/pos/page.tsx`, `src/app/expenses/page.tsx`, `src/app/reports/page.tsx`, `src/app/stock/page.tsx` | POS, pengeluaran, stok, laporan |
| 3 | Memberikan hasil yang sesuai dengan aksi/input pengguna | ✅ | `src/lib/calculations.ts`, `scripts/test-calculations.ts` | Uji 3–5 memvalidasi keranjang, rekap, stok, format Rupiah |
| 4 | Memberi tanda jelas saat aksi berhasil, gagal, atau sedang diproses | ✅ | `src/app/pos/page.tsx`, `src/context/warcoffe-context.tsx`, `src/app/ai-assistant/page.tsx` | Modal konfirmasi, feedback sukses/error, spinner loading |
| 5 | Mudah digunakan pelaku UMKM dengan panduan yang jelas | ✅ | [Panduan Pengguna](../PANDUAN_PENGGUNA.md), teks bantuan di `src/app/stock/page.tsx` | Bahasa Indonesia, alur bertahap, FAQ |
| 6 | Dapat diakses publik secara online melalui browser, termasuk ponsel | ✅ | `vercel.json`, [Panduan Deployment](../DEPLOYMENT.md) | **URL publik:** `https://warcoffe-13.vercel.app/`; aplikasi online dan terverifikasi |

**Skor Main Quest:** ✅ 6 · 🟡 0 · ⬜ 0 (dari 6)

---

## 4. Side Quest - Arsitektur & Teknologi

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Front-end dan back-end dibangun terpisah (decoupled) dan terhubung lewat networking call | 🟡 | Next.js + Supabase + FastAPI | Layanan AI terpisah via HTTP; aplikasi web utama masih monolit Next.js dengan Supabase, bukan FE/BE terpisah penuh |
| 2 | Front-end dibangun dengan module bundler (Vite/Webpack) | ✅ | `package.json` (Next.js 15), `next.config.ts` | Next.js memakai bundler bawaan (webpack/Turbopack) |
| 3 | Back-end dibangun dengan Express dan URL API sesuai konvensi | ⬜ | - | Tidak memakai Express. Memakai Next.js Route Handlers + FastAPI `/api/v1/*` |
| 4 | Antarmuka memakai CSS framework dan UI component modern | ✅ | `tailwind.config.ts`, `src/components/`, `lucide-react`, `recharts` | Tailwind + komponen kustom + ikon + grafik |
| 5 | Networking calls memakai Axios | ⬜ | `src/lib/ai-adapter.ts` | Memakai `fetch` native, bukan Axios |

**Skor bagian:** ✅ 2 · 🟡 1 · ⬜ 2 (dari 5)

---

## 5. Side Quest - Integrasi & Data

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Data tersimpan secara persisten | ✅ | `src/lib/supabase.ts`, `supabase/schema.sql` | Supabase PostgreSQL; local fallback untuk kegagalan query |
| 2 | Layanan Gen AI diakses melalui backend, bukan langsung dari frontend | ✅ | `src/app/api/ai/*/route.ts`, `src/lib/ai-adapter.ts` | Browser memanggil `/api/ai/*`, proxy meneruskan ke FastAPI |
| 3 | Hasil tim Data Science (dasbor, prediksi, rekomendasi) tampil pada fitur relevan | 🟡 | `src/app/dashboard/page.tsx`, `src/app/reports/page.tsx`, draft AI di `src/app/ai-assistant/page.tsx` | Dashboard/laporan tersedia; belum ada artefak DS terpisah (mis. Streamlit) yang diintegrasikan |
| 4 | Riwayat hasil layanan Gen AI tersimpan di database | ⬜ | `src/hooks/use-persistent-chat-history.ts` | Riwayat chat hanya di `sessionStorage`, tidak ada tabel/kolom database |

**Skor bagian:** ✅ 2 · 🟡 1 · ⬜ 1 (dari 4)

---

## 6. Side Quest - Keandalan

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Backend memvalidasi data menggunakan schema validation (seperti Joi) | 🟡 | `supabase/schema.sql` (CHECK constraint), `src/context/warcoffe-context.tsx`, `ai-service/app/schemas/*.py` (Pydantic) | Validasi berlapis ada, tetapi tidak memakai Joi/Zod di backend Next.js |
| 2 | Menangani kegagalan aplikasi maupun layanan Gen AI/DS dengan pesan yang jelas | ✅ | `src/app/api/ai/chat/route.ts`, `src/app/api/ai/parse-transactions/route.ts`, `src/lib/ai-adapter.ts`, UI error di `src/app/ai-assistant/page.tsx` | 503/502 + pesan ramah; fitur inti tetap jalan; fallback chat |

**Skor bagian:** ✅ 1 · 🟡 1 · ⬜ 0 (dari 2)

---

## 7. Side Quest - Pengalaman Pengguna

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Mockup dibuat sebelum pengembangan | ⬜ | - | Tidak ada file mockup/Figma/desain di repo. Perlu konfirmasi tim jika mockup dibuat di luar repo |
| 2 | Antarmuka responsif dengan keputusan desain yang jelas, bukan sekadar template umum | ✅ | `src/components/layout/app-shell.tsx`, `src/app/globals.css`, `tailwind.config.ts` | Tema Espresso/Cream/Caramel, layout responsif, navigasi mobile, komponen konsisten |

**Skor bagian:** ✅ 1 · 🟡 0 · ⬜ 1 (dari 2)

---

## 8. Side Quest - Kolaborasi & Distribusi

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Riwayat kode dikelola dengan Git dan GitHub | ✅ | `.git/`, remote `github.com:klisarsana/warcoffe-13.git`, riwayat commit | Branch `main`, commit aktif |
| 2 | Kontrak API/format data disepakati dengan tim Gen AI dan Data Science sebelum pengembangan | ✅ | [Integrasi AI](../INTEGRASI_AI.md), [Kontrak API](../../README.md#kontrak-integrasi-api), `src/lib/ai-adapter.ts`, `ai-service/app/schemas/` | Kontrak endpoint, request/response, status/error, dan timeout terdokumentasi; dipakai dua sisi; sudah ada sejak commit awal sebelum kode AI service |
| 3 | Aplikasi di-deploy ke layanan gratis/free tier | ✅ | `vercel.json`, [Panduan Deployment](../DEPLOYMENT.md) | **URL publik:** `https://warcoffe-13.vercel.app/` (Vercel Hobby), `https://warcoffe-13.onrender.com/` (Render Free); aplikasi online; service AI dijaga tetap hangat oleh UptimeRobot ke `/api/v1/health` setiap 5 menit |

**Skor bagian:** ✅ 3 · 🟡 0 · ⬜ 0 (dari 3)

---

## 9. Bukti Implementasi

### 9.1 Halaman dan fitur

| Fitur | File |
|---|---|
| Login owner | `src/app/page.tsx`, `src/context/auth-context.tsx`, `src/lib/auth.ts` |
| Dashboard | `src/app/dashboard/page.tsx` |
| POS | `src/app/pos/page.tsx` |
| Riwayat transaksi | `src/app/transactions/page.tsx` |
| Menu | `src/app/menu/page.tsx` |
| Stok | `src/app/stock/page.tsx` |
| Pengeluaran | `src/app/expenses/page.tsx` |
| Laporan + ekspor | `src/app/reports/page.tsx`, `src/lib/report-export.ts` |
| AI Assistant | `src/app/ai-assistant/page.tsx` |
| Audit log | `src/app/audit-log/page.tsx` |

### 9.2 Data dan keamanan

| Aspek | File |
|---|---|
| Schema 7 tabel | `supabase/schema.sql` |
| Seed 57 menu | `supabase/seed.sql`, `src/lib/menu-seed-data.ts` |
| RLS owner-only | `supabase/schema.sql` |
| Persistensi + fallback | `src/lib/supabase.ts`, `src/context/warcoffe-context.tsx` |
| Audit log append-only | `supabase/schema.sql`, `src/context/warcoffe-context.tsx` |

### 9.3 Integrasi AI

| Aspek | File |
|---|---|
| Adapter + endpoint | `src/lib/ai-adapter.ts` |
| Proxy chat | `src/app/api/ai/chat/route.ts` |
| Proxy draft tunggal | `src/app/api/ai/parse-transaction/route.ts` |
| Proxy draft multi | `src/app/api/ai/parse-transactions/route.ts` |
| Kontrak tipe | `src/types/warcoffe.ts` |

### 9.4 Kualitas

| Aspek | File |
|---|---|
| Test kalkulasi | `scripts/test-calculations.ts` |
| Test periode AI | `scripts/test-ai-period-resolver.ts` |
| TypeScript strict | `tsconfig.json` |
| Build | `next.config.ts`, `vercel.json` |

---

## 10. Cara Verifikasi

```bash
# 1. Test kalkulasi & validasi bisnis
npm test

# 2. Typecheck
npm run typecheck

# 3. Test resolver periode AI
npm run test:ai-period

# 4. Build produksi
npm run build

# 5. Jalankan aplikasi
npm run dev
```

Verifikasi manual:

1. Login owner → dashboard tampil.
2. Buat transaksi POS → struk muncul, dashboard berubah.
3. Tambah pengeluaran → laporan berubah.
4. Isi stok → peringatan stok menipis muncul.
5. Ekspor CSV/XLSX/PDF.
6. Matikan service AI → halaman AI memberi pesan jelas; fitur inti tetap jalan.
7. Logout → route bisnis terproteksi.

---

## 11. Gap dan Rencana Tindak Lanjut

> **Sudah selesai:** akses publik dan deployment sudah ✅ — website `https://warcoffe-13.vercel.app/` (Vercel), layanan AI `https://warcoffe-13.onrender.com/` (Render), dan keep-alive UptimeRobot ke `/api/v1/health` setiap 5 menit.

| Gap | Dampak | Rencana |
|---|---|---|
| Tidak memakai Express | Item Express ⬜ | Tidak perlu dipaksakan; dokumentasikan Next.js Route Handlers sebagai alternatif. Jika dosen mewajibkan Express, buat service terpisah |
| Tidak memakai Axios | Item Axios ⬜ | Bisa diganti Axios, atau dokumentasikan `fetch` sebagai alternatif modern |
| FE/BE utama belum decoupled | Item decoupled 🟡 | Pisahkan API layer jika dibutuhkan; saat ini Supabase + FastAPI sudah memberi pemisahan sebagian |
| Riwayat chat AI tidak di DB | Item riwayat Gen AI ⬜ | Tambah tabel `ai_chat_messages` + simpan pesan dari context |
| Mockup tidak ada di repo | Item mockup ⬜ | Tambahkan tautan Figma/screenshot jika ada |
| Reset 57 seed tidak persisten di Supabase | Bisa membingungkan pengguna | Perbaiki fungsi reset agar upsert ke Supabase, atau tetap dokumentasikan sebagai reset sesi |

---

## 12. Ringkasan Status

| Bagian | ✅ | 🟡 | ⬜ | Total |
|---|---:|---:|---:|---:|
| Main Quest | 6 | 0 | 0 | 6 |
| Arsitektur & Teknologi | 2 | 1 | 2 | 5 |
| Integrasi & Data | 2 | 1 | 1 | 4 |
| Keandalan | 1 | 1 | 0 | 2 |
| Pengalaman Pengguna | 1 | 0 | 1 | 2 |
| Kolaborasi & Distribusi | 3 | 0 | 0 | 3 |
| **Total** | **15** | **3** | **4** | **22** |

**Persentase terpenuhi:** 15/22 = **68%**.

**Kesimpulan:** MVP Full-Stack berjalan dan teruji. **Deployment publik sudah live** (Vercel + Render + UptimeRobot). Gap utama tersisa pada pilihan teknologi (Express/Axios), dan persistensi riwayat chat AI.

---

## Dokumen Terkait

- [Indeks Learning Paths](README.md)
- [Gambaran Proyek](../GAMBARAN_PROYEK.md)
- [Menjalankan Proyek](../MENJALANKAN_PROYEK.md)
- [Panduan Pengguna](../PANDUAN_PENGGUNA.md)
- [Integrasi AI](../INTEGRASI_AI.md)
- [Panduan Deployment](../DEPLOYMENT.md)

---

*Terakhir diperbarui: 15 Desember 2026.*
