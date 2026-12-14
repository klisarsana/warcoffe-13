// ============================================================================
// WARCOFFE 13 - GENERATOR DATA DUMMY (UJI COBA) ±3 BULAN
// ============================================================================
// Jalankan: npx tsx scripts/generate-dummy-data.ts
//
// Menghasilkan file SQL di folder supabase/dummy/ untuk dijalankan berurutan
// di Supabase Dashboard -> SQL Editor (berjalan sebagai admin, melewati RLS).
//
// Prinsip sinkronisasi dengan website:
// - Katalog, harga, kategori & label varian diambil langsung dari
//   src/lib/menu-seed-data.ts dan getMenuVariantOptions() (sama seperti Kasir/POS).
// - Format ID, nomor transaksi (WC13-YYYYMMDD-XXXX), metode bayar, kembalian,
//   kategori pengeluaran, tipe pergerakan stok mengikuti aturan di kode aplikasi.
// - Stok: setiap pergerakan dihitung berantai (previous_stock -> resulting_stock),
//   stok akhir = nilai current_stock yang di-update pada menu_items.
// - Semua transaksi & pengeluaran ditandai is_demo = TRUE dan semua ID diawali
//   "demo-" sehingga mudah dibedakan / dihapus (lihat 99-hapus-data-dummy.sql).
// - PRNG ber-seed tetap: hasil selalu identik setiap kali dijalankan.
// ============================================================================

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { INITIAL_MENU_CATEGORIES, INITIAL_MENU_ITEMS } from "../src/lib/menu-seed-data";
import { getMenuVariantOptions } from "../src/lib/format";
import type { MenuItem, MenuVariantOption, PaymentMethod } from "../src/types/warcoffe";

// ---------------------------------------------------------------------------
// Konfigurasi periode
// ---------------------------------------------------------------------------
const START_DATE = "2026-09-01"; // Selasa
const END_DATE = "2026-12-10"; // Kamis (hari ini)
const LAST_DAY_CLOSE_HOUR = 10; // transaksi hari terakhir hanya 07.00–09.59 WIB (sebelum data dibuat)

const OUT_DIR = join(__dirname, "..", "supabase", "dummy");

