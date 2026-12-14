// ============================================================================
// WARCOFFE 13 - AI PERIOD RESOLVER TESTS
// ============================================================================
// Jalankan dengan: npx tsx scripts/test-ai-period-resolver.ts
// Menguji resolver periode analisis AI yang murni (tanpa UI/backend).
// ============================================================================

import assert from "node:assert/strict";
import {
  AIPeriod,
  resolvePeriod,
} from "../src/lib/ai-period-resolver";
import {
  buildMonthlyHistoryForMonths,
  listAvailableMonthKeys,
} from "../src/lib/ai-monthly-history";
import type { ExpenseRecord, SalesTransaction } from "../src/types/warcoffe";

const NOW_DES = new Date("2026-12-11T03:00:00Z");
const NOW_NOV = new Date("2026-11-10T03:00:00Z");
const NOW_OKT = new Date("2026-10-11T03:00:00Z");
const NOW_FEB = new Date("2026-02-10T03:00:00Z");
const NOW_JAN = new Date("2026-01-10T03:00:00Z");
const NOW_MAR = new Date("2026-03-10T03:00:00Z");
const NOW_BOUNDARY = new Date("2026-12-31T17:30:00Z");

const D4 = ["2026-08", "2026-09", "2026-10", "2026-11"];
const D4D = [...D4, "2026-12"];
const D5 = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
const D13 = [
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
const D_MEI = ["2025-04", "2025-05", "2025-06"];
const D_Q4 = ["2025-10", "2025-11", "2025-12"];
const D_NDJ = ["2025-11", "2025-12", "2026-01"];
const INVALID_AVAIL = ["2026-10", "2026-09", "2026-10", "bukan-bulan", "2026-13"];

const PREV_OKT: AIPeriod = {
  mode: "single",
  months: ["2026-10"],
  primaryMonth: "2026-10",
  source: "explicit",
  assumed: false,
  label: "Oktober 2026",
};
const PREV_RANGE: AIPeriod = {
  mode: "range",
  months: ["2026-09", "2026-10", "2026-11"],
  primaryMonth: "2026-11",
  source: "relative",
  assumed: false,
  label: "Sep-Nov 2026",
};
const PREV_ASSUMED: AIPeriod = {
  mode: "single",
  months: ["2026-11"],
  primaryMonth: "2026-11",
  source: "default",
  assumed: true,
  label: "November 2026",
};

function summarize(period: AIPeriod): string {
  return `${period.source}/${period.mode}; [${period.months.join(
    ","
  )}]; ${period.primaryMonth}; ${period.assumed}; "${period.label}"`;
}

let passed = 0;
let failed = 0;

function check(
  name: string,
  input: {
    question: string;
    now: Date;
    availableMonths: string[];
    previous?: AIPeriod | null;
  },
  expected: string
): void {
  try {
    const actual = summarize(resolvePeriod(input));
    assert.equal(actual, expected);
    passed += 1;
    console.log(`✔ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`✘ ${name}`);
    console.error(`  expected: ${expected}`);
    try {
      console.error(`  actual  : ${summarize(resolvePeriod(input))}`);
    } catch (innerError) {
      console.error(`  actual  : <error> ${String(innerError)}`);
    }
  }
}

console.log("Menjalankan pengujian resolver periode AI Warcoffe 13...\n");

check(
  "1. Desember eksplisit walau belum ada data",
  {
    question: "Berapa omzet Desember 2026?",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

check(
  "2. Desember eksplisit saat data Desember tersedia",
  {
    question: "Berapa omzet Desember 2026?",
    now: NOW_DES,
    availableMonths: D4D,
  },
  'explicit/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

check(
  "3. Dua bulan eksplisit menjadi compare",
  {
    question: "bandingkan Oktober dan November",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/compare; [2026-10,2026-11]; 2026-11; false; "Okt & Nov 2026"'
);

check(
  "4. Tiga bulan terakhir memakai bulan selesai sebelumnya",
  {
    question: "tiga bulan terakhir",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "5. Bulan lalu",
  {
    question: "bulan lalu",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/single; [2026-11]; 2026-11; false; "November 2026"'
);

check(
  "6. Pertanyaan tanpa bulan memakai periode pesan sebelumnya",
  {
    question: "pengeluaran bahan baku",
    now: NOW_DES,
    availableMonths: D4,
    previous: PREV_OKT,
  },
  'sticky/single; [2026-10]; 2026-10; false; "Oktober 2026"'
);

check(
  "7. Tanpa bulan dan tanpa previous memakai bulan data terakhir",
  {
    question: "pengeluaran bahan baku",
    now: NOW_DES,
    availableMonths: D4,
  },
  'default/single; [2026-11]; 2026-11; true; "November 2026"'
);

check(
  "8. Bulan berjalan tersedia dipakai tanpa asumsi",
  {
    question: "pengeluaran bahan baku",
    now: NOW_DES,
    availableMonths: D4D,
  },
  'default/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

check(
  "9. Rentang eksplisit Sep sampai Nov",
  {
    question: "Sep sampai Nov",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "10. Mei tanpa tahun saat Maret memakai tahun lalu",
  {
    question: "omzet Mei",
    now: NOW_MAR,
    availableMonths: D_MEI,
  },
  'explicit/single; [2025-05]; 2025-05; false; "Mei 2025"'
);

check(
  "11. Mei tanpa tahun saat Desember memakai tahun berjalan",
  {
    question: "omzet Mei",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/single; [2026-05]; 2026-05; false; "Mei 2026"'
);

check(
  "12. Bulan masa depan eksplisit dipertahankan",
  {
    question: "omzet Januari 2027",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/single; [2027-01]; 2027-01; false; "Januari 2027"'
);

check(
  "13. Pertanyaan tanpa petunjuk bulan memakai data terakhir",
  {
    question: "omzet?",
    now: NOW_DES,
    availableMonths: D4,
  },
  'default/single; [2026-11]; 2026-11; true; "November 2026"'
);

check(
  "14. Bulan ini mengalahkan sticky",
  {
    question: "bulan ini",
    now: NOW_DES,
    availableMonths: D4,
    previous: PREV_OKT,
  },
  'relative/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

check(
  "15. Bulan kemarin pada Januari",
  {
    question: "bulan kemarin",
    now: NOW_JAN,
    availableMonths: D_Q4,
  },
  'relative/single; [2025-12]; 2025-12; false; "Desember 2025"'
);

check(
  "16. Dua belas bulan terakhir",
  {
    question: "dua belas bulan terakhir",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2025-12,2026-01,2026-02,2026-03,2026-04,2026-05,2026-06,2026-07,2026-08,2026-09,2026-10,2026-11]; 2026-11; false; "Des 2025-Nov 2026"'
);

check(
  "17. Tiga belas bulan dijepit menjadi dua belas",
  {
    question: "13 bulan terakhir",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2025-12,2026-01,2026-02,2026-03,2026-04,2026-05,2026-06,2026-07,2026-08,2026-09,2026-10,2026-11]; 2026-11; false; "Des 2025-Nov 2026"'
);

check(
  "18. Keseluruhan memakai semua bulan tersedia",
  {
    question: "keseluruhan",
    now: NOW_DES,
    availableMonths: D5,
  },
  'relative/range; [2026-07,2026-08,2026-09,2026-10,2026-11]; 2026-11; false; "Jul-Nov 2026"'
);

check(
  "19. Semua data dibatasi dua belas bulan terakhir",
  {
    question: "semua data",
    now: NOW_DES,
    availableMonths: D13,
  },
  'relative/range; [2025-12,2026-01,2026-02,2026-03,2026-04,2026-05,2026-06,2026-07,2026-08,2026-09,2026-10,2026-11]; 2026-11; false; "Des 2025-Nov 2026"'
);

check(
  "20. Compare lintas tahun dengan tahun eksplisit",
  {
    question: "bandingkan Oktober 2025 dengan November 2026",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/compare; [2025-10,2026-11]; 2026-11; false; "Okt 2025 & Nov 2026"'
);

check(
  "21. Rentang dengan tahun di akhir",
  {
    question: "Sep sampai Nov 2025",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/range; [2025-09,2025-10,2025-11]; 2025-11; false; "Sep-Nov 2025"'
);

check(
  "22. Rentang lintas tahun November sampai Januari",
  {
    question: "November sampai Januari",
    now: NOW_FEB,
    availableMonths: D_NDJ,
  },
  'explicit/range; [2025-11,2025-12,2026-01]; 2026-01; false; "Nov 2025-Jan 2026"'
);

check(
  "23. Sticky mempertahankan mode range",
  {
    question: "bandingkan omzet",
    now: NOW_DES,
    availableMonths: D4,
    previous: PREV_RANGE,
  },
  'sticky/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "24. Tiga bulan terakhir pada Januari",
  {
    question: "tiga bulan terakhir",
    now: NOW_JAN,
    availableMonths: D_Q4,
  },
  'relative/range; [2025-10,2025-11,2025-12]; 2025-12; false; "Okt-Des 2025"'
);

check(
  "25. Tanpa data sama sekali tetap memakai bulan berjalan",
  {
    question: "omzet?",
    now: NOW_DES,
    availableMonths: [],
  },
  'default/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

check(
  "26. Singkatan Agt",
  {
    question: "Agt 2026",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/single; [2026-08]; 2026-08; false; "Agustus 2026"'
);

check(
  "27. Singkatan Okt",
  {
    question: "okt",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/single; [2026-10]; 2026-10; false; "Oktober 2026"'
);

check(
  "28. Januari tanpa tahun tidak mundur ke tahun lalu",
  {
    question: "Januari",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/single; [2026-01]; 2026-01; false; "Januari 2026"'
);

check(
  "29. Desember tanpa tahun saat November memakai tahun lalu",
  {
    question: "Desember",
    now: NOW_NOV,
    availableMonths: D4,
  },
  'explicit/single; [2025-12]; 2025-12; false; "Desember 2025"'
);

check(
  "30. Zona waktu Jakarta melewati batas tahun",
  {
    question: "bulan lalu",
    now: NOW_BOUNDARY,
    availableMonths: ["2026-11", "2026-12"],
  },
  'relative/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

check(
  "31. Available months invalid dinormalisasi",
  {
    question: "tiga bulan terakhir",
    now: NOW_DES,
    availableMonths: INVALID_AVAIL,
  },
  'relative/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "32. Sticky mewarisi assumed",
  {
    question: "menu terlarisnya?",
    now: NOW_DES,
    availableMonths: D4,
    previous: PREV_ASSUMED,
  },
  'sticky/single; [2026-11]; 2026-11; true; "November 2026"'
);

check(
  "33. Compare relatif bulan lalu dengan bulan ini",
  {
    question: "bandingkan bulan lalu dengan bulan ini",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/compare; [2026-11,2026-12]; 2026-12; false; "Nov & Des 2026"'
);

check(
  "34. Compare tanpa tahun pada Oktober memakai tahun lalu",
  {
    question: "bandingkan Oktober dan November",
    now: NOW_OKT,
    availableMonths: D4,
  },
  'explicit/compare; [2025-10,2025-11]; 2025-11; false; "Okt & Nov 2025"'
);

check(
  "35. Rentang lebih dari dua belas bulan dijepit",
  {
    question: "Januari 2025 sampai Desember 2026",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/range; [2026-01,2026-02,2026-03,2026-04,2026-05,2026-06,2026-07,2026-08,2026-09,2026-10,2026-11,2026-12]; 2026-12; false; "Jan-Des 2026"'
);

check(
  "36. Rentang dengan tanda hubung",
  {
    question: "omzet Sep-Nov 2026",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "37. Compare tiga bulan",
  {
    question: "bandingkan Okt, Nov, dan Des 2026",
    now: NOW_DES,
    availableMonths: D4,
  },
  'explicit/compare; [2026-10,2026-11,2026-12]; 2026-12; false; "Okt, Nov & Des 2026"'
);

check(
  "38. Semua data tanpa data tersedia",
  {
    question: "semua data",
    now: NOW_DES,
    availableMonths: [],
  },
  'relative/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

check(
  "39. Tiga bulan terakhir dalam angka",
  {
    question: "2 bulan terakhir",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-10,2026-11]; 2026-11; false; "Okt-Nov 2026"'
);

function checkHistory(name: string, fn: () => void): void {
  try {
    fn();
    passed += 1;
    console.log(`✔ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`✘ ${name}`);
    console.error(`  ${String(error)}`);
  }
}

function monthKeys(startYear: number, startMonth: number, count: number): string[] {
  const keys: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const total = startYear * 12 + (startMonth - 1) + index;
    const year = Math.floor(total / 12);
    const month = (total % 12) + 1;
    keys.push(`${year}-${String(month).padStart(2, "0")}`);
  }
  return keys;
}

