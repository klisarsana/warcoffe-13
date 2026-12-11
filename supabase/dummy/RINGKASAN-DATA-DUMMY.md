# Ringkasan Data Dummy Warcoffe 13 (Kunci Jawaban Pengujian)

Periode data: 1 Sep 2026 – 10 Des 2026 (transaksi tanggal 10 Des hanya s/d pukul 10.00 WIB).

Total: 3133 transaksi penjualan, 5685 baris item, 247 pengeluaran, 1438 pergerakan stok.

Angka di bawah dihitung dari data yang sama persis dengan isi file SQL. Gunakan untuk mencocokkan Dashboard, Laporan Bulanan, dan jawaban AI Assistant.

## Rekap per bulan

| Bulan | Transaksi | Pemasukan | Pengeluaran | Selisih Bersih |
|---|---:|---:|---:|---:|
| September 2026 | 869 | Rp13.064.000 | Rp10.519.400 | Rp2.544.600 |
| Oktober 2026 | 990 | Rp14.162.500 | Rp10.557.100 | Rp3.605.400 |
| November 2026 | 975 | Rp14.368.000 | Rp12.181.300 | Rp2.186.700 |
| Desember 2026 (1–10) | 299 | Rp4.187.000 | Rp2.360.200 | Rp1.826.800 |

## September 2026

Menu terlaris (berdasarkan jumlah terjual):

1. Kopi Hitam — 145 terjual (Rp580.000)
2. Teh Manis — 109 terjual (Rp396.000)
3. Indomie Telur — 105 terjual (Rp1.155.000)
4. Mie Goreng + Telur — 99 terjual (Rp1.089.000)
5. Milo — 73 terjual (Rp441.000)

Pengeluaran per kategori:

- Bahan Baku & Kemasan: Rp7.086.400
- Gas, Listrik & Air: Rp690.000
- Operasional Warung: Rp2.500.000
- Perlengkapan & Peralatan: Rp85.000
- Transportasi & Belanja: Rp140.000
- Lainnya: Rp18.000

Metode pembayaran: TUNAI 553x, QRIS 276x, TRANSFER 40x

## Oktober 2026

Menu terlaris (berdasarkan jumlah terjual):

1. Kopi Hitam — 146 terjual (Rp584.000)
2. Teh Manis — 140 terjual (Rp513.000)
3. Indomie Telur — 99 terjual (Rp1.089.000)
4. Teh Botol Original — 96 terjual (Rp480.000)
5. Mie Goreng + Telur — 81 terjual (Rp891.000)

Pengeluaran per kategori:

- Bahan Baku & Kemasan: Rp6.893.100
- Gas, Listrik & Air: Rp702.000
- Operasional Warung: Rp2.500.000
- Perlengkapan & Peralatan: Rp295.000
- Transportasi & Belanja: Rp167.000

Metode pembayaran: TUNAI 592x, QRIS 342x, TRANSFER 56x

## November 2026

Menu terlaris (berdasarkan jumlah terjual):

1. Kopi Hitam — 156 terjual (Rp624.000)
2. Teh Manis — 133 terjual (Rp451.000)
3. Indomie Telur — 85 terjual (Rp935.000)
4. Good Day Vanilla — 74 terjual (Rp402.000)
5. Good Day Mocacino — 69 terjual (Rp374.000)

Pengeluaran per kategori:

- Bahan Baku & Kemasan: Rp8.566.300
- Gas, Listrik & Air: Rp690.000
- Operasional Warung: Rp2.500.000
- Perlengkapan & Peralatan: Rp150.000
- Transportasi & Belanja: Rp160.000
- Lainnya: Rp115.000

Metode pembayaran: TUNAI 563x, QRIS 359x, TRANSFER 53x

## Desember 2026

Menu terlaris (berdasarkan jumlah terjual):

1. Teh Manis — 50 terjual (Rp165.000)
2. Teh Botol Original — 37 terjual (Rp185.000)
3. Kopi Hitam — 36 terjual (Rp144.000)
4. Good Day Mocacino — 30 terjual (Rp166.000)
5. Indomie Telur — 24 terjual (Rp264.000)

Pengeluaran per kategori:

- Bahan Baku & Kemasan: Rp726.200
- Gas, Listrik & Air: Rp224.000
- Operasional Warung: Rp1.300.000
- Perlengkapan & Peralatan: Rp60.000
- Transportasi & Belanja: Rp50.000

Metode pembayaran: TUNAI 157x, QRIS 126x, TRANSFER 16x

## Hari ini (10 Des)

Penjualan hari ini: Rp149.000 dari 12 transaksi.

## Stok menipis / habis (untuk uji peringatan stok)

| Produk | Sisa | Batas Minimum |
|---|---:|---:|
| Pocari Sweat | 9 botol | 12 |
| Cincau Selasih | 3 kaleng | 12 |
| Bear Brand Susu | 8 kaleng | 12 |
| Milo | 9 sachet | 15 |
| Dalgona | 9 porsi | 15 |
| Seblak Ceker Tulangan | 6 porsi | 10 |

Catatan stok: Stok Keluar direkap per minggu (Minggu malam) dan terakhir pada 9 Des malam, jadi penjualan 10 Des belum mengurangi stok — sama seperti alur pencatatan manual di menu Stok.

## Contoh pertanyaan untuk AI Assistant

- Berapa total pemasukan bulan November 2026?
- Menu apa yang paling laris bulan ini?
- Barang apa saja yang stoknya hampir habis?
- Berapa selisih bersih bulan Oktober dibanding September?
- Pengeluaran terbesar bulan November untuk kategori apa?

Contoh kalimat untuk fitur Draft Transaksi AI:

- "jual kopi hitam 2, indomie telur 1, bayar tunai 20 ribu"
- "beli gas lpg 3 kg 22 ribu"
- "tadi beli es batu 15rb"
