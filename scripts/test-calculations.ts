// ============================================================================
// WARCOFFE 13 — AUTOMATED VALIDATION & BUSINESS CALCULATION TESTS
// Capstone Project Asah 2026 | Team ID: A26-CS187
// ============================================================================
// Jalankan dengan: npm test
// Menguji:
// 1. Integritas data seed 57 menu Warcoffe 13 (stok = NULL, varian suhu akurat)
// 2. Validasi input transaksi & pengeluaran (menolak kosong, negatif, huruf)
// 3. Perhitungan rekap bulanan (pemasukan, pengeluaran, selisih bersih = Rp0 diff)
// 4. Evaluasi stok menipis (hanya menghitung stok yang sudah diisi pemilik)
// ============================================================================

import assert from "node:assert/strict";
import {
  INITIAL_MENU_CATEGORIES,
  INITIAL_MENU_ITEMS,
} from "../src/lib/menu-seed-data";
import {
  calculateCartTotal,
  calculateChangeAmount,
  calculateMonthlySummary,
  getLowStockMenuItems,
  validateExpenseInput,
  validateSaleTransactionInput,
} from "../src/lib/calculations";
import { buildMonthlyHistory } from "../src/lib/ai-monthly-history";
import { formatIDR, getCurrentMonthKey, getMenuVariantOptions } from "../src/lib/format";
import {
  isProtectedRoute,
  translateSupabaseAuthError,
  validateOwnerLoginInput,
} from "../src/lib/auth";
import { ExpenseRecord, SalesTransaction } from "../src/types/warcoffe";