console.log("\nMenjalankan pengujian riwayat bulanan untuk resolver...\n");

const sampleSale: SalesTransaction = {
  id: "trx-okt",
  transaction_number: "TRX-2025-10-001",
  transaction_date: "2025-10-15T10:00:00+07:00",
  subtotal_amount: 15000,
  total_amount: 15000,
  payment_method: "TUNAI",
  amount_paid: 15000,
  change_amount: 0,
  customer_note: "",
  source: "POS_MANUAL",
  is_demo: false,
  items: [
    {
      id: "item-okt",
      transaction_id: "trx-okt",
      menu_item_id: "menu-kopi",
      menu_name_snapshot: "Kopi Liong",
      category_name_snapshot: "Minuman Racikan",
      variant_label: "Panas",
      unit_price: 15000,
      quantity: 1,
      line_total: 15000,
    },
  ],
  created_at: "2025-10-15T10:00:00+07:00",
  updated_at: "2025-10-15T10:00:00+07:00",
};

const sampleExpense: ExpenseRecord = {
  id: "exp-nov",
  expense_date: "2026-11-05",
  description: "Beli gula",
  category: "Bahan Baku & Kemasan",
  amount: 5000,
  note: "",
  source: "MANUAL",
  is_demo: false,
  created_at: "2026-11-05T09:00:00+07:00",
  updated_at: "2026-11-05T09:00:00+07:00",
};