// ---------------------------------------------------------------------------
// PRNG deterministik (mulberry32)
// ---------------------------------------------------------------------------
let seed = 13_2026;
function rand(): number {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const randInt = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
function pickWeighted<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

// ---------------------------------------------------------------------------
// Utilitas tanggal (semua dalam WIB, UTC+7)
// ---------------------------------------------------------------------------
function addDays(dateKey: string, n: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function dayOfWeek(dateKey: string): number {
  return new Date(`${dateKey}T00:00:00Z`).getUTCDay(); // 0 = Minggu
}
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
function wib(dateKey: string, h: number, m: number, s = 0): string {
  return `${dateKey}T${pad(h)}:${pad(m)}:${pad(s)}+07:00`;
}
const monthKey = (dateKey: string) => dateKey.slice(0, 7);
const BULAN = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const namaBulan = (dateKey: string) => `${BULAN[Number(dateKey.slice(5, 7))]} ${dateKey.slice(0, 4)}`;
const tglIndo = (dateKey: string) => `${Number(dateKey.slice(8, 10))} ${BULAN[Number(dateKey.slice(5, 7))].slice(0, 3)}`;

const ALL_DAYS: string[] = [];
for (let d = START_DATE; d <= END_DATE; d = addDays(d, 1)) ALL_DAYS.push(d);

// ---------------------------------------------------------------------------
// Katalog (dari kode aplikasi)
// ---------------------------------------------------------------------------
const categoryName = new Map(INITIAL_MENU_CATEGORIES.map((c) => [c.id, c.name]));
const menuById = new Map(INITIAL_MENU_ITEMS.map((m) => [m.id, m]));
// Nama menu sesuai supabase/seed.sql (mk-04 di database bernama "... (Kemasan)" agar
// tidak tertukar dengan mr-22 "Good Day Cappuccino"). File SQL juga menyelaraskan
// snapshot nama dengan isi tabel menu_items yang sebenarnya saat dijalankan.
const NAME_OVERRIDE: Record<string, string> = { "mk-04": "Good Day Cappuccino (Kemasan)" };
const menuName = (m: MenuItem) => NAME_OVERRIDE[m.id] ?? m.name;
const activeMenu = INITIAL_MENU_ITEMS.filter((m) => m.is_active);

// Popularitas relatif per menu (default 1)
const POPULARITY: Record<string, number> = {
  // Kemasan
  "mk-01": 4, "mk-02": 2, "mk-03": 1.2, "mk-04": 1, "mk-05": 0.8, "mk-06": 1, "mk-07": 2.2,
  "mk-08": 1.2, "mk-09": 1.2, "mk-10": 1, "mk-11": 1.5, "mk-12": 1.2, "mk-13": 2, "mk-14": 3,
  "mk-15": 0.8, "mk-16": 0.8, "mk-17": 0.7, "mk-18": 1, "mk-19": 0.6, "mk-20": 1.3,
  // Racikan
  "mr-01": 7, "mr-02": 3, "mr-03": 3, "mr-04": 2, "mr-05": 2.5, "mr-06": 1.5, "mr-07": 7,
  "mr-08": 3, "mr-09": 3.5, "mr-10": 3, "mr-11": 3.5, "mr-12": 2.5, "mr-13": 1.5, "mr-14": 2.5,
  "mr-15": 1.5, "mr-16": 1, "mr-17": 1.5, "mr-18": 1.5, "mr-19": 0.8, "mr-20": 0.8, "mr-21": 1.2,
  "mr-22": 2, "mr-23": 1.3,
  // Makanan
  "fd-01": 5, "fd-02": 3, "fd-03": 6, "fd-04": 2, "fd-05": 3, "fd-06": 2, "fd-07": 2.5,
  "fd-08": 2, "fd-09": 2.5, "fd-10": 2.5, "fd-11": 2.5, "fd-12": 2, "fd-13": 1.5, "fd-14": 1.8,
};

// Harga pokok per satuan stok (estimasi modal) untuk nominal belanja restok
function unitCost(m: MenuItem): number {
  const price = m.default_price ?? m.hot_price ?? m.cold_price ?? 0;
  if (m.category_id === "cat-kemasan") return Math.round((price * 0.75) / 100) * 100;
  if (m.category_id === "cat-racikan") {
    if (m.id === "mr-07") return 800; // teh + gula per porsi
    if (m.id === "mr-20") return 4500; // dalgona per porsi
    return price <= 5000 ? 1500 : Math.round((price * 0.4) / 500) * 500;
  }
  return Math.round((price * 0.45) / 500) * 500; // makanan
}
function packSize(m: MenuItem): number {
  if (m.category_id === "cat-kemasan") return 12;
  if (m.category_id === "cat-racikan") return 10;
  return 5;
}
function threshold(m: MenuItem): number {
  if (m.category_id === "cat-kemasan") return 12;
  if (m.category_id === "cat-racikan") return 15;
  return 10;
}

// ---------------------------------------------------------------------------
// 1. TRANSAKSI PENJUALAN
// ---------------------------------------------------------------------------
interface TxItem {
  id: string;
  transaction_id: string;
  menu_item_id: string;
  menu_name_snapshot: string;
  category_name_snapshot: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}
interface Tx {
  id: string;
  transaction_number: string;
  transaction_date: string;
  dateKey: string;
  subtotal_amount: number;
  total_amount: number;
  payment_method: PaymentMethod;
  amount_paid: number;
  change_amount: number;
  customer_note: string;
  source: "POS_MANUAL" | "AI_DRAFT_CONFIRMED";
  items: TxItem[];
}

const MONTH_FACTOR: Record<string, number> = { "2026-09": 1.0, "2026-10": 1.07, "2026-11": 1.12, "2026-12": 1.15 };
const DOW_BASE = [34, 25, 26, 26, 27, 31, 38]; // Min..Sab
// Jam buka 07.00–22.59, puncak pagi, siang, malam
const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
const HOUR_W = [7, 8, 5, 3, 4, 7, 6, 3, 3, 4, 5, 6, 9, 10, 8, 4];
const NOTES = ["Bungkus", "Dibungkus 1", "Meja depan", "Es dipisah", "Gula sedikit", "Pedas level 2", "Tanpa sayur", "Pelanggan langganan", "Pesan antar ke kios sebelah"];

const salesDays = ALL_DAYS;
const transactions: Tx[] = [];

for (const day of salesDays) {
  const mk = monthKey(day);
  const isLastDay = day === END_DATE;
  let count = Math.round(DOW_BASE[dayOfWeek(day)] * MONTH_FACTOR[mk] * (0.82 + rand() * 0.36));
  if (rand() < 0.05) count = Math.round(count * 0.6); // hari hujan deras / sepi
  const hours = isLastDay ? HOURS.filter((h) => h < LAST_DAY_CLOSE_HOUR) : HOURS;
  const hourW = isLastDay ? HOUR_W.slice(0, hours.length) : HOUR_W;
  if (isLastDay) count = Math.round(count * 0.4);

  // Waktu transaksi diurutkan
  const times: Array<[number, number, number]> = [];
  for (let i = 0; i < count; i++) times.push([pickWeighted(hours, hourW), randInt(0, 59), randInt(0, 59)]);
  times.sort((a, b) => a[0] * 3600 + a[1] * 60 + a[2] - (b[0] * 3600 + b[1] * 60 + b[2]));

  const usedNumbers = new Set<number>();
  const coldBias = mk === "2026-11" || mk === "2026-12" ? 0.38 : 0.55; // musim hujan -> lebih banyak panas

  times.forEach(([h, m, s], idx) => {
    const txId = `demo-tx-${day.replace(/-/g, "")}-${pad(idx + 1, 3)}`;
    let num: number;
    do num = randInt(1000, 9999);
    while (usedNumbers.has(num));
    usedNumbers.add(num);

    const lineCount = pickWeighted([1, 2, 3, 4], [42, 36, 16, 6]);
    const lines = new Map<string, { item: MenuItem; opt: MenuVariantOption; qty: number }>();
    for (let l = 0; l < lineCount; l++) {
      const item = pickWeighted(activeMenu, activeMenu.map((x) => {
        let w = POPULARITY[x.id] ?? 1;
        if (x.category_id === "cat-makanan" && (h < 10 || h > 21)) w *= 0.5;
        if (x.id.startsWith("mr-0") && h >= 7 && h <= 9) w *= 1.4; // kopi pagi
        return w;
      }));
      const options = getMenuVariantOptions(item);
      let opt = options[0];
      if (options.length > 1) {
        const midday = h >= 11 && h <= 16;
        const pCold = Math.min(0.85, coldBias + (midday ? 0.2 : 0));
        opt = rand() < pCold ? options.find((o) => o.variant_key === "DINGIN") ?? options[0] : options.find((o) => o.variant_key === "PANAS") ?? options[0];
      }
      const qty = pickWeighted([1, 2, 3], [76, 19, 5]);
      const key = `${item.id}__${opt.variant_key}`;
      const prev = lines.get(key);
      if (prev) prev.qty += qty;
      else lines.set(key, { item, opt, qty });
    }

    const items: TxItem[] = [...lines.values()].map((ln, i) => ({
      id: `${txId}-item-${i + 1}`,
      transaction_id: txId,
      menu_item_id: ln.item.id,
      menu_name_snapshot: menuName(ln.item),
      category_name_snapshot: categoryName.get(ln.item.category_id) ?? "",
      variant_label: ln.opt.label,
      unit_price: ln.opt.price,
      quantity: ln.qty,
      line_total: ln.opt.price * ln.qty,
    }));
    const total = items.reduce((a, b) => a + b.line_total, 0);

    const method = pickWeighted<PaymentMethod>(["TUNAI", "QRIS", "TRANSFER"], mk === "2026-09" ? [64, 31, 5] : mk === "2026-10" ? [60, 35, 5] : [56, 39, 5]);
    let paid = total;
    if (method === "TUNAI") {
      const cands = [...new Set([total, Math.ceil(total / 5000) * 5000, Math.ceil(total / 10000) * 10000, 20000, 50000, 100000])]
        .filter((v) => v >= total)
        .sort((a, b) => a - b)
        .slice(0, 4);
      paid = pickWeighted(cands, [30, 30, 25, 15].slice(0, cands.length));
    }

    transactions.push({
      id: txId,
      transaction_number: `WC13-${day.replace(/-/g, "")}-${num}`,
      transaction_date: wib(day, h, m, s),
      dateKey: day,
      subtotal_amount: total,
      total_amount: total,
      payment_method: method,
      amount_paid: paid,
      change_amount: paid - total,
      customer_note: rand() < 0.08 ? NOTES[randInt(0, NOTES.length - 1)] : "",
      source: rand() < 0.03 ? "AI_DRAFT_CONFIRMED" : "POS_MANUAL",
      items,
    });
  });
}

// Penjualan per menu per tanggal (untuk simulasi stok)
const soldByItemDay = new Map<string, Map<string, number>>();
for (const tx of transactions) {
  for (const it of tx.items) {
    const m = soldByItemDay.get(it.menu_item_id) ?? new Map<string, number>();
    m.set(tx.dateKey, (m.get(tx.dateKey) ?? 0) + it.quantity);
    soldByItemDay.set(it.menu_item_id, m);
  }
}
function soldBetween(itemId: string, from: string, to: string): number {
  const m = soldByItemDay.get(itemId);
  if (!m) return 0;
  let total = 0;
  for (const [d, q] of m) if (d >= from && d <= to) total += q;
  return total;
}

// ---------------------------------------------------------------------------
// 2. STOK - INITIAL, IN (restok Senin), OUT (rekap penjualan Minggu malam),
//    ADJUSTMENT (opname akhir bulan)
// ---------------------------------------------------------------------------
interface Movement {
  id: string;
  menu_item_id: string;
  menu_name_snapshot: string;
  movement_type: "INITIAL" | "IN" | "OUT" | "ADJUSTMENT";
  quantity_change: number;
  previous_stock: number | null;
  resulting_stock: number;
  reason: string;
  note: string;
  movement_date: string;
}

// Periode rekap stok: [mulai, akhir, tanggal restok di awal periode]
// Minggu pertama: Sel 1 Sep - Min 6 Sep; selanjutnya Senin - Minggu.
// Periode terakhir: Sen 7 Des - Rab 9 Des (rekap stok keluar Rabu malam, 10 Des belum direkap).
const periods: Array<{ start: string; end: string }> = [];
{
  let start = START_DATE;
  while (start <= END_DATE) {
    let end = start;
    while (dayOfWeek(end) !== 0) end = addDays(end, 1); // sampai Minggu
    if (end >= END_DATE) end = addDays(END_DATE, -1);
    periods.push({ start, end });
    start = addDays(end, 1);
    if (start >= END_DATE) break;
  }
}

// Menu yang sengaja dibuat stok menipis / habis di akhir periode (untuk uji peringatan stok):
// beberapa minggu terakhir tidak direstok (hanya beli eceran bila stok kurang).
const LOW_STOCK_ITEMS = ["mk-13", "mk-15", "mr-11", "mr-20", "fd-12", "mk-20"];
const OPNAME_DAYS = ["2026-09-27", "2026-10-25", "2026-11-29"];
const OPNAME_REASONS = ["Kemasan rusak/penyok", "Kedaluwarsa, dibuang", "Selisih hitung stok opname", "Tumpah saat penyajian"];

// PRNG per produk agar simulasi ulang tetap deterministik
function makeRng(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let st = h >>> 0;
  const r = () => {
    st = (st + 0x6d2b79f5) | 0;
    let t = Math.imul(st ^ (st >>> 15), 1 | st);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { r, int: (a: number, b: number) => a + Math.floor(r() * (b - a + 1)) };
}

interface StockSim {
  moves: Movement[];
  final: number;
  costs: Array<{ day: string; cost: number }>;
}

function simulateStock(item: MenuItem, noRestockFrom: number): StockSim {
  const rng = makeRng(item.id);
  const thr = threshold(item);
  const pack = packSize(item);
  const moves: Movement[] = [];
  const costs: StockSim["costs"] = [];
  let stock: number | null = null;

  const push = (type: Movement["movement_type"], change: number, resulting: number, reason: string, note: string, when: string) => {
    if (resulting < 0) throw new Error(`Stok negatif ${item.id} ${when}`);
    moves.push({ id: "", menu_item_id: item.id, menu_name_snapshot: menuName(item), movement_type: type, quantity_change: change, previous_stock: stock, resulting_stock: resulting, reason, note, movement_date: when });
    stock = resulting;
  };

  periods.forEach((p, pi) => {
    const sold = soldBetween(item.id, p.start, p.end);
    const need = sold + thr + rng.int(3, 10); // cukup sampai rekap berikutnya + cadangan
    const src = item.category_id === "cat-makanan" ? "pasar" : "grosir";

    if (pi === 0) {
      const initial = Math.ceil(need / pack) * pack;
      push("INITIAL", initial, initial, "Stok awal hasil hitung fisik warung", "Pencatatan stok pertama kali di sistem", wib(p.start, 6, 30));
    } else {
      const cur = stock ?? 0;
      let add = 0;
      let reason = `Restok belanja ${src}`;
      if (pi >= noRestockFrom) {
        if (cur < sold) {
          add = sold - cur; // beli eceran secukupnya, stok langsung habis
          reason = "Beli eceran (stok di agen kosong)";
        }
      } else if (need > cur) {
        add = Math.ceil((need - cur) / pack) * pack;
      }
      if (add > 0) {
        push("IN", add, cur + add, reason, `Belanja ${tglIndo(p.start)} (${add} ${item.stock_unit})`, wib(p.start, 9, rng.int(0, 40)));
        costs.push({ day: p.start, cost: add * unitCost(item) });
      }
    }

    if (sold > 0) {
      const cur = stock ?? 0;
      push("OUT", -sold, cur - sold, "Terjual (rekap penjualan kasir)", `Rekap penjualan ${tglIndo(p.start)} – ${tglIndo(p.end)}`, wib(p.end, 22, 30));
    }

    if (OPNAME_DAYS.includes(p.end) && rng.r() < 0.18) {
      const cur = stock ?? 0;
      const delta = rng.r() < 0.15 ? 1 : -rng.int(1, Math.max(1, Math.min(3, cur)));
      if (cur + delta >= 0) {
        const reason = delta > 0 ? "Selisih hitung stok opname (lebih)" : OPNAME_REASONS[rng.int(0, OPNAME_REASONS.length - 1)];
        push("ADJUSTMENT", delta, cur + delta, reason, `Stok opname akhir ${namaBulan(p.end)}`, wib(p.end, 22, 45));
      }
    }
  });
  return { moves, final: stock ?? 0, costs };
}

const movements: Movement[] = [];
const finalStock = new Map<string, number>();
const restockCostByDay = new Map<string, { kemasan: number; racikan: number; makanan: number }>();
let mvSeq = 0;
const mvId = (dateKey: string) => `demo-stk-${dateKey.replace(/-/g, "")}-${pad(++mvSeq, 4)}`;

for (const item of activeMenu) {
  const thr = threshold(item);
  let sim = simulateStock(item, Infinity);
  if (LOW_STOCK_ITEMS.includes(item.id)) {
    // Mundurkan awal masa "tidak restok" sampai stok akhir di bawah batas minimum
    for (let from = periods.length - 1; from >= 1; from--) {
      sim = simulateStock(item, from);
      if (sim.final <= thr - 3) break;
    }
    if (sim.final > thr) throw new Error(`Gagal membuat stok menipis untuk ${item.id}`);
  } else if (sim.final <= thr) {
    throw new Error(`Stok ${item.id} tidak sengaja menipis (${sim.final})`);
  }
  movements.push(...sim.moves);
  for (const c of sim.costs) {
    const bucket = restockCostByDay.get(c.day) ?? { kemasan: 0, racikan: 0, makanan: 0 };
    if (item.category_id === "cat-kemasan") bucket.kemasan += c.cost;
    else if (item.category_id === "cat-racikan") bucket.racikan += c.cost;
    else bucket.makanan += c.cost;
    restockCostByDay.set(c.day, bucket);
  }
  finalStock.set(item.id, sim.final);
}

// ID movement berurutan berdasarkan waktu
movements.sort((a, b) => (a.movement_date < b.movement_date ? -1 : a.movement_date > b.movement_date ? 1 : a.menu_item_id.localeCompare(b.menu_item_id)));
mvSeq = 0;
for (const mv of movements) mv.id = mvId(mv.movement_date.slice(0, 10));

// ---------------------------------------------------------------------------
// 3. PENGELUARAN OPERASIONAL
// ---------------------------------------------------------------------------
interface Expense {
  id: string;
  expense_date: string;
  description: string;
  category: string;
  amount: number;
  note: string;
  source: "MANUAL" | "AI_DRAFT_CONFIRMED";
  created_at: string;
}
const expenses: Expense[] = [];
const addExp = (date: string, description: string, category: string, amount: number, note = "") => {
  if (date > END_DATE || date < START_DATE) return;
  if (!Number.isInteger(amount) || amount <= 0) throw new Error(`Nominal tidak valid: ${description}`);
  expenses.push({ id: "", expense_date: date, description, category, amount, note, source: "MANUAL", created_at: "" });
};
const round500 = (n: number) => Math.round(n / 500) * 500;

for (const day of ALL_DAYS) {
  const dom = Number(day.slice(8, 10));
  const dow = dayOfWeek(day);
  const bln = namaBulan(day);
  const idx = ALL_DAYS.indexOf(day);

  if (dom === 1) addExp(day, `Sewa tempat warung bulan ${bln}`, "Operasional Warung", 1_000_000, "Dibayar ke pemilik ruko");
  if (dom === 5) addExp(day, `Tagihan WiFi warung bulan ${bln}`, "Operasional Warung", 250_000);
  if (dom === 10) addExp(day, "Iuran kebersihan & keamanan lingkungan", "Operasional Warung", 50_000);
  if (dom === 28) addExp(day, `Gaji karyawan paruh waktu bulan ${bln}`, "Operasional Warung", 1_200_000, "1 orang, shift malam");
  if (dom === 2 || dom === 12 || dom === 22) addExp(day, "Token listrik", "Gas, Listrik & Air", dom === 22 ? 150_000 : 100_000);
  if (idx % 3 === 1) addExp(day, "Gas LPG 3 kg (1 tabung)", "Gas, Listrik & Air", 22_000);
  if (idx % 3 === 0) addExp(day, "Air galon isi ulang (2 galon)", "Gas, Listrik & Air", 12_000);
  if (idx % 2 === 0) addExp(day, "Es batu kristal", "Bahan Baku & Kemasan", dayOfWeek(day) === 6 ? 20_000 : 15_000);
  if (dow === 2) addExp(day, "Gula pasir, kental manis & creamer", "Bahan Baku & Kemasan", round500(80_000 + rand() * 35_000), "Belanja mingguan di pasar");
  if (dow === 4 && Math.floor(idx / 7) % 2 === 0) addExp(day, "Gelas plastik, sedotan & kantong kresek", "Bahan Baku & Kemasan", round500(70_000 + rand() * 25_000));
  if (dow === 4) addExp(day, "Bensin motor belanja ke pasar", "Transportasi & Belanja", 15_000);

  const restock = restockCostByDay.get(day);
  if (restock) {
    if (restock.kemasan > 0) addExp(day, "Restok minuman kemasan di grosir", "Bahan Baku & Kemasan", restock.kemasan, "Sesuai catatan Stok Masuk hari ini");
    if (restock.racikan > 0) addExp(day, "Restok kopi & minuman sachet di grosir", "Bahan Baku & Kemasan", restock.racikan, "Sesuai catatan Stok Masuk hari ini");
    if (restock.makanan > 0) addExp(day, "Belanja bahan makanan (mie, telur, sosis, seblak, dll) di pasar", "Bahan Baku & Kemasan", restock.makanan, "Sesuai catatan Stok Masuk hari ini");
    addExp(day, "Bensin & parkir belanja restok mingguan", "Transportasi & Belanja", 20_000);
  }
}
// Pengeluaran insidental
addExp("2026-09-12", "Beli termos es (cooler box) 1 buah", "Perlengkapan & Peralatan", 85_000);
addExp("2026-09-19", "Buku catatan & alat tulis kasir", "Lainnya", 18_000);
addExp("2026-10-03", "Servis kulkas showcase (isi freon)", "Perlengkapan & Peralatan", 175_000);
addExp("2026-10-18", "Ganti wajan penggorengan", "Perlengkapan & Peralatan", 120_000);
addExp("2026-10-24", "Ojek online antar galon darurat", "Transportasi & Belanja", 12_000);
addExp("2026-11-07", "Terpal & payung lebar untuk musim hujan", "Perlengkapan & Peralatan", 150_000);
addExp("2026-11-20", "Cetak banner daftar menu baru", "Lainnya", 65_000);
addExp("2026-11-26", "Sumbangan acara warga RT", "Lainnya", 50_000);
addExp("2026-12-03", "Gelas kaca 1 lusin", "Perlengkapan & Peralatan", 60_000);

expenses.sort((a, b) => (a.expense_date < b.expense_date ? -1 : a.expense_date > b.expense_date ? 1 : 0));
{
  const perDay = new Map<string, number>();
  for (const e of expenses) {
    const n = (perDay.get(e.expense_date) ?? 0) + 1;
    perDay.set(e.expense_date, n);
    e.id = `demo-exp-${e.expense_date.replace(/-/g, "")}-${pad(n)}`;
    e.created_at = wib(e.expense_date, Math.min(21, 8 + n), randInt(0, 59));
    if (rand() < 0.05) e.source = "AI_DRAFT_CONFIRMED";
  }
}

// ---------------------------------------------------------------------------
// 4. VALIDASI KONSISTENSI (gagal = script berhenti, file tidak ditulis)
// ---------------------------------------------------------------------------
function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`VALIDASI GAGAL: ${msg}`);
}
const txNumbers = new Set<string>();
for (const tx of transactions) {
  assert(!txNumbers.has(tx.transaction_number), `nomor transaksi duplikat ${tx.transaction_number}`);
  txNumbers.add(tx.transaction_number);
  assert(tx.items.length > 0, `transaksi tanpa item ${tx.id}`);
  const sum = tx.items.reduce((a, b) => a + b.line_total, 0);
  assert(sum === tx.total_amount && tx.subtotal_amount === tx.total_amount, `total tidak cocok ${tx.id}`);
  assert(tx.amount_paid >= tx.total_amount && tx.change_amount === tx.amount_paid - tx.total_amount, `kembalian salah ${tx.id}`);
  if (tx.payment_method !== "TUNAI") assert(tx.change_amount === 0, `non-tunai berkembalian ${tx.id}`);
  for (const it of tx.items) {
    const menu = menuById.get(it.menu_item_id);
    assert(menu, `menu tidak ada ${it.menu_item_id}`);
    const opt = getMenuVariantOptions(menu).find((o) => o.label === it.variant_label);
    assert(opt && opt.price === it.unit_price, `harga/varian tidak sesuai menu ${it.id}`);
    assert(it.unit_price > 0 && it.quantity > 0 && it.line_total === it.unit_price * it.quantity, `baris item salah ${it.id}`);
  }
}
{
  const last = new Map<string, number | null>();
  for (const mv of movements) {
    const prev = last.has(mv.menu_item_id) ? last.get(mv.menu_item_id)! : null;
    assert(mv.previous_stock === prev, `rantai stok putus ${mv.id}`);
    assert(mv.resulting_stock >= 0, `stok negatif ${mv.id}`);
    if (mv.movement_type === "INITIAL") assert(prev === null && mv.quantity_change === mv.resulting_stock, `INITIAL salah ${mv.id}`);
    else assert(mv.resulting_stock === (prev ?? 0) + mv.quantity_change, `perhitungan stok salah ${mv.id}`);
    if (mv.movement_type === "IN") assert(mv.quantity_change > 0, `IN <= 0 ${mv.id}`);
    if (mv.movement_type === "OUT") assert(mv.quantity_change < 0, `OUT >= 0 ${mv.id}`);
    last.set(mv.menu_item_id, mv.resulting_stock);
  }
  for (const [id, s] of finalStock) assert(last.get(id) === s, `stok akhir tidak cocok ${id}`);
  // Total stok keluar = total terjual s/d 9 Des
  for (const item of activeMenu) {
    const out = movements.filter((m) => m.menu_item_id === item.id && m.movement_type === "OUT").reduce((a, b) => a - b.quantity_change, 0);
    assert(out === soldBetween(item.id, START_DATE, addDays(END_DATE, -1)), `stok keluar != terjual ${item.id}`);
  }
}
{
  // Total belanja restok = jumlah (stok masuk x harga pokok)
  const inCost = movements.filter((m) => m.movement_type === "IN").reduce((a, m) => a + m.quantity_change * unitCost(menuById.get(m.menu_item_id)!), 0);
  const restockExp = expenses.filter((e) => e.description.startsWith("Restok") || e.description.startsWith("Belanja bahan makanan")).reduce((a, e) => a + e.amount, 0);
  assert(inCost === restockExp, `biaya restok (${restockExp}) != nilai stok masuk (${inCost})`);
}
const EXP_CATS = ["Bahan Baku & Kemasan", "Gas, Listrik & Air", "Operasional Warung", "Perlengkapan & Peralatan", "Transportasi & Belanja", "Lainnya"];
for (const e of expenses) assert(EXP_CATS.includes(e.category), `kategori pengeluaran tidak dikenal ${e.category}`);
assert(new Set(expenses.map((e) => e.id)).size === expenses.length, "ID pengeluaran duplikat");
assert(new Set(movements.map((e) => e.id)).size === movements.length, "ID stok duplikat");

// ---------------------------------------------------------------------------
// 5. TULIS SQL
// ---------------------------------------------------------------------------
const q = (v: string | number | boolean | null): string => {
  if (v === null) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  return `'${v.replace(/'/g, "''")}'`;
};
function insertBlock(table: string, cols: string[], rows: Array<Array<string | number | boolean | null>>, batch = 400): string {
  const out: string[] = [];
  for (let i = 0; i < rows.length; i += batch) {
    const chunk = rows.slice(i, i + batch).map((r) => `  (${r.map(q).join(", ")})`).join(",\n");
    out.push(`INSERT INTO ${table} (${cols.join(", ")}) VALUES\n${chunk};\n`);
  }
  return out.join("\n");
}
const usedMenuIds = [...new Set(INITIAL_MENU_ITEMS.map((m) => m.id))];
const menuGuard = `DO $$
DECLARE missing TEXT;
BEGIN
  SELECT string_agg(x, ', ') INTO missing
  FROM unnest(ARRAY[${usedMenuIds.map(q).join(", ")}]) AS x
  WHERE NOT EXISTS (SELECT 1 FROM menu_items m WHERE m.id = x);
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'Menu berikut belum ada di tabel menu_items: %. Jalankan supabase/seed.sql terlebih dahulu.', missing;
  END IF;
END $$;
`;
const header = (title: string, extra = "") => `-- ============================================================================
-- WARCOFFE 13 - DATA DUMMY UJI COBA: ${title}
-- Dibuat otomatis oleh scripts/generate-dummy-data.ts (jangan diedit manual).
-- Jalankan di Supabase Dashboard -> SQL Editor, berurutan sesuai nomor file.
-- Seluruh data bertanda is_demo = TRUE dan ID diawali 'demo-'.
${extra}-- ============================================================================

BEGIN;

`;

mkdirSync(OUT_DIR, { recursive: true });
const files: string[] = [];

const TX_COLS = ["id", "transaction_number", "transaction_date", "subtotal_amount", "total_amount", "payment_method", "amount_paid", "change_amount", "customer_note", "source", "is_demo", "created_at", "updated_at"];
const salesMonths = [...new Set(transactions.map((t) => monthKey(t.dateKey)))];
salesMonths.forEach((mk, i) => {
  const txs = transactions.filter((t) => monthKey(t.dateKey) === mk);
  const name = `${pad(i + 1)}-penjualan-${mk}.sql`;
  const firstId = txs[0].id;
  const sql =
    header(`PENJUALAN ${namaBulan(mk + "-01").toUpperCase()} (${txs.length} transaksi)`) +
    menuGuard +
    `\nDO $$ BEGIN
  IF EXISTS (SELECT 1 FROM sales_transactions WHERE id = ${q(firstId)}) THEN
    RAISE EXCEPTION 'File ini sudah pernah dijalankan (data penjualan ${mk} sudah ada). Jalankan 99-hapus-data-dummy.sql dulu bila ingin mengulang.';
  END IF;
END $$;

-- Transaksi ditampung dulu di tabel sementara agar nomor transaksi yang kebetulan
-- sama dengan data lama di database bisa diganti sebelum dimasukkan.
DROP TABLE IF EXISTS _demo_sales_tx;
CREATE TEMP TABLE _demo_sales_tx (LIKE sales_transactions INCLUDING DEFAULTS) ON COMMIT DROP;

` +
    insertBlock(
      "_demo_sales_tx",
      TX_COLS,
      txs.map((t) => [t.id, t.transaction_number, t.transaction_date, t.subtotal_amount, t.total_amount, t.payment_method, t.amount_paid, t.change_amount, t.customer_note, t.source, true, t.transaction_date, t.transaction_date])
    ) +
    `
DO $$
DECLARE r RECORD; candidate TEXT; tries INT;
BEGIN
  FOR r IN
    SELECT d.id, d.transaction_number FROM _demo_sales_tx d
    WHERE EXISTS (SELECT 1 FROM sales_transactions s WHERE s.transaction_number = d.transaction_number)
  LOOP
    tries := 0;
    LOOP
      candidate := left(r.transaction_number, 14) || (1000 + floor(random() * 9000))::int::text;
      EXIT WHEN NOT EXISTS (SELECT 1 FROM sales_transactions WHERE transaction_number = candidate)
            AND NOT EXISTS (SELECT 1 FROM _demo_sales_tx WHERE transaction_number = candidate);
      tries := tries + 1;
      IF tries > 50000 THEN
        RAISE EXCEPTION 'Tidak ada nomor transaksi kosong untuk %', r.id;
      END IF;
    END LOOP;
    UPDATE _demo_sales_tx SET transaction_number = candidate WHERE id = r.id;
    RAISE NOTICE 'Nomor % sudah dipakai data lama, diganti menjadi %', r.transaction_number, candidate;
  END LOOP;
END $$;

INSERT INTO sales_transactions (${TX_COLS.join(", ")})
SELECT ${TX_COLS.join(", ")} FROM _demo_sales_tx;
` +
    "\n" +
    insertBlock(
      "sales_transaction_items",
      ["id", "transaction_id", "menu_item_id", "menu_name_snapshot", "category_name_snapshot", "variant_label", "unit_price", "quantity", "line_total", "created_at"],
      txs.flatMap((t) => t.items.map((it) => [it.id, it.transaction_id, it.menu_item_id, it.menu_name_snapshot, it.category_name_snapshot, it.variant_label, it.unit_price, it.quantity, it.line_total, t.transaction_date]))
    ) +
    `
-- Selaraskan snapshot nama menu & kategori dengan isi tabel menu_items di database ini
UPDATE sales_transaction_items i
SET menu_name_snapshot = m.name, category_name_snapshot = c.name
FROM menu_items m JOIN menu_categories c ON c.id = m.category_id
WHERE i.menu_item_id = m.id AND i.transaction_id LIKE 'demo-tx-${mk.replace("-", "")}%'
  AND (i.menu_name_snapshot <> m.name OR i.category_name_snapshot <> c.name);
` +
    "\nCOMMIT;\n";
  writeFileSync(join(OUT_DIR, name), sql, "utf8");
  files.push(name);
});

{
  const n = salesMonths.length + 1;
  const name = `${pad(n)}-pengeluaran.sql`;
  const sql =
    header(`PENGELUARAN OPERASIONAL (${expenses.length} catatan)`) +
    `DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM expenses WHERE id LIKE 'demo-exp-%') THEN
    RAISE EXCEPTION 'Data pengeluaran dummy sudah ada. Jalankan 99-hapus-data-dummy.sql dulu bila ingin mengulang.';
  END IF;
END $$;\n\n` +
    insertBlock(
      "expenses",
      ["id", "expense_date", "description", "category", "amount", "note", "source", "is_demo", "created_at", "updated_at"],
      expenses.map((e) => [e.id, e.expense_date, e.description, e.category, e.amount, e.note, e.source, true, e.created_at, e.created_at])
    ) +
    "\nCOMMIT;\n";
  writeFileSync(join(OUT_DIR, name), sql, "utf8");
  files.push(name);
}

{
  const n = salesMonths.length + 2;
  const name = `${pad(n)}-persediaan-stok.sql`;
  const updates = activeMenu
    .map((m) => `UPDATE menu_items SET current_stock = ${finalStock.get(m.id)}, min_stock_threshold = ${threshold(m)}, updated_at = ${q(wib(addDays(END_DATE, -1), 22, 50))} WHERE id = ${q(m.id)};`)
    .join("\n");
  const sql =
    header(
      `PERSEDIAAN / STOK BARANG (${movements.length} pergerakan stok, ${activeMenu.length} produk)`,
      "-- Mengisi riwayat pergerakan stok + stok akhir & batas minimum di menu_items.\n"
    ) +
    menuGuard +
    `\nDO $$ BEGIN
  IF EXISTS (SELECT 1 FROM stock_movements WHERE id LIKE 'demo-stk-%') THEN
    RAISE EXCEPTION 'Data stok dummy sudah ada. Jalankan 99-hapus-data-dummy.sql dulu bila ingin mengulang.';
  END IF;
  IF EXISTS (SELECT 1 FROM stock_movements WHERE id NOT LIKE 'demo-%') THEN
    RAISE EXCEPTION 'Sudah ada pergerakan stok asli di database. Data stok dummy dibatalkan agar riwayat stok tidak bercampur/tidak konsisten.';
  END IF;
END $$;\n\n` +
    insertBlock(
      "stock_movements",
      ["id", "menu_item_id", "menu_name_snapshot", "movement_type", "quantity_change", "previous_stock", "resulting_stock", "reason", "note", "movement_date", "created_at"],
      movements.map((m) => [m.id, m.menu_item_id, m.menu_name_snapshot, m.movement_type, m.quantity_change, m.previous_stock, m.resulting_stock, m.reason, m.note, m.movement_date, m.movement_date])
    ) +
    "\n-- Stok akhir (= resulting_stock pergerakan terakhir tiap produk) & batas minimum\n" +
    updates +
    `\n\n-- Selaraskan snapshot nama menu dengan isi tabel menu_items di database ini
UPDATE stock_movements s SET menu_name_snapshot = m.name
FROM menu_items m
WHERE s.menu_item_id = m.id AND s.id LIKE 'demo-stk-%' AND s.menu_name_snapshot <> m.name;` +
    "\n\nCOMMIT;\n";
  writeFileSync(join(OUT_DIR, name), sql, "utf8");
  files.push(name);
}

{
  const sql = `-- ============================================================================
-- WARCOFFE 13 - HAPUS SELURUH DATA DUMMY UJI COBA
-- Menghapus hanya data ber-ID 'demo-' (data asli tidak tersentuh).
-- ============================================================================

BEGIN;

DELETE FROM sales_transaction_items WHERE transaction_id LIKE 'demo-tx-%';
DELETE FROM sales_transactions WHERE id LIKE 'demo-tx-%';
DELETE FROM expenses WHERE id LIKE 'demo-exp-%';

-- Kembalikan stok ke "Belum Diisi" hanya untuk produk yang riwayat stoknya seluruhnya dummy
UPDATE menu_items m
SET current_stock = NULL, min_stock_threshold = NULL, updated_at = NOW()
WHERE EXISTS (SELECT 1 FROM stock_movements s WHERE s.menu_item_id = m.id AND s.id LIKE 'demo-stk-%')
  AND NOT EXISTS (SELECT 1 FROM stock_movements s WHERE s.menu_item_id = m.id AND s.id NOT LIKE 'demo-stk-%');

DELETE FROM stock_movements WHERE id LIKE 'demo-stk-%';

COMMIT;
`;
  writeFileSync(join(OUT_DIR, "99-hapus-data-dummy.sql"), sql, "utf8");
  files.push("99-hapus-data-dummy.sql");
}

// ---------------------------------------------------------------------------
// 6. RINGKASAN ANGKA (kunci jawaban untuk uji Dashboard, Laporan & AI)
// ---------------------------------------------------------------------------
const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
const months = [...new Set(ALL_DAYS.map(monthKey))];
const lines: string[] = [];
lines.push("# Ringkasan Data Dummy Warcoffe 13 (Kunci Jawaban Pengujian)", "");
lines.push(`Periode data: ${tglIndo(START_DATE)} ${START_DATE.slice(0, 4)} – ${tglIndo(END_DATE)} ${END_DATE.slice(0, 4)} (transaksi tanggal ${tglIndo(END_DATE)} hanya s/d pukul ${LAST_DAY_CLOSE_HOUR}.00 WIB).`, "");
lines.push(`Total: ${transactions.length} transaksi penjualan, ${transactions.reduce((a, t) => a + t.items.length, 0)} baris item, ${expenses.length} pengeluaran, ${movements.length} pergerakan stok.`, "");
lines.push("Angka di bawah dihitung dari data yang sama persis dengan isi file SQL. Gunakan untuk mencocokkan Dashboard, Laporan Bulanan, dan jawaban AI Assistant.", "");
lines.push("## Rekap per bulan", "", "| Bulan | Transaksi | Pemasukan | Pengeluaran | Selisih Bersih |", "|---|---:|---:|---:|---:|");
for (const mk of months) {
  const txs = transactions.filter((t) => monthKey(t.dateKey) === mk);
  const rev = txs.reduce((a, t) => a + t.total_amount, 0);
  const exp = expenses.filter((e) => monthKey(e.expense_date) === mk).reduce((a, e) => a + e.amount, 0);
  lines.push(`| ${namaBulan(mk + "-01")}${mk === monthKey(END_DATE) ? ` (1–${Number(END_DATE.slice(8))})` : ""} | ${txs.length} | ${rp(rev)} | ${rp(exp)} | ${rp(rev - exp)} |`);
}
for (const mk of months) {
  const txs = transactions.filter((t) => monthKey(t.dateKey) === mk);
  const agg = new Map<string, { qty: number; rev: number }>();
  for (const t of txs) for (const it of t.items) {
    const a = agg.get(it.menu_item_id) ?? { qty: 0, rev: 0 };
    a.qty += it.quantity; a.rev += it.line_total;
    agg.set(it.menu_item_id, a);
  }
  const top = [...agg.entries()].sort((a, b) => b[1].qty - a[1].qty || b[1].rev - a[1].rev).slice(0, 5);
  const byCat = new Map<string, number>();
  for (const e of expenses.filter((x) => monthKey(x.expense_date) === mk)) byCat.set(e.category, (byCat.get(e.category) ?? 0) + e.amount);
  const pay = new Map<string, number>();
  for (const t of txs) pay.set(t.payment_method, (pay.get(t.payment_method) ?? 0) + 1);
  lines.push("", `## ${namaBulan(mk + "-01")}`, "", "Menu terlaris (berdasarkan jumlah terjual):", "");
  top.forEach(([id, a], i) => lines.push(`${i + 1}. ${menuName(menuById.get(id)!)} - ${a.qty} terjual (${rp(a.rev)})`));
  lines.push("", "Pengeluaran per kategori:", "");
  for (const c of EXP_CATS) if (byCat.get(c)) lines.push(`- ${c}: ${rp(byCat.get(c)!)}`);
  lines.push("", `Metode pembayaran: ${["TUNAI", "QRIS", "TRANSFER"].map((p) => `${p} ${pay.get(p) ?? 0}x`).join(", ")}`);
}
const todayTx = transactions.filter((t) => t.dateKey === END_DATE);
lines.push("", `## Hari ini (${tglIndo(END_DATE)})`, "", `Penjualan hari ini: ${rp(todayTx.reduce((a, t) => a + t.total_amount, 0))} dari ${todayTx.length} transaksi.`);
lines.push("", "## Stok menipis / habis (untuk uji peringatan stok)", "", "| Produk | Sisa | Batas Minimum |", "|---|---:|---:|");
for (const m of activeMenu) {
  const s = finalStock.get(m.id)!;
  if (s <= threshold(m)) lines.push(`| ${m.name} | ${s} ${m.stock_unit} | ${threshold(m)} |`);
}
lines.push("", "Catatan stok: Stok Keluar direkap per minggu (Minggu malam) dan terakhir pada 9 Des malam, jadi penjualan 10 Des belum mengurangi stok - sama seperti alur pencatatan manual di menu Stok.", "");
lines.push("## Contoh pertanyaan untuk AI Assistant", "");
lines.push("- Berapa total pemasukan bulan November 2026?", "- Menu apa yang paling laris bulan ini?", "- Barang apa saja yang stoknya hampir habis?", "- Berapa selisih bersih bulan Oktober dibanding September?", "- Pengeluaran terbesar bulan November untuk kategori apa?");
lines.push("", "Contoh kalimat untuk fitur Draft Transaksi AI:", "", "- \"jual kopi hitam 2, indomie telur 1, bayar tunai 20 ribu\"", "- \"beli gas lpg 3 kg 22 ribu\"", "- \"tadi beli es batu 15rb\"");
writeFileSync(join(OUT_DIR, "RINGKASAN-DATA-DUMMY.md"), lines.join("\n") + "\n", "utf8");

console.log("Validasi lolos. File dibuat di supabase/dummy/:");
for (const f of files) console.log("  -", f);
console.log("\n" + lines.slice(0, 14).join("\n"));
