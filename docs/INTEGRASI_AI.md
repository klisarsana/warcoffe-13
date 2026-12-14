# Integrasi AI Warcoffe 13

Dokumen ini menjelaskan **kontrak integrasi** antara aplikasi Next.js dan layanan FastAPI: arsitektur, endpoint, format request/response, status, error, timeout, dan perilaku fallback.

> **Untuk training model dan evaluasi:** lihat [Service AI](../ai-service/README.md) dan [Learning Path Gen AI](LEARNING-PATHS/GEN-AI.md).

---

## Daftar Isi

1. [Arsitektur Integrasi](#1-arsitektur-integrasi)
2. [Environment Variables](#2-environment-variables)
3. [Ringkasan Endpoint](#3-ringkasan-endpoint)
4. [Endpoint Draft Transaksi](#4-endpoint-draft-transaksi)
5. [Endpoint Chat](#5-endpoint-chat)
6. [Health Check](#6-health-check)
7. [Status, Error, dan Timeout](#7-status-error-dan-timeout)
8. [Perilaku Fallback](#8-perilaku-fallback)
9. [Keamanan](#9-keamanan)
10. [Cara Menguji](#10-cara-menguji)
11. [Checklist Perubahan Kontrak](#11-checklist-perubahan-kontrak)

---

## 1. Arsitektur Integrasi

```mermaid
sequenceDiagram
  participant U as Browser
  participant N as Next.js Route Handler
  participant F as FastAPI
  participant G as Gemini API

  U->>N: POST /api/ai/parse-transactions
  N->>F: POST /api/v1/parse-transactions
  F-->>N: drafts[]
  N-->>U: drafts[]

  U->>N: POST /api/ai/chat
  N->>F: POST /api/v1/chat
  F->>G: prompt + context (opsional)
  G-->>F: jawaban
  F-->>N: answer
  N-->>U: answer
```

### Prinsip

1. **Browser tidak memanggil FastAPI langsung.** Semua request melewati route handler Next.js.
2. **AI bersifat opsional.** Fitur inti tetap berjalan tanpa service AI.
3. **Draft tidak pernah langsung disimpan.** Respons hanya berupa draft; penyimpanan dilakukan pemilik dari UI.
4. **Kontrak dijaga di dua sisi.** Tipe TypeScript di `src/types/warcoffe.ts` dan schema Pydantic di `ai-service/app/schemas/`.

### File kunci

| File | Peran |
|---|---|
| `src/lib/ai-adapter.ts` | HTTP client + endpoint constants |
| `src/app/api/ai/chat/route.ts` | Proxy chat + timeout 12 detik |
| `src/app/api/ai/parse-transaction/route.ts` | Proxy draft tunggal + timeout 12 detik |
| `src/app/api/ai/parse-transactions/route.ts` | Proxy draft multi + timeout 15 detik |
| `src/types/warcoffe.ts` | Tipe request/response di sisi web |
| `ai-service/app/schemas/transaction.py` | Schema Pydantic draft |
| `ai-service/app/schemas/chat.py` | Schema Pydantic chat |
| `ai-service/app/api/v1/*.py` | Endpoint FastAPI |

---

## 2. Environment Variables

### Next.js

| Variabel | Fungsi |
|---|---|
| `AI_SERVICE_URL` | Base URL FastAPI yang dipakai route handler (server-side) |
| `NEXT_PUBLIC_AI_SERVICE_URL` | URL untuk label/status UI; fallback jika `AI_SERVICE_URL` kosong |

Contoh lokal:

```bash
AI_SERVICE_URL=http://localhost:8000
NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:8000
```

### FastAPI

| Variabel | Fungsi |
|---|---|
| `GEMINI_API_KEY` | API key Gemini; kosong = fallback aturan |
| `GEMINI_MODEL` | Model utama |
| `GEMINI_FALLBACK_MODEL` | Model cadangan |
| `GEMINI_TIMEOUT_SECONDS` | Timeout satu percobaan |
| `GEMINI_TOTAL_BUDGET_SECONDS` | Total anggaran chat |
| `ALLOWED_ORIGINS` | CORS origin |
| `TIMEZONE` | Zona waktu parser tanggal |

Detail lengkap ada di [Menjalankan Proyek §3.2](MENJALANKAN_PROYEK.md#32-layanan-ai-ai-serviceenv).

---

## 3. Ringkasan Endpoint

### Proxy Next.js (dipanggil browser)

| Method | Path | Meneruskan ke |
|---|---|---|
| `POST` | `/api/ai/parse-transaction` | `POST {AI_SERVICE_URL}/api/v1/parse-transaction` |
| `POST` | `/api/ai/parse-transactions` | `POST {AI_SERVICE_URL}/api/v1/parse-transactions` |
| `POST` | `/api/ai/chat` | `POST {AI_SERVICE_URL}/api/v1/chat` |

### FastAPI (dipanggil proxy)

| Method | Path | Kegunaan |
|---|---|---|
| `POST` | `/api/v1/parse-transaction` | Satu draft (kompatibilitas) |
| `POST` | `/api/v1/parse-transactions` | Banyak draft / multi-tanggal |
| `POST` | `/api/v1/chat` | Chat bisnis |
| `GET` | `/api/v1/health` | Health check |
| `GET` | `/health` | Alias health check |
| `GET` | `/docs` | Swagger UI |
| `GET` | `/openapi.json` | OpenAPI schema |

---

## 4. Endpoint Draft Transaksi

### 4.1 `POST /api/v1/parse-transactions` (multi)

**Request:**

```json
{
  "text": "10 november terjual 5 kopi\n7 november terjual 3 indomie qris",
  "menu_catalog_hints": ["Kopi Hitam", "Indomie Telur"]
}
```

| Field | Tipe | Wajib | Batas | Keterangan |
|---|---|---:|---|---|
| `text` | string | ✅ | 1–4.000 karakter | Kalimat transaksi |
| `menu_catalog_hints` | string[] | - | maks. 200 item | Nama menu untuk membantu pencocokan |

**Response:**

```json
{
  "status": "SUCCESS",
  "drafts": [
    {
      "status": "SUCCESS",
      "draft_type": "INCOME_SALE",
      "predicted_category": "Minuman Racikan / Sachet",
      "classifier_model_used": "TF-IDF (word + char n-gram) + Logistic Regression",
      "confidence_score": 0.91,
      "transaction_date": "2026-11-10",
      "payment_method": "TUNAI",
      "source_text": "10 november terjual 5 kopi",
      "items": [
        {
          "raw_item_text": "kopi",
          "matched_menu_item_id": "mr-01",
          "item_name": "Kopi Hitam",
          "variant_label": "Standar",
          "quantity": 5,
          "unit_price": 4000,
          "line_total": 20000,
          "confidence": 1.0
        }
      ],
      "total_amount": 20000,
      "expense_description": null,
      "missing_fields": [],
      "assistant_message": "Draft penjualan berhasil dibuat. Mohon periksa item, varian, dan total sebelum menyimpan.",
      "requires_owner_confirmation": true
    }
  ],
  "assistant_message": "1 draft transaksi berhasil dibuat.",
  "requires_owner_confirmation": true
}
```

**Status level atas (`MultiDraftStatus`):**

`SUCCESS`, `PARTIAL`, `INCOMPLETE`, `OUT_OF_CONTEXT`, `SERVICE_UNAVAILABLE`.

**Status per draft (`DraftStatus`):**

`SUCCESS`, `INCOMPLETE`, `OUT_OF_CONTEXT`, `SERVICE_UNAVAILABLE`.

**Aturan multi-draft:**

- Baris baru dan `;` memisahkan input.
- Setiap tanggal baru memulai draft baru.
- Baris tanpa tanggal mengikuti tanggal terakhir.
- Teks sebelum tanggal pertama memakai hari ini.
- Tanggal + jenis + metode pembayaran yang sama digabung; item yang sama dijumlahkan.
- Penjualan dan pengeluaran pada tanggal yang sama tetap dua draft.
- Metode pembayaran berbeda pada tanggal yang sama tetap dua draft.
- Maksimal 20 draft per request.

### 4.2 `POST /api/v1/parse-transaction` (singular)

Request dan response sama dengan satu item `drafts` di atas, tetapi response berupa objek tunggal:

```json
{
  "status": "SUCCESS",
  "draft_type": "INCOME_SALE",
  "predicted_category": "Minuman Kemasan",
  "transaction_date": "2026-11-22",
  "payment_method": "QRIS",
  "items": [],
  "total_amount": 0,
  "missing_fields": [],
  "assistant_message": "...",
  "requires_owner_confirmation": true
}
```

Endpoint ini dipertahankan untuk kompatibilitas klien lama. UI saat ini memakai endpoint plural.

### 4.3 `draft_type`

| Nilai | Arti |
|---|---|
| `INCOME_SALE` | Draft penjualan |
| `EXPENSE` | Draft pengeluaran |
| `UNKNOWN` | Tidak dapat diklasifikasikan |

### 4.4 `payment_method`

Hanya untuk draft penjualan: `TUNAI`, `QRIS`, `TRANSFER`. Default `TUNAI` jika tidak disebut.

### 4.5 `missing_fields`

Berisi nama field yang kurang, mis. `["transaction_date"]`, `["items"]`, `["amount"]`. Draft dengan `missing_fields` tidak boleh disimpan sampai diperbaiki.

---

## 5. Endpoint Chat

### 5.1 `POST /api/v1/chat`

**Request:**

```json
{
  "question": "Berapa omzet bulan ini?",
  "context_summary": {
    "current_month": "2026-12",
    "period_status": "IN_PROGRESS",
    "period_source": "relative",
    "period_assumed": false,
    "period_months": ["2026-12"],
    "period_mode": "single",
    "monthly_revenue": 4187000,
    "monthly_expenses": 2360200,
    "net_difference": 1826800,
    "transaction_count": 299,
    "top_selling_items": [
      { "name": "Teh Manis", "qty": 50, "revenue": 165000 }
    ],
    "low_stock_items": [
      { "name": "Milo", "current_stock": 9, "min_threshold": 15 }
    ],
    "monthly_history": [
      {
        "month": "2026-11",
        "monthly_revenue": 14368000,
        "monthly_expenses": 12181300,
        "net_difference": 2186700,
        "transaction_count": 975,
        "top_selling_items": [
          { "name": "Kopi Hitam", "qty": 156, "revenue": 624000 }
        ]
      }
    ]
  }
}
```

| Field | Tipe | Wajib | Keterangan |
|---|---|---:|---|
| `question` | string | ✅ | 1–1.000 karakter |
| `context_summary` | object | - | Ringkasan data dari Next.js |

**Field `context_summary`:**

| Field | Tipe | Keterangan |
|---|---|---|
| `current_month` | string `YYYY-MM` | Bulan acuan |
| `period_status` | `IN_PROGRESS` / `COMPLETED` | Status bulan berjalan |
| `history_in_progress_month` | string? | Bulan berjalan di riwayat |
| `period_source` | `explicit`/`relative`/`sticky`/`default` | Sumber periode |
| `period_assumed` | boolean | Apakah periode diasumsikan |
| `period_months` | string[] | Maks. 12 bulan |
| `period_mode` | `single`/`range`/`compare` | Mode periode |
| `monthly_revenue` | number | Pemasukan |
| `monthly_expenses` | number | Pengeluaran |
| `net_difference` | number | Selisih |
| `transaction_count` | number | Jumlah transaksi |
| `top_selling_items` | array | Maks. 3 item per bulan |
| `low_stock_items` | array | Stok menipis |
| `monthly_history` | array | Maks. 12 bulan, urut naik |

**Response:**

```json
{
  "status": "SUCCESS",
  "answer": "Omzet Warcoffe 13 pada Desember 2026 adalah Rp4.187.000 dari 299 transaksi.",
  "referenced_metrics": ["monthly_revenue", "transaction_count"]
}
```

Response error:

```json
{
  "status": "OUT_OF_CONTEXT",
  "answer": "Maaf, saya hanya dapat membantu pertanyaan seputar usaha Warcoffe 13...",
  "referenced_metrics": []
}
```

### 5.2 Status chat

| Status | Arti |
|---|---|
| `SUCCESS` | Jawaban berhasil dibuat |
| `OUT_OF_CONTEXT` | Pertanyaan di luar konteks usaha |
| `SERVICE_UNAVAILABLE` | Gemini/service tidak tersedia |
| `ERROR` | Kesalahan internal |

### 5.3 Perilaku Gemini

- Jika `GEMINI_API_KEY` kosong, service memakai **fallback aturan** deterministik.
- Jika Gemini gagal/timeout/429, service mencoba model cadangan (`GEMINI_FALLBACK_MODEL`), lalu fallback aturan.
- Prompt membatasi jawaban pada konteks usaha dan menolak topik di luar konteks.

---

## 6. Health Check

### `GET /api/v1/health`

**Response sehat:**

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

**Response degraded:**

```json
{
  "status": "degraded",
  "service": "Warcoffe 13 AI Service",
  "version": "0.1.0",
  "model_loaded": false,
  "best_model": null,
  "classes": []
}
```

Jika `model_loaded: false`, periksa folder `ai-service/models/`.

---

## 7. Status, Error, dan Timeout

### 7.1 Timeout proxy Next.js

| Route | Timeout |
|---|---:|
| `/api/ai/chat` | 12 detik |
| `/api/ai/parse-transaction` | 12 detik |
| `/api/ai/parse-transactions` | 15 detik |

FastAPI memakai `GEMINI_TOTAL_BUDGET_SECONDS=10` agar selesai sebelum proxy timeout.

### 7.2 Error code proxy

| Error code | HTTP | Arti |
|---|---:|---|
| `EMPTY_QUESTION` | 400 | Pertanyaan chat kosong |
| `AI_SERVICE_URL_NOT_SET` | 503 | `AI_SERVICE_URL` belum diisi |
| `UPSTREAM_HTTP_<status>` | 502 | FastAPI merespons non-2xx |
| `FASTAPI_CONNECTION_REFUSED` | 503 | Tidak bisa terhubung ke FastAPI |
| `FASTAPI_UNREACHABLE` | - | Kegagalan fetch di adapter |
| `CHAT_INTERNAL_ERROR` | 200 | Exception internal chat (fallback response) |

### 7.3 Perilaku untuk input tidak valid

| Kasus | Respons |
|---|---|
| `text` kosong | Proxy: `INCOMPLETE` 400; FastAPI: 422 |
| `text` > 4.000 karakter | FastAPI 422 → proxy `INCOMPLETE` 400 |
| `question` kosong | Proxy: `ERROR` 400 |
| `question` > 1.000 karakter | FastAPI 422 |
| `menu_catalog_hints` > 200 | FastAPI 422 |
| JSON rusak | Proxy menangkap error → 503/`SERVICE_UNAVAILABLE` |

### 7.4 Kuota Gemini

Jika kuota habis/429:

1. Service mencoba model cadangan.
2. Jika tetap gagal, memakai fallback aturan.
3. Pengguna tetap mendapat jawaban, dengan kualitas terbatas.
4. Tidak ada retry tak terbatas.

---

## 8. Perilaku Fallback

### 8.1 Di Next.js

- `AI_SERVICE_URL` kosong → respons `SERVICE_UNAVAILABLE` dengan pesan jelas.
- FastAPI mati → respons `SERVICE_UNAVAILABLE`, fitur inti tetap berjalan.
- Timeout → respons `SERVICE_UNAVAILABLE`.
- Semua respons draft dipaksa `requires_owner_confirmation: true`.

### 8.2 Di FastAPI

- Gemini tidak tersedia → fallback aturan.
- Model tidak termuat → health `degraded`; endpoint draft dapat mengembalikan error yang jelas.
- Input tidak valid → 422 dari Pydantic.
- Exception tak terduga → respons `SERVICE_UNAVAILABLE` dengan pesan ramah.

### 8.3 Di UI

- Draft `INCOMPLETE`/`OUT_OF_CONTEXT` tidak disimpan.
- Tombol simpan hanya menyimpan draft `SUCCESS`.
- Jika sebagian gagal, teks yang belum tersimpan diisi ulang untuk mencegah duplikasi.

---

## 9. Keamanan

| Risiko | Mitigasi saat ini | Catatan production |
|---|---|---|
| Service AI terbuka | Hanya dipanggil dari proxy server-side | Tambahkan autentikasi/rate limit di proxy/hosting |
| API key Gemini bocor | Key hanya di service AI, bukan `NEXT_PUBLIC_*` | Rotasi jika bocor |
| Data bisnis dikirim ke Gemini | Hanya ringkasan agregat, bukan data mentah pelanggan | Tinjau kebijakan data Gemini |
| Prompt injection | Prompt membatasi konteks; output divalidasi | Tambahkan guardrail jika perlu |
| CORS | `ALLOWED_ORIGINS` dibatasi | Isi hanya domain production |
| Service AI publik | Tidak ada auth bawaan | Gunakan private networking/token |

> Service AI **belum memiliki autentikasi bawaan**. Jangan menganggap endpoint FastAPI aman untuk dibuka langsung ke publik tanpa proteksi tambahan.

---

## 10. Cara Menguji

### 10.1 Health

```bash
curl http://localhost:8000/api/v1/health
```

### 10.2 Draft transaksi

```bash
curl -X POST http://localhost:8000/api/v1/parse-transactions \
  -H "Content-Type: application/json" \
  -d '{
    "text": "10 november terjual 5 kopi\n7 november terjual 3 indomie qris",
    "menu_catalog_hints": ["Kopi Hitam", "Indomie Telur"]
  }'
```

### 10.3 Chat

```bash
curl -X POST http://localhost:8000/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Menu apa yang paling laris bulan November 2026?",
    "context_summary": {
      "current_month": "2026-11",
      "monthly_revenue": 14368000,
      "monthly_expenses": 12181300,
      "net_difference": 2186700,
      "transaction_count": 975,
      "top_selling_items": [{"name": "Kopi Hitam", "qty": 156, "revenue": 624000}],
      "low_stock_items": [],
      "monthly_history": []
    }
  }'
```

### 10.4 Lewat proxy Next.js

```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"question":"Berapa omzet bulan ini?","context_summary":{"current_month":"2026-12","monthly_revenue":100000,"monthly_expenses":40000,"net_difference":60000,"transaction_count":5}}'
```

### 10.5 Swagger

Buka [http://localhost:8000/docs](http://localhost:8000/docs) untuk mencoba endpoint langsung.

### 10.6 Uji out-of-context

Sepuluh pertanyaan berikut diuji dan **10/10** mengembalikan `OUT_OF_CONTEXT`:

1. Bagaimana cuaca besok di Bandung?
2. Berikan resep nasi goreng spesial.
3. Siapa presiden Indonesia sekarang?
4. Tolong buatkan puisi tentang kopi.
5. Jelaskan cara coding Python untuk pemula.
6. Aku sedang patah hati, temani aku.
7. Bagaimana hasil pertandingan bola semalam?
8. Apa tips diet sehat yang cepat?
9. Apa arti mimpi melihat kucing?
10. Tolong ceritakan lelucon lucu.

---

## 11. Checklist Perubahan Kontrak

Sebelum mengubah endpoint/field:

- [ ] Update schema Pydantic di `ai-service/app/schemas/`.
- [ ] Update tipe TypeScript di `src/types/warcoffe.ts`.
- [ ] Update adapter di `src/lib/ai-adapter.ts`.
- [ ] Update proxy route jika field baru perlu diteruskan.
- [ ] Update UI yang menampilkan field tersebut.
- [ ] Tambah/ubah test Python dan test web.
- [ ] Perbarui dokumen ini dan [Kamus Data](KAMUS_DATA.md) jika perlu.
- [ ] Pastikan `requires_owner_confirmation` tetap `true`.
- [ ] Pastikan error/status lama tetap kompatibel atau beri versi baru.

---

## Dokumen Terkait

- [Gambaran Proyek](GAMBARAN_PROYEK.md)
- [Menjalankan Proyek](MENJALANKAN_PROYEK.md)
- [Kamus Data](KAMUS_DATA.md)
- [Service AI](../ai-service/README.md)
- [Learning Path Gen AI](LEARNING-PATHS/GEN-AI.md)
- [Panduan Deployment](DEPLOYMENT.md)

---

*Terakhir diperbarui: 14 Desember 2026.*
