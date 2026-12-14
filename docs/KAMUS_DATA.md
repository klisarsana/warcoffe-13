# Kamus Data Warcoffe 13

Dokumen ini menjelaskan **data apa saja yang disimpan**, **arti setiap field**, **metrik bisnis**, dan **dataset yang dipakai model AI**. Ditujukan untuk developer, Data Scientist, dan AI Engineer.

> **Untuk setup database:** lihat [Menjalankan Proyek §4](MENJALANKAN_PROYEK.md#4-setup-supabase).
> **Untuk kontrak API:** lihat [Integrasi AI](INTEGRASI_AI.md).

---

## Daftar Isi

1. [Sumber Data](#1-sumber-data)
2. [Label Data Dummy](#2-label-data-dummy)
3. [ERD](#3-erd)
4. [Kamus Tabel](#4-kamus-tabel)
5. [Enum dan Nilai Tetap](#5-enum-dan-nilai-tetap)
6. [Definisi Metrik Bisnis](#6-definisi-metrik-bisnis)
7. [Dataset AI](#7-dataset-ai)
8. [Aturan Kualitas Data](#8-aturan-kualitas-data)
9. [Cara Memakai Data](#9-cara-memakai-data)

---

## 1. Sumber Data

| Sumber | Isi | Lokasi | Sifat |
|---|---|---|---|
| **Katalog menu UMKM** | 57 item, 3 kategori, harga, mode suhu, satuan stok | `src/lib/menu-seed-data.ts`, `supabase/seed.sql`, `ai-service/data/menu_catalog.json` | Data operasional Warcoffe 13 |
| **Transaksi & pengeluaran asli** | Diinput pemilik lewat aplikasi | Tabel `sales_transactions`, `expenses`, dll. | Data primer |
| **Data dummy uji coba** | 3.133 penjualan, 247 pengeluaran, 1.438 pergerakan stok (1 Sep – 10 Des 2026) | `supabase/dummy/*.sql` | Sintetis, berlabel `is_demo` |
| **Dataset training AI** | 1.293 sampel teks + label kategori | `ai-service/data/training_samples.csv` | Sintetis dari katalog menu |
| **Manual test AI** | 40 kalimat uji | `ai-service/data/manual_test_samples.csv` | Ditulis tim, tidak dipakai training |

**Tidak ada data pribadi pelanggan** yang disimpan. Aplikasi tidak mencatat nama, nomor telepon, atau alamat pembeli.

---

## 2. Label Data Dummy

Data dummy dibuat untuk demonstrasi dan pengujian. Agar tidak tercampur dengan data asli:

- Kolom `is_demo = TRUE` pada `sales_transactions` dan `expenses`.
- ID berawalan `demo-` pada transaksi, item, pengeluaran, dan pergerakan stok.
- Prefix `demo-tx-`, `demo-exp-`, `demo-stk-`.

### Ringkasan data dummy

Periode: **1 September – 10 Desember 2026** (tanggal 10 Des hanya sampai pukul 10.00 WIB).

| Bulan | Transaksi | Pemasukan | Pengeluaran | Selisih Bersih |
|---|---:|---:|---:|---:|
| September 2026 | 869 | Rp13.064.000 | Rp10.519.400 | Rp2.544.600 |
| Oktober 2026 | 990 | Rp14.162.500 | Rp10.557.100 | Rp3.605.400 |
| November 2026 | 975 | Rp14.368.000 | Rp12.181.300 | Rp2.186.700 |
| Desember 2026 (1–10) | 299 | Rp4.187.000 | Rp2.360.200 | Rp1.826.800 |

Total: **3.133 transaksi penjualan**, **5.685 baris item**, **247 pengeluaran**, **1.438 pergerakan stok**.

### Cara menghapus

Jalankan [`supabase/dummy/99-hapus-data-dummy.sql`](../supabase/dummy/99-hapus-data-dummy.sql). Script hanya menghapus data ber-ID `demo-` dan mengembalikan stok ke `NULL` untuk produk yang seluruh riwayat stoknya dummy.

> Jangan menghapus data berdasarkan tanggal saja - data asli pada periode yang sama bisa ikut terhapus. Gunakan penanda `demo-`/`is_demo`.

---

## 3. ERD

```mermaid
erDiagram
  menu_categories ||--o{ menu_items : "memiliki"
  menu_items ||--o{ sales_transaction_items : "dijual sebagai"
  sales_transactions ||--|{ sales_transaction_items : "berisi"
  menu_items ||--o{ stock_movements : "memiliki riwayat"
  sales_transactions ||--o{ audit_logs : "dapat diaudit"
  expenses ||--o{ audit_logs : "dapat diaudit"
  menu_items ||--o{ audit_logs : "dapat diaudit"

  menu_categories {
    text id PK
    text name UK
    text slug UK
    int sort_order
    timestamptz created_at
  }

  menu_items {
    text id PK
    text name
    text category_id FK
    text temperature_mode
    int default_price
    int hot_price
    int cold_price
    boolean is_active
    int current_stock
    int min_stock_threshold
    text stock_unit
  }

  sales_transactions {
    text id PK
    text transaction_number UK
    timestamptz transaction_date
    int subtotal_amount
    int total_amount
    text payment_method
    int amount_paid
    int change_amount
    text source
    boolean is_demo
  }

  sales_transaction_items {
    text id PK
    text transaction_id FK
    text menu_item_id FK
    text menu_name_snapshot
    text category_name_snapshot
    text variant_label
    int unit_price
    int quantity
    int line_total
  }

  expenses {
    text id PK
    date expense_date
    text description
    text category
    int amount
    text source
    boolean is_demo
  }

  stock_movements {
    text id PK
    text menu_item_id FK
    text movement_type
    int quantity_change
    int previous_stock
    int resulting_stock
    text reason
    timestamptz movement_date
  }

  audit_logs {
    text id PK
    text action_type
    text entity_type
    text entity_id
    text actor_email
    text summary
    jsonb before_data
    jsonb after_data
    timestamptz created_at
  }
```

Catatan: `audit_logs` tidak memiliki foreign key ke tabel bisnis karena menyimpan `entity_id` generik dan snapshot JSON. Relasi di ERD bersifat logis, bukan constraint database.

---

## 4. Kamus Tabel

### 4.1 `menu_categories`

Kategori menu. Awalnya 3 baris dari seed.

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | TEXT | tidak | PK, mis. `cat-kemasan` |
| `name` | TEXT | tidak | Nama kategori, unik |
| `slug` | TEXT | tidak | Slug unik, mis. `minuman-kemasan` |
| `sort_order` | INTEGER | tidak | Urutan tampil, default 0 |
| `created_at` | TIMESTAMPTZ | tidak | Waktu dibuat |

### 4.2 `menu_items`

Katalog menu, harga, dan stok sederhana.

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | TEXT | tidak | PK, mis. `mk-01`, `mr-01`, `fd-01` |
| `name` | TEXT | tidak | Nama menu |
| `category_id` | TEXT | tidak | FK ke `menu_categories.id` |
| `description` | TEXT | ya | Deskripsi singkat |
| `temperature_mode` | TEXT | tidak | `NONE`, `HOT_ONLY`, `HOT_COLD`, `UNSPECIFIED` |
| `default_price` | INTEGER | ya | Harga standar (Rupiah) |
| `hot_price` | INTEGER | ya | Harga varian panas |
| `cold_price` | INTEGER | ya | Harga varian dingin |
| `is_active` | BOOLEAN | tidak | `TRUE` = dijual |
| `current_stock` | INTEGER | ya | `NULL` = belum diisi; angka = stok saat ini |
| `min_stock_threshold` | INTEGER | ya | Ambang peringatan stok menipis |
| `stock_unit` | TEXT | tidak | Satuan, default `pcs` |
| `notes` | TEXT | ya | Catatan internal |
| `created_at` | TIMESTAMPTZ | tidak | Waktu dibuat |
| `updated_at` | TIMESTAMPTZ | tidak | Waktu diubah |

### 4.3 `sales_transactions`

Header transaksi penjualan (pemasukan).

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | TEXT | tidak | PK, mis. `tx-...` |
| `transaction_number` | TEXT | tidak | Nomor struk unik |
| `transaction_date` | TIMESTAMPTZ | tidak | Tanggal transaksi |
| `subtotal_amount` | INTEGER | tidak | Subtotal item |
| `total_amount` | INTEGER | tidak | Total akhir |
| `payment_method` | TEXT | tidak | `TUNAI`, `QRIS`, `TRANSFER` |
| `amount_paid` | INTEGER | tidak | Uang dibayar, harus ≥ total |
| `change_amount` | INTEGER | tidak | Kembalian |
| `customer_note` | TEXT | ya | Catatan pesanan |
| `source` | TEXT | tidak | `POS_MANUAL` atau `AI_DRAFT_CONFIRMED` |
| `is_demo` | BOOLEAN | tidak | Penanda data dummy |
| `created_at` | TIMESTAMPTZ | tidak | Waktu dibuat |
| `updated_at` | TIMESTAMPTZ | tidak | Waktu diubah |

### 4.4 `sales_transaction_items`

Detail item per transaksi. Menyimpan snapshot nama/kategori agar riwayat tetap terbaca meskipun menu berubah.

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | TEXT | tidak | PK |
| `transaction_id` | TEXT | tidak | FK ke `sales_transactions.id`, cascade delete |
| `menu_item_id` | TEXT | ya | FK ke `menu_items.id`, set null jika menu dihapus |
| `menu_name_snapshot` | TEXT | tidak | Nama menu saat transaksi |
| `category_name_snapshot` | TEXT | tidak | Kategori saat transaksi |
| `variant_label` | TEXT | tidak | `Panas`, `Dingin`, `Standar`, dll. |
| `unit_price` | INTEGER | tidak | Harga satuan saat transaksi |
| `quantity` | INTEGER | tidak | Jumlah, harus > 0 |
| `line_total` | INTEGER | tidak | `unit_price × quantity` |
| `created_at` | TIMESTAMPTZ | tidak | Waktu dibuat |

### 4.5 `expenses`

Pengeluaran operasional.

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | TEXT | tidak | PK, mis. `exp-...` |
| `expense_date` | DATE | tidak | Tanggal pengeluaran |
| `description` | TEXT | tidak | Deskripsi biaya |
| `category` | TEXT | tidak | Salah satu kategori tetap (lihat §5) |
| `amount` | INTEGER | tidak | Nominal > 0 |
| `note` | TEXT | ya | Catatan tambahan |
| `source` | TEXT | tidak | `MANUAL` atau `AI_DRAFT_CONFIRMED` |
| `is_demo` | BOOLEAN | tidak | Penanda data dummy |
| `created_at` | TIMESTAMPTZ | tidak | Waktu dibuat |
| `updated_at` | TIMESTAMPTZ | tidak | Waktu diubah |

### 4.6 `stock_movements`

Riwayat pergerakan stok. Setiap perubahan stok menghasilkan satu baris.

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | TEXT | tidak | PK, mis. `stk-...` |
| `menu_item_id` | TEXT | tidak | FK ke `menu_items.id`, cascade delete |
| `menu_name_snapshot` | TEXT | tidak | Nama menu saat pergerakan |
| `movement_type` | TEXT | tidak | `INITIAL`, `IN`, `OUT`, `ADJUSTMENT` |
| `quantity_change` | INTEGER | tidak | Perubahan (+/−) |
| `previous_stock` | INTEGER | ya | Stok sebelum; `NULL` untuk stok awal |
| `resulting_stock` | INTEGER | tidak | Stok setelah, harus ≥ 0 |
| `reason` | TEXT | tidak | Alasan pergerakan |
| `note` | TEXT | ya | Catatan tambahan |
| `movement_date` | TIMESTAMPTZ | tidak | Waktu pergerakan |
| `created_at` | TIMESTAMPTZ | tidak | Waktu dibuat |

### 4.7 `audit_logs`

Jejak aktivitas perubahan data. **Append-only**: aplikasi hanya SELECT dan INSERT.

| Field | Tipe | Null? | Keterangan |
|---|---|---|---|
| `id` | TEXT | tidak | PK |
| `action_type` | TEXT | tidak | `CREATE`, `UPDATE`, `DELETE`, `STOCK_MOVE`, `AI_CONFIRM` |
| `entity_type` | TEXT | tidak | `SALE_TRANSACTION`, `EXPENSE`, `MENU_ITEM`, `CATEGORY`, `STOCK` |
| `entity_id` | TEXT | tidak | ID entitas yang berubah |
| `actor_email` | TEXT | tidak | Email pelaku, default `owner` |
| `summary` | TEXT | tidak | Ringkasan aktivitas |
| `before_data` | JSONB | ya | Snapshot sebelum perubahan |
| `after_data` | JSONB | ya | Snapshot sesudah perubahan |
| `created_at` | TIMESTAMPTZ | tidak | Waktu kejadian |

---

## 5. Enum dan Nilai Tetap

### 5.1 `temperature_mode`

| Nilai | Arti | Perilaku UI |
|---|---|---|
| `NONE` | Tidak memakai varian suhu | Varian `Standar` |
| `HOT_ONLY` | Hanya panas | Pilihan `Panas` |
| `HOT_COLD` | Panas dan dingin | Pilihan `Panas` / `Dingin` dengan harga masing-masing |
| `UNSPECIFIED` | Varian belum jelas | Harga default; varian `Standar`/tidak disebutkan |

### 5.2 `payment_method`

`TUNAI`, `QRIS`, `TRANSFER`.

### 5.3 `source`

| Tabel | Nilai | Arti |
|---|---|---|
| `sales_transactions` | `POS_MANUAL` | Dibuat manual dari POS |
| `sales_transactions` | `AI_DRAFT_CONFIRMED` | Berasal dari draft AI yang dikonfirmasi |
| `expenses` | `MANUAL` | Dibuat manual |
| `expenses` | `AI_DRAFT_CONFIRMED` | Berasal dari draft AI yang dikonfirmasi |

### 5.4 `stock_movements.movement_type`

| Nilai | Arti | Efek stok |
|---|---|---|
| `INITIAL` | Stok awal | Menetapkan nilai awal |
| `IN` | Stok masuk | `+quantity_change` |
| `OUT` | Stok keluar | `−quantity_change` |
| `ADJUSTMENT` | Opname | Mengganti total stok |

### 5.5 Kategori pengeluaran

- Bahan Baku & Kemasan
- Gas, Listrik & Air
- Operasional Warung
- Perlengkapan & Peralatan
- Transportasi & Belanja
- Lainnya

### 5.6 `audit_logs`

- `action_type`: `CREATE`, `UPDATE`, `DELETE`, `STOCK_MOVE`, `AI_CONFIRM`
- `entity_type`: `SALE_TRANSACTION`, `EXPENSE`, `MENU_ITEM`, `CATEGORY`, `STOCK`

---

## 6. Definisi Metrik Bisnis

Semua nominal dalam **integer Rupiah**. Tidak ada pembulatan desimal.

| Metrik | Definisi | Sumber |
|---|---|---|
| **Pemasukan periode** | Jumlah `sales_transactions.total_amount` pada periode | Transaksi penjualan |
| **Pengeluaran periode** | Jumlah `expenses.amount` pada periode | Pengeluaran |
| **Selisih bersih** | Pemasukan − pengeluaran | Kalkulasi |
| **Jumlah transaksi** | Banyaknya `sales_transactions` pada periode | Transaksi |
| **Penjualan hari ini** | Total penjualan dengan tanggal hari ini (Asia/Jakarta) | Transaksi |
| **Menu terlaris** | Menu dengan total `quantity` terjual tertinggi pada periode | `sales_transaction_items` |
| **Rata-rata nilai transaksi** | Pemasukan ÷ jumlah transaksi (jika ada transaksi) | Kalkulasi |
| **Stok menipis** | `is_active = TRUE`, `current_stock` tidak `NULL`, dan ≤ `min_stock_threshold` (default 5 jika ambang kosong) | `menu_items` |
| **Stok belum diisi** | `current_stock IS NULL` | `menu_items` |
| **Data demo** | `is_demo = TRUE` | Transaksi/pengeluaran |

### Catatan penting

- **Selisih bersih bukan laba akuntansi.** Tidak memperhitungkan penyusutan, utang, piutang, pajak, atau biaya yang belum tercatat.
- **Stok tidak otomatis berkurang** dari penjualan.
- **Menu terlaris** dihitung dari kuantitas, bukan pendapatan.
- **Periode** mengikuti kalender Asia/Jakarta; minggu dihitung dari tanggal yang dipilih.

---

## 7. Dataset AI

### 7.1 Dataset training

File: `ai-service/data/training_samples.csv`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `text` | string | Kalimat transaksi sintetis |
| `label` | string | Kategori menu: `Makanan`, `Minuman Kemasan`, `Minuman Racikan / Sachet` |
| `item_id` | string | ID menu asal, mis. `mk-01` |
| `template` | string | Jenis template kalimat, mis. `qty_name`, `prefix_name_qty` |

**Jumlah:** 1.293 sampel.

**Sebaran kelas:**

| Kelas | Sampel |
|---|---:|
| Minuman Racikan / Sachet | 524 |
| Minuman Kemasan | 453 |
| Makanan | 316 |

### 7.2 Dataset uji manual

File: `ai-service/data/manual_test_samples.csv`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `text` | string | Kalimat uji yang ditulis terpisah |
| `label` | string | Label kategori |

**Jumlah:** 40 sampel. **Tidak dipakai** saat training.

### 7.3 Pembagian data

| Skenario | Train | Test | Tujuan |
|---|---:|---:|---|
| Random split 80/20 | 1.034 | 259 | Variasi kalimat dengan item yang sudah dikenal |
| Group split 80/20 per item | 1.028 | 265 | Generalisasi ke nama menu baru |
| Manual test | - | 40 | Uji independen |
| 5-fold StratifiedGroupKFold | - | - | Cross-validation dengan grup item |

Grup berupa `item_id` mencegah kalimat dari menu yang sama muncul di train dan test sekaligus (kebocoran data).

### 7.4 Metadata model

File: `ai-service/models/model_metadata.json`

| Field | Isi |
|---|---|
| `best_model` | `logreg` |
| `best_model_label` | TF-IDF (word + char n-gram) + Logistic Regression |
| `classes` | 3 kategori menu |
| `dataset.total_samples` | 1.293 |
| `dataset.manual_test` | 40 |
| `hyperparameters` | `word_ngram_range [1,2]`, `char_ngram_range [3,5]`, `sublinear_tf true`, `class_weight balanced`, `C 1.0` |
| `trained_at` | 2026-11-21 |
| `sklearn_version` | 1.9.1 |
| `python_version` | 3.15.2 |

### 7.5 Label kategori

Label model adalah **kategori menu**, bukan intent. Untuk intent transaksi, service memakai pendeteksi aturan (`sale`, `expense`, `unknown`), bukan model terlatih 4 kelas.

---

## 8. Aturan Kualitas Data

### Database

- Harga dan nominal disimpan sebagai integer Rupiah.
- `quantity > 0`, `amount > 0`, `resulting_stock >= 0`.
- `amount_paid >= total_amount` dan `change_amount >= 0`.
- `temperature_mode`, `payment_method`, `source`, `movement_type`, `action_type`, `entity_type` dibatasi CHECK constraint.
- Foreign key menjaga integritas; detail transaksi memakai snapshot nama.
- RLS membatasi akses ke owner.

### Data dummy

- Harga mengikuti katalog.
- Tanggal dalam rentang 1 Sep – 10 Des 2026.
- Metode pembayaran bervariasi (TUNAI/QRIS/TRANSFER).
- Stok akhir dan batas minimum diisi untuk 57 produk.
- Ringkasan angka tersedia untuk mencocokkan dashboard dan laporan.

### Dataset AI

- Setiap sampel memiliki `item_id` dan `template` untuk audit.
- Label harus salah satu dari 3 kelas.
- Data uji manual tidak boleh masuk training.
- Split grup mencegah kebocoran.
- Dataset dibangun ulang dari katalog resmi, bukan dari data pelanggan.

### Pengujian

| Perintah | Cakupan |
|---|---|
| `npm test` | Integritas seed, validasi input, kalkulasi POS, rekap, stok, auth, riwayat AI |
| `npm run test:ai-period` | Resolver periode AI |
| `pytest -q` | Parser, classifier, API, chat, health, intent |
| `python scripts/train_model.py` | Evaluasi ulang model + metadata |

---

## 9. Cara Memakai Data

### Untuk Full-Stack

- Gunakan tabel dan enum di dokumen ini saat menambah fitur.
- Jangan mengubah `payment_method`/`temperature_mode` tanpa migration + update UI + test.
- Gunakan `is_demo` untuk memisahkan data uji.
- Jangan menghapus `sales_transaction_items` langsung; hapus header dan biarkan cascade.

### Untuk Data Science

- Ambil data dari Supabase atau file SQL dummy.
- Gunakan `RINGKASAN-DATA-DUMMY.md` sebagai pembanding.
- Jangan menganggap `is_demo` sebagai data asli.
- Untuk analisis tren, gunakan `transaction_date` dan `expense_date`.
- Untuk analisis menu, join `sales_transaction_items` ke `menu_items` lewat snapshot/ID.

### Untuk AI Engineer

- Dataset training dibangun dari katalog, bukan dari transaksi nyata.
- Jangan mencampur manual test ke training.
- Jika katalog berubah, jalankan `npm run ai:export-catalog` lalu latih ulang.
- Simpan `model_metadata.json` bersama artifact.
- Untuk menambah kelas/intent, buat dataset dan kontrak baru; jangan mengubah label diam-diam.

---

## Dokumen Terkait

- [Gambaran Proyek](GAMBARAN_PROYEK.md)
- [Menjalankan Proyek](MENJALANKAN_PROYEK.md)
- [Integrasi AI](INTEGRASI_AI.md)
- [Learning Path Data Science](LEARNING-PATHS/DATA-SCIENCE.md)
- [Learning Path Gen AI](LEARNING-PATHS/GEN-AI.md)
- [Schema Supabase](../supabase/schema.sql)
- [Ringkasan Data Dummy](../supabase/dummy/RINGKASAN-DATA-DUMMY.md)

---

*Terakhir diperbarui: 14 Desember 2026.*