checkHistory("40. Daftar bulan tersedia digabung dan unik", () => {
  const months = listAvailableMonthKeys(
    [sampleSale, { ...sampleSale, id: "trx-dup" }],
    [sampleExpense]
  );
  assert.deepEqual(months, ["2025-10", "2026-11"]);
});

checkHistory("41. Riwayat memuat dua bulan berjauhan dalam 12 entri", () => {
  const history = buildMonthlyHistoryForMonths({
    transactions: [sampleSale],
    expenses: [sampleExpense],
    months: ["2025-10", "2026-11"],
  });
  assert.equal(history.length, 12);
  assert.equal(history[history.length - 1].month, "2026-11");
  const october = history.find((entry) => entry.month === "2025-10");
  assert.ok(october);
  assert.equal(october.monthly_revenue, 15000);
  const november = history.find((entry) => entry.month === "2026-11");
  assert.ok(november);
  assert.equal(november.monthly_expenses, 5000);
});

checkHistory("42. Bulan yang diminta tetapi kosong tetap muncul nilai 0", () => {
  const history = buildMonthlyHistoryForMonths({
    transactions: [sampleSale],
    expenses: [sampleExpense],
    months: ["2027-01"],
  });
  assert.equal(history.length, 12);
  const future = history.find((entry) => entry.month === "2027-01");
  assert.ok(future);
  assert.equal(future.monthly_revenue, 0);
  assert.equal(future.monthly_expenses, 0);
  assert.equal(future.transaction_count, 0);
});

