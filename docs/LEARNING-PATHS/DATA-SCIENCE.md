# Learning Path Data Science

**Tim A26-CS187 · Capstone Asah 2026 · Warcoffe 13 Management System**

Dokumen ini memetakan checklist **Data Science** dari CSV capstone ke data, analisis, dashboard, dataset AI, dan model yang ada di repository - lengkap dengan bukti dan gap.

> Indeks semua path: [Learning Paths](README.md). Kamus data: [Kamus Data](../KAMUS_DATA.md). Dataset AI: [Kamus Data §7](../KAMUS_DATA.md#7-dataset-ai).

---

## Daftar Isi

1. [Peran dan Ruang Lingkup](#1-peran-dan-ruang-lingkup)
2. [Alur Data](#2-alur-data)
3. [Main Quest](#3-main-quest)
4. [Side Quest - Dasbor untuk Memantau Bisnis](#4-side-quest---dasbor-untuk-memantau-bisnis)
5. [Side Quest - Penyediaan Data untuk Model AI](#5-side-quest---penyediaan-data-untuk-model-ai)
6. [Side Quest - Model Prediksi untuk Fitur Aplikasi](#6-side-quest---model-prediksi-untuk-fitur-aplikasi)
7. [Pertanyaan Bisnis dan Temuan](#7-pertanyaan-bisnis-dan-temuan)
8. [Bukti Implementasi](#8-bukti-implementasi)
9. [Cara Verifikasi](#9-cara-verifikasi)
10. [Gap dan Rencana Tindak Lanjut](#10-gap-dan-rencana-tindak-lanjut)
11. [Ringkasan Status](#11-ringkasan-status)

---

## 1. Peran dan Ruang Lingkup

Learning path Data Science bertanggung jawab pada:

- perumusan masalah UMKM dan peran data,
- pertanyaan bisnis yang dapat dijawab data,
- pengolahan/pembersihan data (data wrangling),
- analisis dan penyajian temuan,
- penyediaan data untuk model AI,
- kamus data dan pembagian train/test,
- model prediksi/klasifikasi yang dipakai fitur aplikasi.

**Kontribusi utama di repo:**

- Data dummy + ringkasan: `supabase/dummy/`.
- Dataset AI + manual test: `ai-service/data/`.
- Kamus data & ERD: `docs/KAMUS_DATA.md`, `supabase/schema.sql`.
- Dashboard & laporan: `src/app/dashboard/`, `src/app/reports/`.
- Model klasifikasi: `ai-service/app/ml/`, `ai-service/models/`.
- Notebook evaluasi: `ai-service/notebooks/train_text_classifier.ipynb`.

**Bukan tanggung jawab DS:**

- Membangun komponen UI dari nol (Full-Stack).
- Melatih model generatif Gemini (Gen AI).
- Mengelola deployment (ops).

---

## 2. Alur Data

```mermaid
flowchart LR
  M["Katalog menu UMKM<br/>57 item"] --> D["Data dummy<br/>3 bulan"]
  M --> T["Dataset training AI<br/>1.293 sampel"]
  D --> DB[("Supabase")]
  DB --> R["Dashboard & Laporan"]
  DB --> C["Context chat AI"]
  T --> ML["Model klasifikasi"]
  ML --> A["Draft transaksi AI"]
```

### Peran data

| Data | Peran |
|---|---|
| Katalog menu | Sumber label kategori + harga |
| Transaksi & pengeluaran | Bahan dashboard, laporan, dan chat |
| Data dummy | Demonstrasi + pengujian tanpa data pelanggan |
| Dataset AI | Melatih model kategori menu |
| Manual test | Evaluasi independen |

---

## 3. Main Quest

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Mengidentifikasi & menganalisis masalah UMKM bersama tim dan menjelaskan peran data | ✅ | [Gambaran Proyek](../GAMBARAN_PROYEK.md), [Kamus Data §1](../KAMUS_DATA.md#1-sumber-data) | Masalah dicatat; peran data dijelaskan |
| 2 | Merumuskan pertanyaan bisnis yang dapat dijawab melalui analisis data | ✅ | [§7](#7-pertanyaan-bisnis-dan-temuan), Dashboard, Laporan, contoh pertanyaan AI | Omzet, pengeluaran, menu terlaris, stok menipis, perbandingan bulan |
| 3 | Melakukan seluruh tahapan pengolahan data (data wrangling) | 🟡 | `scripts/generate-dummy-data.ts`, `supabase/dummy/`, `ai-service/scripts/build_dataset.py` | Ada pembuatan, validasi, normalisasi, dan agregasi data; belum ada notebook DS formal yang mendokumentasikan seluruh tahap |
| 4 | Mengolah & menganalisis data untuk menjawab pertanyaan bisnis, disertai penjelasan proses dan hasil | 🟡 | `RINGKASAN-DATA-DUMMY.md`, `src/app/dashboard/page.tsx`, `src/app/reports/page.tsx` | Hasil analisis tersedia (rekap bulanan, menu terlaris, pengeluaran); narasi proses belum formal |
| 5 | Menyajikan temuan & rekomendasi yang mudah dipahami dan relevan | 🟡 | `RINGKASAN-DATA-DUMMY.md`, laporan bulanan, chat AI, [§7.3](#73-interpretasi-dan-rekomendasi) | Temuan & interpretasi tersaji di dokumen/dashboard/laporan/chat; rekomendasi belum berupa panel khusus di aplikasi |
| 6 | Menyediakan data/hasil analisis yang dapat dipakai anggota tim lain + cara penggunaannya | ✅ | `ai-service/data/menu_catalog.json`, `training_samples.csv`, [Kamus Data](../KAMUS_DATA.md), seed SQL | Format jelas; cara pakai terdokumentasi |
| 7 | Memeriksa ketepatan data & hasil analisis sebelum dipakai | ✅ | `scripts/test-calculations.ts` (uji 1, 4, 7), `RINGKASAN-DATA-DUMMY.md`, CHECK constraint | Validasi kalkulasi, integritas seed, dan angka pembanding dummy |

**Skor Main Quest:** ✅ 4 · 🟡 3 · ⬜ 0 (dari 7)

---

## 4. Side Quest - Dasbor untuk Memantau Bisnis

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Mengembangkan dasbor interaktif memakai Streamlit atau teknologi visualisasi lain | ✅ | `src/app/dashboard/page.tsx`, `src/app/reports/page.tsx`, Recharts | Memakai dashboard Next.js + Recharts, bukan Streamlit - termasuk “teknologi visualisasi lain yang sesuai” |
| 2 | Menampilkan indikator bisnis dan filter yang relevan | ✅ | Dashboard, `src/components/ui/period-filter.tsx` | Penjualan, pemasukan, pengeluaran, selisih, transaksi, tren, menu terlaris, stok; filter Hari/Minggu/Bulan/Rentang |
| 3 | Menyediakan pembaruan data melalui unggahan file atau koneksi ke sumber data | ⬜ | - | Data diperbarui lewat CRUD aplikasi/Supabase; belum ada upload CSV/Excel di dashboard |
| 4 | Memprioritaskan data primer UMKM; jika dummy, beri label jelas + sumber/keterbatasan | ✅ | `src/lib/menu-seed-data.ts`, `supabase/dummy/`, `is_demo`, [Kamus Data §2](../KAMUS_DATA.md#2-label-data-dummy) | Katalog menu = data UMKM; transaksi dummy diberi label + ringkasan + cara hapus |
| 5 | Mengintegrasikan dasbor ke aplikasi web bersama Full-Stack | ✅ | Dashboard dan laporan berada di aplikasi yang sama | Satu aplikasi, satu login |

**Skor bagian:** ✅ 4 · 🟡 0 · ⬜ 1 (dari 5)

---

## 5. Side Quest - Penyediaan Data untuk Model AI

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Menyepakati kebutuhan/format data dengan Gen AI; data dummy/publik diberi label + sumber/keterbatasan | ✅ | `ai-service/data/menu_catalog.json`, `training_samples.csv`, [Kamus Data §7](../KAMUS_DATA.md#7-dataset-ai) | Format `text,label,item_id,template`; sumber & keterbatasan dijelaskan |
| 2 | Melakukan pelabelan, transformasi, atau feature engineering sesuai kebutuhan model | ✅ | `ai-service/scripts/build_dataset.py`, `ai-service/app/ml/dataset.py` | Label 3 kategori; variasi template; normalisasi teks |
| 3 | Menyusun kamus data/penjelasan isi dataset | ✅ | [Kamus Data](../KAMUS_DATA.md), `supabase/schema.sql`, `ai-service/README.md` | 7 tabel + dataset AI dijelaskan |
| 4 | Menyiapkan pembagian data training/testing dan mencegah kebocoran | ✅ | `model_metadata.json`, `ai-service/app/ml/training.py` | Random split, group split per item, manual test, 5-fold SGKF |

**Skor bagian:** ✅ 4 · 🟡 0 · ⬜ 0 (dari 4)

---

## 6. Side Quest - Model Prediksi untuk Fitur Aplikasi

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Mengembangkan model classification/regression/forecasting sesuai kebutuhan fitur | ✅ | `ai-service/models/best_model.joblib`, `ai-service/app/ml/predictor.py` | Klasifikasi kategori menu (3 kelas) |
| 2 | Melakukan feature engineering dan mengevaluasi pengaruhnya terhadap kinerja | 🟡 | `ai-service/app/ml/training.py`, `model_metadata.json` | TF-IDF word+char dan hyperparameter diatur; belum ada eksperimen ablasi terpisah |
| 3 | Menguji model pada data yang tidak dipakai training dengan pembagian & metrik sesuai | ✅ | `model_metadata.json` (random/group/manual test) | Macro-F1, accuracy, confusion matrix |
| 4 | Membandingkan hasil model dan menjelaskan keterbatasan jika >1 model | ✅ | `model_metadata.json`, [Gen AI §7](GEN-AI.md#7-bukti-model-dan-evaluasi) | LogReg vs Linear SVC + keterbatasan group split |
| 5 | Mengintegrasikan hasil prediksi ke aplikasi web bersama Full-Stack | ✅ | `src/app/ai-assistant/page.tsx`, `src/lib/ai-adapter.ts`, `src/app/api/ai/*` | `predicted_category` + confidence tampil di draft |

**Skor bagian:** ✅ 4 · 🟡 1 · ⬜ 0 (dari 5)

---

## 7. Pertanyaan Bisnis dan Temuan

### 7.1 Pertanyaan yang dapat dijawab

| Pertanyaan | Data | Jawaban di aplikasi |
|---|---|---|
| Berapa pemasukan bulan ini? | `sales_transactions` | Dashboard, Laporan, chat |
| Berapa pengeluaran bulan ini? | `expenses` | Dashboard, Laporan, chat |
| Berapa selisih bersih? | Keduanya | Dashboard, Laporan, chat |
| Menu apa yang paling laris? | `sales_transaction_items` | Dashboard, Laporan, chat |
| Produk apa yang stoknya menipis? | `menu_items` | Dashboard, sidebar, chat |
| Bagaimana tren harian? | Tanggal transaksi | Grafik dashboard/laporan |
| Bagaimana perbandingan bulan? | Riwayat bulanan | Chat AI |
| Berapa transaksi pada periode? | `sales_transactions` | Dashboard, Laporan |
| Berapa pengeluaran per kategori? | `expenses.category` | Laporan/ringkasan dummy |

### 7.2 Temuan dari data dummy (1 Sep – 10 Des 2026)

**Rekap bulanan:**

| Bulan | Transaksi | Pemasukan | Pengeluaran | Selisih |
|---|---:|---:|---:|---:|
| Sep 2026 | 869 | Rp13.064.000 | Rp10.519.400 | Rp2.544.600 |
| Okt 2026 | 990 | Rp14.162.500 | Rp10.557.100 | Rp3.605.400 |
| Nov 2026 | 975 | Rp14.368.000 | Rp12.181.300 | Rp2.186.700 |
| Des 2026 (1–10) | 299 | Rp4.187.000 | Rp2.360.200 | Rp1.826.800 |

**Menu terlaris:**

- September: Kopi Hitam (145), Teh Manis (109), Indomie Telur (105).
- Oktober: Kopi Hitam (146), Teh Manis (140), Indomie Telur (99).
- November: Kopi Hitam (156), Teh Manis (133), Indomie Telur (85).
- Desember: Teh Manis (50), Teh Botol Original (37), Kopi Hitam (36).

**Pengeluaran:** didominasi **Bahan Baku & Kemasan** pada Sep–Nov (Rp6,9–8,6 juta), diikuti Operasional Warung dan Gas/Listrik/Air. Desember baru parsial, sehingga angkanya lebih kecil (Rp726.200 sampai 10 Des).

**Stok menipis:** Pocari Sweat, Cincau Selasih, Bear Brand Susu, Milo, Dalgona, Seblak Ceker Tulangan.

### 7.3 Interpretasi dan rekomendasi

1. **Kopi Hitam konsisten menjadi menu terlaris** pada Sep–Nov; stok bahan pendukungnya perlu dijaga.
2. **Bahan Baku & Kemasan adalah biaya terbesar**; efisiensi belanja bahan punya dampak paling besar pada selisih.
3. **November memiliki pemasukan tertinggi tetapi selisih lebih rendah dari Oktober** karena pengeluaran naik. Perlu pemeriksaan pos pengeluaran yang meningkat.
4. **Desember baru sebagian** (1–10), sehingga tidak boleh dibandingkan langsung dengan bulan penuh.
5. **Enam produk berstok rendah** perlu restock sebelum habis.

> Rekomendasi di atas adalah contoh interpretasi dari data dummy, bukan klaim kondisi Warcoffe 13 sebenarnya. Data asli akan menggantikan data dummy setelah pemilik mencatat transaksi nyata.

---

## 8. Bukti Implementasi

### Data dan pengolahan

| Aspek | File |
|---|---|
| Katalog menu | `src/lib/menu-seed-data.ts`, `supabase/seed.sql` |
| Generator data dummy | `scripts/generate-dummy-data.ts` |
| SQL data dummy | `supabase/dummy/01-*.sql` … `06-*.sql` |
| Ringkasan & kunci jawaban | `supabase/dummy/RINGKASAN-DATA-DUMMY.md` |
| Hapus data dummy | `supabase/dummy/99-hapus-data-dummy.sql` |
| Dataset training | `ai-service/data/training_samples.csv` |
| Manual test | `ai-service/data/manual_test_samples.csv` |
| Pembuatan dataset | `ai-service/scripts/build_dataset.py` |

### Analisis dan visualisasi

| Aspek | File |
|---|---|
| Dashboard | `src/app/dashboard/page.tsx` |
| Laporan | `src/app/reports/page.tsx` |
| Filter periode | `src/components/ui/period-filter.tsx` |
| Kalkulasi metrik | `src/lib/calculations.ts` |
| Ekspor | `src/lib/report-export.ts` |

### Model

| Aspek | File |
|---|---|
| Training/evaluasi | `ai-service/app/ml/training.py` |
| Notebook | `ai-service/notebooks/train_text_classifier.ipynb` |
| Artifact | `ai-service/models/*.joblib` |
| Metadata | `ai-service/models/model_metadata.json` |
| Inferensi | `ai-service/app/ml/predictor.py` |

---

## 9. Cara Verifikasi

```bash
# 1. Validasi kalkulasi & integritas data
npm test

# 2. Typecheck
npm run typecheck

# 3. Test AI
cd ai-service && pytest -q

# 4. Latih ulang & lihat metadata
python scripts/train_model.py
cat models/model_metadata.json

# 5. Jalankan aplikasi
npm run dev
```

Verifikasi manual:

1. Buka Dashboard → cocokkan angka dengan `RINGKASAN-DATA-DUMMY.md`.
2. Pilih periode berbeda → angka berubah.
3. Buka Laporan → ekspor CSV/XLSX/PDF.
4. Buka AI Assistant → tanyakan menu terlaris/pengeluaran.
5. Buka draft AI → lihat `predicted_category` dan confidence.

---

## 10. Gap dan Rencana Tindak Lanjut

| Gap | Dampak | Rencana |
|---|---|---|
| Tidak ada upload file/koneksi sumber data di dashboard | Item pembaruan data ⬜ | Tambah impor CSV/Excel tervalidasi, atau konektor Supabase |
| Analisis DS belum berbentuk notebook/laporan formal | Item wrangling/analisis 🟡 | Buat notebook DS: profiling, cleaning, EDA, rekomendasi, lampiran |
| Rekomendasi bisnis belum eksplisit di aplikasi | Item temuan 🟡 | Tambah panel “Insight” atau laporan rekomendasi bulanan |
| Feature engineering belum diuji sebagai eksperimen | Item feature engineering 🟡 | Buat ablasi word-only/char-only/gabungan + tuning C/ngram |
| Dashboard memakai Next.js, bukan Streamlit | Sudah ✅ sebagai alternatif | Tidak perlu Streamlit; dokumentasikan alasan teknis |
| Data primer terbatas pada katalog | - | Setelah dipakai pemilik, data asli akan tersedia; dummy tetap berlabel |

---

## 11. Ringkasan Status

| Bagian | ✅ | 🟡 | ⬜ | Total |
|---|---:|---:|---:|---:|
| Main Quest | 4 | 3 | 0 | 7 |
| Dasbor untuk Memantau Bisnis | 4 | 0 | 1 | 5 |
| Penyediaan Data untuk Model AI | 4 | 0 | 0 | 4 |
| Model Prediksi untuk Fitur Aplikasi | 4 | 1 | 0 | 5 |
| **Total** | **16** | **4** | **1** | **21** |

**Persentase terpenuhi:** 16/21 = **76%**.

**Kesimpulan:** kontribusi DS paling kuat pada penyediaan data, dashboard, dataset AI, evaluasi model, dan integrasi prediksi. Gap utama adalah pembaruan data lewat unggahan file serta artefak analisis DS formal (notebook/laporan).

---

## Dokumen Terkait

- [Indeks Learning Paths](README.md)
- [Kamus Data](../KAMUS_DATA.md)
- [Gambaran Proyek](../GAMBARAN_PROYEK.md)
- [Learning Path Gen AI](GEN-AI.md)
- [Ringkasan Data Dummy](../../supabase/dummy/RINGKASAN-DATA-DUMMY.md)
- [Service AI](../../ai-service/README.md)

---

*Terakhir diperbarui: 15 Desember 2026.*