function runTests() {
  console.log("Menjalankan pengujian validasi & kalkulasi bisnis Warcoffe 13...\n");

  // 1. Test Menu Seed Integrity (Bagian 2 & 3 Master Prompt)
  assert.equal(
    INITIAL_MENU_CATEGORIES.length,
    3,
    "Harus terdapat tepat 3 kategori menu awal"
  );
  assert.equal(
    INITIAL_MENU_ITEMS.length,
    57,
    "Jumlah entri menu seed harus tepat 57 item"
  );

  const kemasanCount = INITIAL_MENU_ITEMS.filter(
    (m) => m.category_id === "cat-kemasan"
  ).length;
  const racikanCount = INITIAL_MENU_ITEMS.filter(
    (m) => m.category_id === "cat-racikan"
  ).length;
  const makananCount = INITIAL_MENU_ITEMS.filter(
    (m) => m.category_id === "cat-makanan"
  ).length;

  assert.equal(kemasanCount, 20, "Minuman Kemasan harus 20 item");
  assert.equal(racikanCount, 23, "Minuman Racikan / Sachet harus 23 item");
  assert.equal(makananCount, 14, "Makanan harus 14 item");

  // Pastikan seluruh stok awal bernilai null
  for (const item of INITIAL_MENU_ITEMS) {
    assert.equal(
      item.current_stock,
      null,
      `Stok awal untuk ${item.name} harus NULL`
    );
  }

  // Pastikan item dengan suhu tidak disebutkan berstatus UNSPECIFIED
  const unspecifiedNames = [
    "Matcha Zen Latte",
    "Nutrisari",
    "Chocolatos",
    "Mextea Teh Tarik",
    "Beng Beng",
    "Good Day Freeze",
    "Caffelatte",
    "Dalgona",
    "Ovaltine",
    "Bonteh Teh Tarik",
  ];
  for (const name of unspecifiedNames) {
    const found = INITIAL_MENU_ITEMS.find(
      (m) => m.name === name && m.category_id === "cat-racikan"
    );
    assert.ok(found, `Menu ${name} harus ada di kategori racikan`);
    assert.equal(
      found.temperature_mode,
      "UNSPECIFIED",
      `Menu ${name} tidak boleh ditebak suhunya (harus UNSPECIFIED)`
    );
    const variants = getMenuVariantOptions(found);
    assert.equal(variants.length, 1);
    assert.equal(variants[0].variant_key, "UNSPECIFIED");
  }

  // Pastikan Teh Manis memiliki Panas Rp3.000 & Dingin Rp4.000
  const tehManis = INITIAL_MENU_ITEMS.find((m) => m.id === "mr-07");
  assert.ok(tehManis);
  assert.equal(tehManis.temperature_mode, "HOT_COLD");
  assert.equal(tehManis.hot_price, 3000);
  assert.equal(tehManis.cold_price, 4000);

  console.log("✔ [LULUS] Uji 1: Integritas 57 Katalog Menu Seed & Aturan Varian/Stok NULL");

  // 2. Test Input Validation (Sesuai Rencana Pengujian Bab 6)
  const validExp = validateExpenseInput({
    expense_date: "2026-11-20",
    description: "Beli Kopi & Gula",
    category: "Bahan Baku & Kemasan",
    amount: 20000,
  });
  assert.equal(validExp.valid, true);

  const emptyAmountExp = validateExpenseInput({
    expense_date: "2026-11-20",
    description: "Beli Kopi",
    category: "Bahan Baku & Kemasan",
    amount: "",
  });
  assert.equal(emptyAmountExp.valid, false, "Nominal kosong harus ditolak");

  const negativeAmountExp = validateExpenseInput({
    expense_date: "2026-11-20",
    description: "Beli Kopi",
    category: "Bahan Baku & Kemasan",
    amount: -5000,
  });
  assert.equal(negativeAmountExp.valid, false, "Nominal negatif harus ditolak");

  const alphaAmountExp = validateExpenseInput({
    expense_date: "2026-11-20",
    description: "Beli Kopi",
    category: "Bahan Baku & Kemasan",
    amount: "20ribu",
  });
  assert.equal(alphaAmountExp.valid, false, "Nominal berisi huruf harus ditolak");

  const emptyDateExp = validateExpenseInput({
    expense_date: "",
    description: "Beli Kopi",
    category: "Bahan Baku & Kemasan",
    amount: 20000,
  });
  assert.equal(emptyDateExp.valid, false, "Tanggal kosong harus ditolak");

  console.log("✔ [LULUS] Uji 2: Validasi Input Transaksi & Penolakan Nominal Tidak Valid");

  // 3. Test POS Cart & Change Calculation
  const sampleCart = [
    {
      cart_item_id: "mr-06__PANAS",
      menu_item_id: "mr-06",
      menu_name: "Kopi Liong",
      category_id: "cat-racikan",
      category_name: "Minuman Racikan / Sachet",
      variant_key: "PANAS" as const,
      variant_label: "Panas",
      unit_price: 5000,
      quantity: 2,
      line_total: 10000,
    },
    {
      cart_item_id: "fd-03__DEFAULT",
      menu_item_id: "fd-03",
      menu_name: "Indomie Telur",
      category_id: "cat-makanan",
      category_name: "Makanan",
      variant_key: "DEFAULT" as const,
      variant_label: "Standar",
      unit_price: 11000,
      quantity: 1,
      line_total: 11000,
    },
  ];

  const totalCart = calculateCartTotal(sampleCart);
  assert.equal(totalCart, 21000);
  assert.equal(calculateChangeAmount(totalCart, 50000), 29000);

  const underpaidCheck = validateSaleTransactionInput({
    cart: sampleCart,
    paymentMethod: "TUNAI",
    amountPaid: 15000,
  });
  assert.equal(underpaidCheck.valid, false, "Pembayaran kurang dari total harus ditolak");

  console.log("✔ [LULUS] Uji 3: Kalkulasi Keranjang Kasir (POS) & Uang Kembalian");

  // 4. Test Monthly Summary Calculation (Accuracy vs Manual Spreadsheet = Rp0 diff)
  const sampleTransactions: SalesTransaction[] = [
    {
      id: "tx-1",
      transaction_number: "WC13-20261120-1001",
      transaction_date: "2026-11-20T09:00:00.000Z",
      subtotal_amount: 21000,
      total_amount: 21000,
      payment_method: "TUNAI",
      amount_paid: 25000,
      change_amount: 4000,
      customer_note: "",
      source: "POS_MANUAL",
      is_demo: false,
      created_at: "2026-11-20T09:00:00.000Z",
      updated_at: "2026-11-20T09:00:00.000Z",
      items: [
        {
          id: "i-1",
          transaction_id: "tx-1",
          menu_item_id: "mr-06",
          menu_name_snapshot: "Kopi Liong",
          category_name_snapshot: "Minuman Racikan / Sachet",
          variant_label: "Panas",
          unit_price: 5000,
          quantity: 2,
          line_total: 10000,
        },
        {
          id: "i-2",
          transaction_id: "tx-1",
          menu_item_id: "fd-03",
          menu_name_snapshot: "Indomie Telur",
          category_name_snapshot: "Makanan",
          variant_label: "Standar",
          unit_price: 11000,
          quantity: 1,
          line_total: 11000,
        },
      ],
    },
    {
      id: "tx-2",
      transaction_number: "WC13-20261120-1002",
      transaction_date: "2026-11-20T13:00:00.000Z",
      subtotal_amount: 15000,
      total_amount: 15000,
      payment_method: "QRIS",
      amount_paid: 15000,
      change_amount: 0,
      customer_note: "",
      source: "POS_MANUAL",
      is_demo: false,
      created_at: "2026-11-20T13:00:00.000Z",
      updated_at: "2026-11-20T13:00:00.000Z",
      items: [
        {
          id: "i-3",
          transaction_id: "tx-2",
          menu_item_id: "mr-06",
          menu_name_snapshot: "Kopi Liong",
          category_name_snapshot: "Minuman Racikan / Sachet",
          variant_label: "Panas",
          unit_price: 5000,
          quantity: 3,
          line_total: 15000,
        },
      ],
    },
  ];

  const sampleExpenses: ExpenseRecord[] = [
    {
      id: "exp-1",
      expense_date: "2026-11-20",
      description: "Beli Gas Elpiji 3kg",
      category: "Gas, Listrik & Air",
      amount: 22000,
      note: "",
      source: "MANUAL",
      is_demo: false,
      created_at: "2026-11-20T08:00:00.000Z",
      updated_at: "2026-11-20T08:00:00.000Z",
    },
  ];

  const summary = calculateMonthlySummary({
    transactions: sampleTransactions,
    expenses: sampleExpenses,
    monthKey: "2026-11",
    todayDateKey: "2026-11-20",
  });

  assert.equal(summary.monthly_revenue, 36000);
  assert.equal(summary.monthly_expenses, 22000);
  assert.equal(summary.net_difference, 14000);
  assert.equal(summary.monthly_transaction_count, 2);
  assert.equal(summary.top_selling_menus[0].menu_name, "Kopi Liong");
  assert.equal(summary.top_selling_menus[0].total_quantity_sold, 5);

  console.log("✔ [LULUS] Uji 4: Akurasi Rekap Bulanan (Pemasukan, Pengeluaran, Selisih & Menu Terlaris)");

  // 5. Test Low Stock Alert Rule (Null stock must NOT trigger low stock alert)
  const initialLowStock = getLowStockMenuItems(INITIAL_MENU_ITEMS);
  assert.equal(
    initialLowStock.length,
    0,
    "Menu dengan stok NULL tidak boleh memicu peringatan stok menipis"
  );

  const modifiedMenu = INITIAL_MENU_ITEMS.map((m, idx) =>
    idx === 0 ? { ...m, current_stock: 3, min_stock_threshold: 5 } : m
  );
  const afterOwnerEnteredStock = getLowStockMenuItems(modifiedMenu);
  assert.equal(afterOwnerEnteredStock.length, 1);
  assert.equal(afterOwnerEnteredStock[0].id, "mk-01");

  assert.equal(formatIDR(11000), "Rp11.000");

  console.log("✔ [LULUS] Uji 5: Evaluasi Peringatan Stok Menipis & Format Rupiah (id-ID)");

  // 6. Test Owner-Only Authentication Validation & Route Protection Rules
  assert.equal(isProtectedRoute("/"), false, "Root URL '/' harus berupa halaman login publik");
  assert.equal(isProtectedRoute("/dashboard"), true, "/dashboard wajib diproteksi");
  assert.equal(isProtectedRoute("/pos"), true, "/pos wajib diproteksi");
  assert.equal(isProtectedRoute("/transactions"), true, "/transactions wajib diproteksi");
  assert.equal(isProtectedRoute("/menu"), true, "/menu wajib diproteksi");
  assert.equal(isProtectedRoute("/stock"), true, "/stock wajib diproteksi");
  assert.equal(isProtectedRoute("/expenses"), true, "/expenses wajib diproteksi");
  assert.equal(isProtectedRoute("/reports"), true, "/reports wajib diproteksi");
  assert.equal(isProtectedRoute("/ai-assistant"), true, "/ai-assistant wajib diproteksi");
  assert.equal(isProtectedRoute("/audit-log"), true, "/audit-log wajib diproteksi");

  assert.equal(validateOwnerLoginInput("", "secret").valid, false, "Email kosong harus ditolak");
  assert.equal(validateOwnerLoginInput("bukan-email", "secret").valid, false, "Format email salah harus ditolak");
  assert.equal(validateOwnerLoginInput("owner@warcoffe13.id", "").valid, false, "Password kosong harus ditolak");
  assert.equal(validateOwnerLoginInput("owner@warcoffe13.id", "rahasia123").valid, true, "Input kredensial valid harus diterima");

  const invalidCredMsg = translateSupabaseAuthError("Invalid login credentials");
  assert.ok(invalidCredMsg.includes("Email atau kata sandi salah"));
  const expiredMsg = translateSupabaseAuthError("JWT expired");
  assert.ok(expiredMsg.includes("Sesi login Anda telah berakhir"));

  console.log("✔ [LULUS] Uji 6: Alur Autentikasi Owner-Only, Proteksi Rute, & Penanganan Kredensial/Sesi");

  // 7. Test AI Monthly History (maksimal 12 bulan, bulan kosong, konsistensi laporan)
  const makeAiHistoryTransaction = (
    id: string,
    dateKey: string,
    items: Array<{
      id: string;
      name: string;
      qty: number;
      unitPrice: number;
    }>
  ): SalesTransaction => {
    const total = items.reduce(
      (sum, item) => sum + item.qty * item.unitPrice,
      0
    );
    return {
      id,
      transaction_number: `WC13-${dateKey.replace(/-/g, "")}-${id}`,
      transaction_date: `${dateKey}T12:00:00.000Z`,
      subtotal_amount: total,
      total_amount: total,
      payment_method: "TUNAI",
      amount_paid: total,
      change_amount: 0,
      customer_note: "",
      source: "POS_MANUAL",
      is_demo: false,
      created_at: `${dateKey}T12:00:00.000Z`,
      updated_at: `${dateKey}T12:00:00.000Z`,
      items: items.map((item) => ({
        id: item.id,
        transaction_id: id,
        menu_item_id: item.name.toLowerCase().replace(/\s+/g, "-"),
        menu_name_snapshot: item.name,
        category_name_snapshot: "Minuman Racikan / Sachet",
        variant_label: "Panas",
        unit_price: item.unitPrice,
        quantity: item.qty,
        line_total: item.unitPrice * item.qty,
      })),
    };
  };

  const makeAiHistoryExpense = (
    id: string,
    dateKey: string,
    amount: number
  ): ExpenseRecord => ({
    id,
    expense_date: dateKey,
    description: "Uji riwayat bulanan AI",
    category: "Bahan Baku & Kemasan",
    amount,
    note: "",
    source: "MANUAL",
    is_demo: false,
    created_at: `${dateKey}T08:00:00.000Z`,
    updated_at: `${dateKey}T08:00:00.000Z`,
  });

  const aiHistoryMonths = [
    "2025-11",
    "2025-12",
    "2026-01",
    "2026-02",
    "2026-03",
    "2026-04",
    "2026-05",
    "2026-06",
    "2026-07",
    "2026-08",
    "2026-09",
    "2026-10",
    "2026-11",
  ];
  const aiHistoryTransactions: SalesTransaction[] = [];
  const aiHistoryExpenses: ExpenseRecord[] = [];

  aiHistoryMonths.forEach((month, index) => {
    if (month === "2026-02") return; // bulan kosong di tengah rentang

    const items =
      month === "2026-11"
        ? [
            { id: "item-a", name: "Menu A", qty: 5, unitPrice: 1000 },
            { id: "item-b", name: "Menu B", qty: 4, unitPrice: 1000 },
            { id: "item-c", name: "Menu C", qty: 3, unitPrice: 1000 },
            { id: "item-d", name: "Menu D", qty: 1, unitPrice: 1000 },
          ]
        : [
            {
              id: "item-main",
              name: `Menu ${month}`,
              qty: 1,
              unitPrice: 10000 + index * 1000,
            },
          ];

    aiHistoryTransactions.push(
      makeAiHistoryTransaction(`tx-ai-${month}`, `${month}-15`, items)
    );
    aiHistoryExpenses.push(
      makeAiHistoryExpense(
        `exp-ai-${month}`,
        `${month}-20`,
        2000 + index * 100
      )
    );
  });

  // Data setelah endMonth harus diabaikan.
  aiHistoryTransactions.push(
    makeAiHistoryTransaction("tx-ai-future", "2026-12-10", [
      { id: "item-future", name: "Menu Future", qty: 1, unitPrice: 999999 },
    ])
  );
  aiHistoryExpenses.push(
    makeAiHistoryExpense("exp-ai-future", "2026-12-10", 888888)
  );

  const aiHistory = buildMonthlyHistory({
    transactions: aiHistoryTransactions,
    expenses: aiHistoryExpenses,
    endMonth: "2026-11",
    maxMonths: 12,
  });

  assert.equal(aiHistory.length, 12, "Riwayat AI maksimal 12 bulan");
  assert.deepEqual(
    aiHistory.map((entry) => entry.month),
    aiHistoryMonths.slice(1),
    "Riwayat AI harus urut naik dan dibatasi 12 bulan terakhir"
  );
  assert.equal(
    aiHistory.some((entry) => entry.month === "2026-12"),
    false,
    "Data setelah endMonth tidak boleh masuk riwayat"
  );
  assert.equal(
    aiHistory[aiHistory.length - 1].month,
    "2026-11",
    "Entri terakhir harus bulan analisis"
  );

  const februaryEntry = aiHistory.find((entry) => entry.month === "2026-02");
  assert.ok(februaryEntry, "Bulan kosong di tengah harus tetap disertakan");
  assert.equal(februaryEntry.monthly_revenue, 0);
  assert.equal(februaryEntry.monthly_expenses, 0);
  assert.equal(februaryEntry.net_difference, 0);
  assert.equal(februaryEntry.transaction_count, 0);
  assert.equal(februaryEntry.top_selling_items.length, 0);

  const novemberEntry = aiHistory.find((entry) => entry.month === "2026-11");
  assert.ok(novemberEntry, "Entri November 2026 harus ada");
  assert.equal(
    novemberEntry.top_selling_items.length,
    3,
    "Menu terlaris per bulan maksimal 3 item"
  );
  assert.deepEqual(
    novemberEntry.top_selling_items.map((item) => item.name),
    ["Menu A", "Menu B", "Menu C"],
    "Menu terlaris harus urut qty lalu revenue"
  );

  for (const entry of aiHistory) {
    const comparison = calculateMonthlySummary({
      transactions: aiHistoryTransactions,
      expenses: aiHistoryExpenses,
      monthKey: entry.month,
    });
    assert.equal(
      entry.monthly_revenue,
      comparison.monthly_revenue,
      `Omzet ${entry.month} harus sama dengan calculateMonthlySummary`
    );
    assert.equal(
      entry.monthly_expenses,
      comparison.monthly_expenses,
      `Pengeluaran ${entry.month} harus sama dengan calculateMonthlySummary`
    );
    assert.equal(
      entry.net_difference,
      comparison.net_difference,
      `Selisih kas ${entry.month} harus sama dengan calculateMonthlySummary`
    );
    assert.equal(
      entry.transaction_count,
      comparison.monthly_transaction_count,
      `Jumlah transaksi ${entry.month} harus sama dengan calculateMonthlySummary`
    );
    assert.deepEqual(
      entry.top_selling_items,
      comparison.top_selling_menus.slice(0, 3).map((menu) => ({
        name: menu.menu_name,
        qty: menu.total_quantity_sold,
        revenue: menu.total_revenue,
      })),
      `Menu terlaris ${entry.month} harus sama dengan calculateMonthlySummary`
    );
  }

  const calendarHistory = buildMonthlyHistory({
    transactions: aiHistoryTransactions,
    expenses: aiHistoryExpenses,
    endMonth: "2026-12",
    maxMonths: 12,
  });
  assert.equal(calendarHistory.length, 12, "Riwayat AI maksimal 12 bulan");
  assert.equal(
    calendarHistory[0].month,
    "2026-01",
    "Jendela 12 bulan bergeser mengikuti endMonth"
  );
  assert.equal(
    calendarHistory[calendarHistory.length - 1].month,
    "2026-12",
    "Riwayat AI harus berakhir di endMonth, bukan bulan analisis"
  );
  const decemberEntry = calendarHistory.find(
    (entry) => entry.month === "2026-12"
  );
  assert.ok(decemberEntry, "Bulan kalender berjalan harus masuk riwayat");
  assert.equal(decemberEntry.monthly_revenue, 999999);
  assert.equal(decemberEntry.monthly_expenses, 888888);
  assert.equal(decemberEntry.transaction_count, 1);

  const runningMonth = getCurrentMonthKey();
  const runningHistory = buildMonthlyHistory({
    transactions: [
      makeAiHistoryTransaction("tx-running", `${runningMonth}-10`, [
        {
          id: "item-running",
          name: "Menu Bulan Berjalan",
          qty: 1,
          unitPrice: 12000,
        },
      ]),
    ],
    expenses: [],
    endMonth: runningMonth,
  });
  assert.equal(
    runningHistory[runningHistory.length - 1]?.month,
    runningMonth,
    "Riwayat AI harus berakhir di bulan kalender berjalan"
  );

  const futureOnlyHistory = buildMonthlyHistory({
    transactions: [
      makeAiHistoryTransaction("tx-only-future", "2026-12-01", [
        { id: "item-only-future", name: "Menu Desember", qty: 1, unitPrice: 5000 },
      ]),
    ],
    expenses: [],
    endMonth: "2026-11",
  });
  assert.deepEqual(
    futureOnlyHistory,
    [],
    "Tanpa data sampai endMonth, riwayat AI harus kosong"
  );

  const shortHistory = buildMonthlyHistory({
    transactions: [
      makeAiHistoryTransaction("tx-short-sep", "2026-09-10", [
        { id: "item-sep", name: "Menu September", qty: 1, unitPrice: 7000 },
      ]),
      makeAiHistoryTransaction("tx-short-nov", "2026-11-10", [
        { id: "item-nov", name: "Menu November", qty: 1, unitPrice: 9000 },
      ]),
    ],
    expenses: [],
    endMonth: "2026-11",
  });
  assert.deepEqual(
    shortHistory.map((entry) => entry.month),
    ["2026-09", "2026-10", "2026-11"],
    "Rentang harus mulai dari bulan data paling awal dan mengisi bulan kosong"
  );
  assert.equal(shortHistory[1].monthly_revenue, 0);
  assert.equal(shortHistory[1].monthly_expenses, 0);

  console.log("✔ [LULUS] Uji 7: Riwayat Bulanan AI (12 Bulan, Bulan Kosong, dan Konsistensi Laporan)");
  console.log("\nSEMUA PENGUJIAN LULUS DENGAN SUKSES!");
}

runTests();
