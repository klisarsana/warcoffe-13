# Dokumentasi Learning Path - Warcoffe 13

Halaman ini menjadi **indeks dan ringkasan status** checklist learning path Capstone Asah 2026 untuk Tim **A26-CS187**.

Tiga learning path yang didokumentasikan:

- [Full-Stack](FULL-STACK.md)
- [Gen AI](GEN-AI.md)
- [Data Science](DATA-SCIENCE.md)

---

## Cara Membaca Status

CSV checklist yang diberikan merupakan **template** - seluruh sel masih bernilai `FALSE`. Dokumen di folder ini mengisi status berdasarkan **bukti nyata di repository**, bukan klaim bahwa semua item otomatis terpenuhi.

| Status | Arti | Aturan bukti |
|---|---|---|
| ✅ **Terpenuhi** | Ada implementasi dan bukti yang bisa dicek | Minimal satu file/halaman/endpoint/test yang relevan |
| 🟡 **Sebagian** | Ada implementasi atau alternatif, tetapi belum sepenuhnya sesuai checklist | Bukti ada, tetapi cakupan/alat/kanal berbeda |
| ⬜ **Belum** | Belum ada bukti di repo, atau memang di luar cakupan | Tidak ada file/artefak yang bisa ditunjukkan |

Status ini **self-assessment** yang transparan. Gap dicatat, bukan disembunyikan. Untuk verifikasi ulang, jalankan perintah di bagian [Verifikasi](#verifikasi-cepat).

---

## Matriks Ringkasan

| Learning Path | ✅ | 🟡 | ⬜ | Total | Persentase ✅ | Dokumen |
|---|---:|---:|---:|---:|---:|---|
| **Full-Stack** | 15 | 3 | 4 | 22 | 68% | [Buka](FULL-STACK.md) |
| **Gen AI** | 14 | 2 | 3 | 19 | 74% | [Buka](GEN-AI.md) |
| **Data Science** | 16 | 4 | 1 | 21 | 76% | [Buka](DATA-SCIENCE.md) |
| **Total** | **45** | **9** | **8** | **62** | **73%** | - |

> Persentase hanya menghitung status ✅ terhadap total item. Item 🟡 tidak dihitung sebagai terpenuhi.
>
> Untuk item kontrak API, bukti yang dipakai adalah kontrak terdokumentasi di repo dan implementasi yang cocok di kedua sisi; detail ada di [Integrasi AI](../INTEGRASI_AI.md).

### Rincian per bagian

| Path | Bagian | ✅ | 🟡 | ⬜ | Total |
|---|---|---:|---:|---:|---:|
| Full-Stack | Main Quest | 6 | 0 | 0 | 6 |
| Full-Stack | Side Quest | 9 | 3 | 4 | 16 |
| Gen AI | Main Quest | 7 | 0 | 0 | 7 |
| Gen AI | Side Quest | 7 | 2 | 3 | 12 |
| Data Science | Main Quest | 4 | 3 | 0 | 7 |
| Data Science | Side Quest | 12 | 1 | 1 | 14 |

---

## Ringkasan per Path

### Full-Stack

**Kekuatan:**

- Login owner-only, proteksi route, dan RLS.
- POS, pengeluaran, stok, laporan, audit log.
- UI responsif dengan Tailwind + komponen modern.
- Data persisten di Supabase + local fallback.
- AI diakses lewat backend (route handler), bukan langsung dari browser.
- Deployment publik live: `https://warcoffe-13.vercel.app/` (web, Vercel) dan `https://warcoffe-13.onrender.com/` (AI, Render), dengan keep-alive UptimeRobot ke `/api/v1/health` setiap 5 menit.

**Gap utama:**

- Tidak memakai Express/Axios (memakai Next.js Route Handlers + `fetch`).
- Frontend/backend utama belum sepenuhnya decoupled.
- Riwayat chat AI belum disimpan ke database.
- Mockup pra-pengembangan belum ada di repo.

### Gen AI

**Kekuatan:**

- Perbandingan 2 model dengan metrik sama + alasan pemilihan.
- Preprocessing TF-IDF, class balancing, group split, manual test, cross-validation.
- FastAPI serving + Swagger + kontrak API; live di `https://warcoffe-13.onrender.com/` dan dijaga UptimeRobot ke `/api/v1/health`.
- Prompt terstruktur, penolakan out-of-context (10/10), fallback Gemini.
- Penanganan input invalid, timeout, dan kuota.

**Gap utama:**

- RAG + vector database belum ada.
- Klasifikasi intent 4 kelas belum ada (baru rule-based 3 intent).
- Model sentimen belum ada.
- Integrasi Telegram/WhatsApp belum ada.

### Data Science

**Kekuatan:**

- Dashboard interaktif dengan indikator dan filter.
- Data dummy berlabel + ringkasan pembanding.
- Data dictionary, dataset AI, split anti-leakage.
- Model klasifikasi + evaluasi + integrasi ke aplikasi.
- Validasi kalkulasi dan integritas data.

**Gap utama:**

- Pembaruan data lewat unggahan file belum ada.
- Belum ada artefak notebook/analisis DS formal terpisah; kontribusi DS terutama lewat dashboard, data dummy, dan dataset AI.
- Feature engineering belum diuji sebagai eksperimen terpisah.

---

## Verifikasi Cepat

Dari root repository:

```bash
# Web
npm test
npm run typecheck
npm run test:ai-period

# AI
cd ai-service
.venv/bin/python -m pytest -q
```

Hasil terakhir (15 Desember 2026):

- `npm test` → **7/7 rangkaian lulus**
- `npm run typecheck` → **lulus**
- `pytest -q` → **193 passed**

Bukti file yang paling sering dipakai:

| Bukti | Lokasi |
|---|---|
| Halaman aplikasi | `src/app/*/page.tsx` |
| Proxy AI | `src/app/api/ai/*/route.ts` |
| Kontrak AI | `src/lib/ai-adapter.ts`, `src/types/warcoffe.ts` |
| Database & RLS | `supabase/schema.sql` |
| Data dummy | `supabase/dummy/` |
| Model & metadata | `ai-service/models/` |
| Dataset | `ai-service/data/` |
| Test AI | `ai-service/tests/` |
| Dokumentasi model | `ai-service/README.md`, `ai-service/notebooks/train_text_classifier.ipynb` |

---

## Catatan Penting

- Status dapat berubah jika ada perbaikan kode. Perbarui dokumen ini setelah perubahan besar.
- URL deployment publik sudah tersedia dan dicatat: `https://warcoffe-13.vercel.app/` (web, Vercel) dan `https://warcoffe-13.onrender.com/` (AI, Render). Service AI dijaga tetap hangat dengan monitor UptimeRobot ke `/api/v1/health` setiap 5 menit.
- Jika RAG/intent/sentimen/WhatsApp ditambahkan, ubah status 🟡/⬜ menjadi ✅ disertai bukti baru.
- Jangan mengubah checklist CSV asli tanpa koordinasi tim; dokumen ini adalah lapisan penjelasan, bukan pengganti file CSV.

---

*Terakhir diperbarui: 15 Desember 2026.*