checkHistory("43. Rentang lebih dari 12 bulan memakai 12 bulan terakhir", () => {
  const history = buildMonthlyHistoryForMonths({
    transactions: [sampleSale],
    expenses: [sampleExpense],
    months: monthKeys(2025, 1, 24),
  });
  assert.equal(history.length, 12);
  assert.equal(history[0].month, "2026-01");
  assert.equal(history[11].month, "2026-12");
});

checkHistory("44. Riwayat tetap mengikuti urutan menaik maksimal 12", () => {
  const history = buildMonthlyHistoryForMonths({
    transactions: [sampleSale],
    expenses: [sampleExpense],
    months: ["2026-09", "2026-10", "2026-11"],
  });
  const months = history.map((entry) => entry.month);
  assert.deepEqual(months, [...months].sort());
  assert.ok(history.length <= 12);
  assert.equal(history[history.length - 1].month, "2026-11");
});

check(
  "45. Tiga bulan ini berarti tiga bulan selesai sebelum bulan berjalan",
  {
    question: "3 bulan ini",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "46. Tiga bulan ini dalam kata",
  {
    question: "tiga bulan ini",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "47. Dua bulan belakangan tetap rentang selesai",
  {
    question: "2 bulan belakangan",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-10,2026-11]; 2026-11; false; "Okt-Nov 2026"'
);

check(
  "48. Tiga bulan kemarin berarti tiga bulan selesai",
  {
    question: "3 bulan kemarin",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "49. Tiga bulan lalu berarti tiga bulan selesai",
  {
    question: "3 bulan lalu",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "50. Pertanyaan rugi dengan 3 bulan ini memakai rentang selesai",
  {
    question: "apakah kita rugi di 3 bulan ini?",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/range; [2026-09,2026-10,2026-11]; 2026-11; false; "Sep-Nov 2026"'
);

check(
  "51. Bulan ini tanpa angka tetap bulan berjalan",
  {
    question: "bulan ini",
    now: NOW_DES,
    availableMonths: D4,
  },
  'relative/single; [2026-12]; 2026-12; false; "Desember 2026"'
);

console.log(`\nSelesai: ${passed} lulus, ${failed} gagal.`);
if (failed > 0) {
  process.exitCode = 1;
}
