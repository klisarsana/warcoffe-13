# Pusat Dokumentasi Warcoffe 13

Seluruh dokumentasi project **Warcoffe 13 Management System** (Capstone Asah 2026, Tim A26-CS187) dalam satu tempat.

> Baru pertama kali membuka project? Mulai dari [README utama](../README.md), lalu pilih jalur baca di bawah.

---

## Mulai dari Mana?

| Saya adalah... | Baca berurutan |
|---|---|
| **Pemilik warung** | [Panduan Pengguna](PANDUAN_PENGGUNA.md) → [FAQ](PANDUAN_PENGGUNA.md#16-faq--troubleshooting) |
| **Developer baru** | [Gambaran Proyek](GAMBARAN_PROYEK.md) → [Menjalankan Proyek](MENJALANKAN_PROYEK.md) → [Kamus Data](KAMUS_DATA.md) → [Integrasi AI](INTEGRASI_AI.md) |
| **Reviewer / dosen capstone** | [Gambaran Proyek](GAMBARAN_PROYEK.md) → [Learning Paths](LEARNING-PATHS/README.md) → [Data & Pengujian](../README.md#8-data-dan-pengujian) |
| **Operator / DevOps** | [Menjalankan Proyek](MENJALANKAN_PROYEK.md) → [Panduan Deployment](DEPLOYMENT.md) |
| **AI Engineer / Data Scientist** | [Service AI](../ai-service/README.md) → [Kamus Data](KAMUS_DATA.md) → [Learning Path Gen AI](LEARNING-PATHS/GEN-AI.md) → [Learning Path Data Science](LEARNING-PATHS/DATA-SCIENCE.md) |

---

## Daftar Dokumen

### Dokumentasi produk

| Dokumen | Isi | Target pembaca |
|---|---|---|
| [Gambaran Proyek](GAMBARAN_PROYEK.md) | Latar belakang, masalah, pengguna, fitur, alur bisnis, arsitektur, struktur repo, batasan | Semua pembaca |
| [Panduan Pengguna](PANDUAN_PENGGUNA.md) | Login, dashboard, POS, transaksi, menu, stok, pengeluaran, laporan, AI, audit log, FAQ, glosarium | Pemilik warung |
| [Kamus Data](KAMUS_DATA.md) | Sumber data, ERD, kamus 7 tabel, enum, definisi metrik, dataset AI | Developer, DS, AI Engineer |
| [Integrasi AI](INTEGRASI_AI.md) | Arsitektur integrasi, kontrak endpoint, status, error, timeout, fallback | Full-Stack, AI Engineer |

### Dokumentasi teknis

| Dokumen | Isi | Target pembaca |
|---|---|---|
| [Menjalankan Proyek](MENJALANKAN_PROYEK.md) | Prasyarat, setup Supabase, env, seed, data dummy, run web + AI, verifikasi, troubleshooting | Developer |
| [Panduan Deployment](DEPLOYMENT.md) | Deploy Vercel + Supabase + service AI, opsi hosting gratis, keamanan, rollback | Operator / DevOps |
| [README utama](../README.md) | Ringkasan project, arsitektur, quickstart, status, data & pengujian | Semua pembaca |
| [Service AI](../ai-service/README.md) | Training, evaluasi model, endpoint FastAPI, deployment service AI | AI Engineer |
| [Model Artifacts](../ai-service/models/README.md) | File model, metadata, cara membuat ulang | ML Engineer |

### Dokumentasi learning path

| Dokumen | Isi | Status |
|---|---|---|
| [Ringkasan Learning Paths](LEARNING-PATHS/README.md) | Indeks, matriks status, cara membaca bukti | - |
| [Full-Stack](LEARNING-PATHS/FULL-STACK.md) | Main Quest + Side Quest Full-Stack, bukti, gap | ✅ 15 · 🟡 3 · ⬜ 4 |
| [Gen AI](LEARNING-PATHS/GEN-AI.md) | Main Quest + Side Quest Gen AI, model, evaluasi, gap | ✅ 14 · 🟡 2 · ⬜ 3 |
| [Data Science](LEARNING-PATHS/DATA-SCIENCE.md) | Main Quest + Side Quest Data Science, data, model, gap | ✅ 16 · 🟡 4 · ⬜ 1 |

---

## Ringkasan Project

- **Nama:** Warcoffe 13 Management System
- **Use case:** Sistem Pencatatan Keuangan Bulanan dan Pemantauan Stok UMKM Warcoffe 13
- **Tim:** A26-CS187 - Capstone Project Asah 2026
- **Pengguna:** pemilik Warcoffe 13 (owner-only)
- **Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Supabase, FastAPI, scikit-learn, Gemini (opsional)
- **Modul:** Login, Dashboard, POS, Riwayat Transaksi, Menu, Stok, Pengeluaran, Laporan Bulanan, AI Assistant, Audit Log
- **Data uji:** 3.133 transaksi penjualan dummy (1 Sep – 10 Des 2026), berlabel `is_demo`
- **Deployment live:** web `https://warcoffe-13.vercel.app/` (Vercel), AI service `https://warcoffe-13.onrender.com/` (Render), keep-alive `UptimeRobot` ke `/api/v1/health`
- **Pengujian:** 7/7 rangkaian `npm test`, 193 test Python, typecheck lulus

---

## Konvensi Dokumen

Dokumen di folder ini memakai beberapa konvensi agar mudah dibaca:

- **Bahasa Indonesia** untuk narasi; istilah teknis tetap dalam bahasa aslinya.
- **Tabel** untuk perbandingan, status, dan referensi cepat.
- **Diagram Mermaid** untuk arsitektur dan alur data.
- **Callout** `>` untuk peringatan atau catatan penting.
- **Status learning path:** ✅ terpenuhi, 🟡 sebagian, ⬜ belum - selalu disertai bukti file/perintah.

---

## Verifikasi Cepat

```bash
# dari root repository
npm test                 # 7 rangkaian uji kalkulasi
npm run typecheck        # TypeScript strict
cd ai-service && pytest -q   # 193 test layanan AI
```

Hasil terakhir: **15 Desember 2026** - semua lulus.

---

*Terakhir diperbarui: 15 Desember 2026.*
