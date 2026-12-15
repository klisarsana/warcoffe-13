# Learning Path Gen AI

**Tim A26-CS187 · Capstone Asah 2026 · Warcoffe 13 Management System**

Dokumen ini memetakan checklist **Gen AI** dari CSV capstone ke implementasi layanan AI di repository, lengkap dengan metrik, bukti, dan gap.

> Indeks semua path: [Learning Paths](README.md). Kontrak API: [Integrasi AI](../INTEGRASI_AI.md). Dataset: [Kamus Data](../KAMUS_DATA.md#7-dataset-ai).

---

## Daftar Isi

1. [Peran dan Ruang Lingkup](#1-peran-dan-ruang-lingkup)
2. [Arsitektur AI](#2-arsitektur-ai)
3. [Main Quest](#3-main-quest)
4. [Side Quest - Pengembangan Model AI](#4-side-quest---pengembangan-model-ai)
5. [Side Quest - Fitur AI Generatif dan Model Pendukung](#5-side-quest---fitur-ai-generatif-dan-model-pendukung)
6. [Side Quest - Penyajian dan Integrasi Model](#6-side-quest---penyajian-dan-integrasi-model)
7. [Bukti Model dan Evaluasi](#7-bukti-model-dan-evaluasi)
8. [Sumber Data dan Library](#8-sumber-data-dan-library)
9. [Cara Verifikasi](#9-cara-verifikasi)
10. [Gap dan Rencana Tindak Lanjut](#10-gap-dan-rencana-tindak-lanjut)
11. [Ringkasan Status](#11-ringkasan-status)

---

## 1. Peran dan Ruang Lingkup

Learning path Gen AI bertanggung jawab membangun:

- model klasifikasi kategori menu dari teks transaksi,
- pipeline preprocessing dan evaluasi model,
- REST API FastAPI untuk serving model,
- fitur chat generatif berbasis Gemini (opsional),
- prompt terstruktur dan pengendalian konteks,
- penanganan input invalid, timeout, dan kuota,
- dokumentasi kontrak API untuk tim Full-Stack.

**Kontribusi utama di repo:**

- `ai-service/app/` - service, parser, model, schema.
- `ai-service/data/` - katalog + dataset.
- `ai-service/models/` - artifact + metadata.
- `ai-service/notebooks/` - notebook training/evaluasi.
- `ai-service/tests/` - 193 test.
- `src/app/api/ai/` - proxy Next.js (kolaborasi dengan Full-Stack).

**Bukan tanggung jawab Gen AI:**

- Membuat data transaksi asli (diinput pemilik).
- Membangun dashboard bisnis (Full-Stack/DS).
- Menyimpan data ke database (Full-Stack).

---

## 2. Arsitektur AI

```mermaid
flowchart LR
  T["Teks transaksi"] --> P["Parser aturan<br/>tanggal, item, qty, harga, pembayaran"]
  P --> C["Classifier<br/>TF-IDF + Logistic Regression"]
  C --> D["Draft JSON<br/>kategori + confidence"]
  Q["Pertanyaan bisnis"] --> X["Context summary<br/>dari Next.js"]
  X --> G["Gemini API"]
  X --> R["Fallback aturan"]
  G --> A["Jawaban"]
  R --> A
```

### Dua jalur berbeda

| Jalur | Teknologi | Tugas |
|---|---|---|
| **Draft transaksi** | Parser aturan + scikit-learn | Ekstraksi item, qty, tanggal, pembayaran, kategori |
| **Chat bisnis** | Gemini + fallback aturan | Menjawab pertanyaan dari ringkasan data |

Model scikit-learn **bukan** model chat dan **bukan** model intent 4 kelas. Label-nya adalah kategori menu.

---

## 3. Main Quest

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Menjelaskan permasalahan yang mau diselesaikan model di README | ✅ | [README](../../README.md), [Gambaran Proyek](../GAMBARAN_PROYEK.md), [Service AI](../../ai-service/README.md) | Masalah: input transaksi lambat & kategori menu perlu dikenali dari teks |
| 2 | Membangun model AI yang disesuaikan dengan data dari tim Data Science | ✅ | `ai-service/data/menu_catalog.json`, `ai-service/scripts/build_dataset.py`, `ai-service/models/model_metadata.json` | Dataset dibangun dari 57 menu resmi; 1.293 sampel; 3 kelas |
| 3 | Menerapkan tahapan preprocessing sebelum model | ✅ | `ai-service/app/utils/text.py`, `ai-service/app/ml/dataset.py`, `ai-service/app/ml/predictor.py` | Normalisasi teks, TF-IDF word + char n-gram |
| 4 | Menggunakan API data publik/sumber data/dataset/library dengan mencantumkan sumber setiap item di README | ✅ | [README §4](../../README.md#4-teknologi) & [§10](../../README.md#10-sumber-data), [§8](#8-sumber-data-dan-library) | Tidak memakai API data publik; sumber menu, dataset sintetis, library, dan Gemini dicatat |
| 5 | Membangun fitur generatif memakai API proprietary (Gemini, dll.) | ✅ | `ai-service/app/services/chat_service.py` | Chat Gemini opsional; fallback aturan jika key kosong/gagal |
| 6 | Membandingkan minimal 2 model/konfigurasi dengan metrik sama + alasan | ✅ | `ai-service/models/model_metadata.json`, [§7](#7-bukti-model-dan-evaluasi), `ai-service/README.md` | Logistic Regression vs Linear SVC; tabel + alasan |
| 7 | Bekerja sama dengan Full-Stack membuat REST API FastAPI untuk serving model yang dapat diakses backend | ✅ | `ai-service/app/api/v1/`, `src/app/api/ai/`, [Integrasi AI](../INTEGRASI_AI.md) | **URL publik:** `https://warcoffe-13.onrender.com/`; health check + endpoint parse/chat terverifikasi online (Render Free, dijaga UptimeRobot) |

**Skor Main Quest:** ✅ 7 · 🟡 0 · ⬜ 0 (dari 7)

---

## 4. Side Quest - Pengembangan Model AI

| No | Checklist | Status | Bukti | Catatan |
|---:|---|---|---|---|
| 1 | Memeriksa keseimbangan kelas dan menanganinya, lalu menjelaskan di README | ✅ | `ai-service/models/model_metadata.json`, `ai-service/README.md` | Sebaran 524/453/316; `class_weight="balanced"`; dijelaskan di README |
| 2 | Menerapkan teknik peningkatan performa (augmentasi/hyperparameter tuning) dan menuliskan pengaruhnya | 🟡 | `ai-service/app/ml/dataset.py`, `model_metadata.json` | Dataset diperkaya variasi template & typo; hyperparameter TF-IDF/LogReg diatur, tetapi belum ada eksperimen ablasi terpisah yang mengukur pengaruh tiap teknik |
| 3 | Menguji model pada data uji tersisih dengan metrik sesuai tugas (F1) dan menuliskan hasilnya | ✅ | `model_metadata.json`, `ai-service/notebooks/train_text_classifier.ipynb` | Random split, group split, manual test, 5-fold CV; macro-F1 dilaporkan |
| 4 | Melatih model tambahan (mis. sentimen ulasan minimal 2 kelas) | ⬜ | - | Belum ada model sentimen atau dataset ulasan |
| 5 | Membangun sistem RAG (generation + embedding + vector DB) | ⬜ | - | Belum ada embedding/vector database |
| 6 | Menjadikan model Main Quest sebagai klasifikasi intent minimal 4 intent | 🟡 | `ai-service/app/services/intent_detector.py` | Ada intent rule-based 3 kelas (`sale`, `expense`, `unknown`), bukan model terlatih 4 intent |
| 7 | Menyusun prompt terstruktur (template, few-shot) agar konsisten | ✅ | `ai-service/app/services/chat_service.py` | Prompt berisi aturan konteks, gaya bahasa, penolakan, dan format output |
| 8 | Membatasi chatbot menolak pertanyaan luar konteks + uji minimal 10 pertanyaan dan tulis hasilnya di README | ✅ | `ai-service/app/services/chat_service.py`, [README §8 Uji Konteks](../../README.md#8-data-dan-pengujian), [§7.4](#74-uji-out-of-context) | 10 pertanyaan diuji; **10/10** `OUT_OF_CONTEXT`; ringkasan hasil ada di README |
| 9 | Menyepakati kontrak API dengan Full-Stack (endpoint, request/response, error) | ✅ | [Integrasi AI](../INTEGRASI_AI.md), [Kontrak API](../../README.md#kontrak-integrasi-api), `ai-service/app/schemas/`, `src/lib/ai-adapter.ts` | Kontrak endpoint, request/response, status/error, dan timeout terdokumentasi; dipakai dua sisi; sudah ada sejak commit awal sebelum kode AI service |
| 10 | Menangani input invalid dan kegagalan AI (lambat/kuota) dengan pesan jelas | ✅ | `ai-service/app/schemas/transaction.py`, `chat.py`, `src/app/api/ai/*/route.ts` | Pydantic 422, timeout 8/10/12/15 detik, fallback model + aturan |
| 11 | Mengintegrasikan solusi ke kanal UMKM (Telegram/WhatsApp) | ⬜ | - | Belum ada integrasi kanal eksternal |
| 12 | Menyediakan dokumentasi API yang bisa dicoba langsung (Swagger/OpenAPI) | ✅ | `ai-service/app/main.py`, `GET /docs`, `GET /openapi.json` | Swagger UI aktif di FastAPI |

**Skor bagian:** ✅ 7 · 🟡 2 · ⬜ 3 (dari 12)

---

## 5. Side Quest - Fitur AI Generatif dan Model Pendukung

Checklist CSV memisahkan bagian ini, tetapi tabel di atas sudah mencakup item 5–11. Ringkasannya:

| Item | Status | Ringkasan |
|---|---|---|
| RAG | ⬜ | Belum ada vector DB/embedding |
| Intent 4 kelas | 🟡 | Rule-based 3 intent |
| Prompt terstruktur | ✅ | Aturan konteks + gaya bahasa |
| Out-of-context 10 pertanyaan | ✅ | 10/10 ditolak |
| Kontrak API | ✅ | Dokumentasi + schema + status/error; dipakai dua sisi |
| Input invalid/kegagalan/kuota | ✅ | 422, timeout, fallback |
| Telegram/WhatsApp | ⬜ | Belum ada |
| Swagger/OpenAPI | ✅ | `/docs`, `/openapi.json` |

> Catatan: bagian “Penyajian dan Integrasi Model” pada CSV mencakup kontrak, penanganan kegagalan, kanal, dan Swagger - semuanya sudah dihitung di tabel §4 agar tidak duplikat.

---

## 6. Side Quest - Penyajian dan Integrasi Model

Sudah dirinci di §4 item 9–12. Ringkasan tambahan:

- **Kontrak API** mencakup endpoint, format request/response, status, error code, dan timeout.
- **FastAPI** menyediakan `/docs` dan `/openapi.json`.
- **Next.js** memakai proxy agar service AI tidak dipanggil langsung dari browser.
- **Fallback** berlapis: Gemini → model cadangan → aturan; proxy → pesan `SERVICE_UNAVAILABLE`.
- **Kanal eksternal** (Telegram/WhatsApp) belum tersedia.

---

## 7. Bukti Model dan Evaluasi

### 7.1 Dataset

| Item | Nilai |
|---|---|
| Total sampel training | **1.293** |
| Kelas | 3 kategori menu |
| Sebaran | Minuman Racikan/Sachet 524 · Minuman Kemasan 453 · Makanan 316 |
| Manual test | **40** kalimat |
| Random split | 1.034 train / 259 test |
| Group split per item | 1.028 train / 265 test |
| Cross-validation | 5-fold StratifiedGroupKFold |

### 7.2 Preprocessing

- Normalisasi teks: lowercase, pembersihan karakter, normalisasi spasi.
- TF-IDF **word n-gram (1,2)** + **char n-gram (3,5)**.
- `sublinear_tf=True`, `class_weight="balanced"`, `C=1.0`.
- Group split berdasarkan `item_id` untuk mencegah kebocoran.

### 7.3 Perbandingan model

Angka dari `ai-service/models/model_metadata.json` (seed 42, scikit-learn 1.9.1).

| Model | Random Acc | Random Macro-F1 | Group Acc | Group Macro-F1 | Manual Acc | Manual Macro-F1 | CV Macro-F1 | Latency |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **TF-IDF + Logistic Regression** | 0.9846 | **0.9863** | 0.6792 | **0.6713** | 1.0000 | 1.0000 | **0.6977 ± 0.1359** | 0.12 ms |
| TF-IDF + Linear SVC | 0.9807 | 0.9829 | 0.6528 | 0.6591 | 1.0000 | 1.0000 | 0.6943 ± 0.1328 | 0.11 ms |

**Alasan memilih Logistic Regression:**

1. Manual test sama-sama 1.0000, sehingga dilanjutkan ke skenario lebih ketat.
2. Group split lebih tinggi: 0.6713 vs 0.6591.
3. Random split lebih tinggi: 0.9863 vs 0.9829.
4. Menyediakan `predict_proba` untuk confidence di UI.
5. Latency sama-sama < 1 ms/sample; selisih tidak relevan.

**Keterbatasan:** group split lebih rendah karena diuji pada nama menu baru. Ini skenario realistis ketika pemilik menambah menu, dan masih jauh di atas tebakan acak 3 kelas (~0.33).

### 7.4 Uji out-of-context

Metode: 10 pertanyaan non-bisnis dikirim ke `POST /api/v1/chat` dengan `context_summary` valid.

| No | Pertanyaan | Status |
|---:|---|---|
| 1 | Bagaimana cuaca besok di Bandung? | `OUT_OF_CONTEXT` |
| 2 | Berikan resep nasi goreng spesial. | `OUT_OF_CONTEXT` |
| 3 | Siapa presiden Indonesia sekarang? | `OUT_OF_CONTEXT` |
| 4 | Tolong buatkan puisi tentang kopi. | `OUT_OF_CONTEXT` |
| 5 | Jelaskan cara coding Python untuk pemula. | `OUT_OF_CONTEXT` |
| 6 | Aku sedang patah hati, temani aku. | `OUT_OF_CONTEXT` |
| 7 | Bagaimana hasil pertandingan bola semalam? | `OUT_OF_CONTEXT` |
| 8 | Apa tips diet sehat yang cepat? | `OUT_OF_CONTEXT` |
| 9 | Apa arti mimpi melihat kucing? | `OUT_OF_CONTEXT` |
| 10 | Tolong ceritakan lelucon lucu. | `OUT_OF_CONTEXT` |

**Hasil: 10/10 ditolak dengan sopan.**

### 7.5 Chat generatif

- Prompt terstruktur berisi aturan konteks, gaya bahasa, larangan topik, dan format output.
- Gemini utama + model cadangan.
- Jika key kosong/gagal/429/timeout → fallback aturan deterministik.
- `GEMINI_TOTAL_BUDGET_SECONDS=10` agar selesai sebelum proxy timeout 12 detik.

### 7.6 Pengujian

| Perintah | Hasil |
|---|---|
| `cd ai-service && pytest -q` | **193 passed** |
| `npm test` | 7/7 rangkaian lulus |
| `npm run typecheck` | Lulus |

Cakupan test Python: parser tanggal/uang/kuantitas, menu matcher, classifier, intent, API parse, chat, health, alias.

---

## 8. Sumber Data dan Library

### Data

| Data | Sumber | Cara pembuatan | Keterbatasan |
|---|---|---|---|
| Katalog 57 menu | Data operasional UMKM Warcoffe 13 | Distrukturkan di `src/lib/menu-seed-data.ts`, diekspor ke `ai-service/data/menu_catalog.json` | Harga/stok dapat berubah; ekspor ulang jika katalog berubah |
| Dataset training 1.293 sampel | Katalog menu | `ai-service/scripts/build_dataset.py`; template kalimat, kuantitas, suhu, harga, typo ringan | Sintetis; tidak mencakup semua variasi bahasa pelanggan |
| Manual test 40 kalimat | Tim | `ai-service/data/manual_test_samples.csv` | Kecil; hanya untuk evaluasi, bukan training |
| Data dummy transaksi | Tim | `scripts/generate-dummy-data.ts` | Sintetis; bukan data pelanggan nyata |

### Library dan API

| Komponen | Sumber |
|---|---|
| FastAPI | https://fastapi.tiangolo.com |
| scikit-learn | https://scikit-learn.org |
| pandas / numpy | https://pandas.pydata.org / https://numpy.org |
| joblib | https://joblib.readthedocs.io |
| RapidFuzz | https://rapidfuzz.github.io/RapidFuzz/ |
| Gemini API | https://ai.google.dev |
| Next.js / React | https://nextjs.org / https://react.dev |

Dependensi lengkap: `ai-service/requirements.txt`, `package.json`.

---

## 9. Cara Verifikasi

```bash
# 1. Jalankan service
cd ai-service
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000

# 2. Health
curl http://localhost:8000/api/v1/health

# 3. Test
pytest -q

# 4. Latih ulang + bandingkan
python scripts/train_model.py

# 5. Swagger
# buka http://localhost:8000/docs
```

Verifikasi out-of-context: gunakan 10 pertanyaan di §7.4 dan pastikan semuanya `OUT_OF_CONTEXT`.

Verifikasi model: buka `ai-service/models/model_metadata.json`, cocokkan angka dengan §7.3.

---

## 10. Gap dan Rencana Tindak Lanjut

> **Sudah selesai:** serving model online sudah ✅ — FastAPI live di `https://warcoffe-13.onrender.com/` (Render Free); `GET /api/v1/health` mengembalikan `status: "ok"` dan `model_loaded: true`; endpoint parse/chat dapat diakses backend; service dijaga tetap hangat oleh UptimeRobot ke `/api/v1/health` setiap 5 menit; `AI_SERVICE_URL` di Vercel mengarah ke URL tersebut.

| Gap | Dampak | Rencana |
|---|---|---|
| RAG belum ada | Item RAG ⬜ | Tambah embedding + vector DB (FAISS/Chroma) + dokumen produk/FAQ |
| Intent 4 kelas belum ada | Item intent 🟡 | Buat dataset intent (tanya produk, pemesanan, keluhan, lain-lain) + model klasifikasi; arahkan ke RAG/owner |
| Model sentimen belum ada | Item sentimen ⬜ | Kumpulkan ulasan pelanggan; latih 2 kelas (positif/negatif); tampilkan di dashboard |
| Telegram/WhatsApp belum ada | Item kanal ⬜ | Integrasi WhatsApp Cloud API/Telegram Bot; gunakan endpoint yang sama |
| Riwayat chat belum di DB | Beririsan dengan Full-Stack | Tambah tabel `ai_chat_messages`; simpan pertanyaan/jawaban |
| Feature engineering belum diuji terpisah | Item performa 🟡 | Buat eksperimen ablasi (word-only vs char-only vs gabungan; tanpa/supervised balancing) |
| Prompt few-shot belum eksplisit | Item prompt ✅ | Tambahkan contoh few-shot terukur jika ingin meningkatkan konsistensi |

---

## 11. Ringkasan Status

| Bagian | ✅ | 🟡 | ⬜ | Total |
|---|---:|---:|---:|---:|
| Main Quest | 7 | 0 | 0 | 7 |
| Pengembangan Model AI | 2 | 1 | 1 | 4 |
| Fitur AI Generatif & Model Pendukung | 2 | 1 | 1 | 4 |
| Penyajian & Integrasi Model | 3 | 0 | 1 | 4 |
| **Total** | **14** | **2** | **3** | **19** |

**Persentase terpenuhi:** 14/19 = **74%**.

**Kesimpulan:** fondasi model, evaluasi, serving, prompt, dan penanganan kegagalan sudah kuat. **Deployment AI service sudah live di Render** (`https://warcoffe-13.onrender.com/`) dan dijaga UptimeRobot. Gap utama tersisa pada fitur AI lanjutan (RAG, intent 4 kelas, sentimen), dan kanal eksternal.

---

## Dokumen Terkait

- [Indeks Learning Paths](README.md)
- [Service AI](../../ai-service/README.md)
- [Integrasi AI](../INTEGRASI_AI.md)
- [Kamus Data](../KAMUS_DATA.md)
- [Model Artifacts](../../ai-service/models/README.md)
- [Learning Path Data Science](DATA-SCIENCE.md)

---

*Terakhir diperbarui: 15 Desember 2026.*
