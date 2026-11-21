// ============================================================================
// WARCOFFE 13 — INDONESIAN LOCALE (id-ID), RUPIAH (IDR), & CSV UTILITIES
// ============================================================================

import { MenuItem, MenuVariantOption } from "@/types/warcoffe";

/**
 * Format integer Rupiah ke string mata uang Indonesia (contoh: Rp11.000)
 */
export function formatIDR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "Rp0";
  }
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const formattedNumber = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  return isNegative ? `-Rp${formattedNumber}` : `Rp${formattedNumber}`;
}

/**
 * Format tanggal ISO ke format tanggal Indonesia lengkap (contoh: 20 Nov 2026)
 */
export function formatDateID(isoOrDate: string): string {
  if (!isoOrDate) return "-";
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Format tanggal dan waktu ISO ke format Indonesia (contoh: 20 Nov 2026, 14.30)
 */
export function formatDateTimeID(isoString: string): string {
  if (!isoString) return "-";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/**
 * Format YYYY-MM menjadi nama bulan Bahasa Indonesia (contoh: "November 2026")
 */
export function formatMonthKeyID(monthKey: string): string {
  const parts = monthKey.split("-");
  if (parts.length !== 2) return monthKey;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Mendapatkan YYYY-MM saat ini berdasarkan waktu lokal
 */
export function getCurrentMonthKey(refDate: Date = new Date()): string {
  const year = refDate.getFullYear();
  const month = String(refDate.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Mendapatkan YYYY-MM-DD berdasarkan waktu lokal
 */
export function getLocalDateKey(refDate: Date = new Date()): string {
  const year = refDate.getFullYear();
  const month = String(refDate.getMonth() + 1).padStart(2, "0");
  const day = String(refDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Mendapatkan YYYY-MM-DD lokal dari nilai tanggal tersimpan.
 * Timestamp ISO (UTC) dikonversi ke zona waktu lokal agar transaksi dini hari
 * tidak masuk ke tanggal sebelumnya. Nilai tanggal murni dikembalikan apa adanya.
 */
export function getRecordDateKey(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value.slice(0, 10) : getLocalDateKey(d);
}

export type PeriodMode = "month" | "week" | "day" | "range";

export type PeriodFilterValue = {
  mode: PeriodMode;
  monthKey: string; // YYYY-MM
  dayKey: string; // YYYY-MM-DD, tanggal acuan mode hari & minggu
  rangeStart: string; // YYYY-MM-DD
  rangeEnd: string; // YYYY-MM-DD
};

export type DateRange = { start: string; end: string };

/**
 * Nilai awal filter periode: bulan berjalan dengan tanggal hari ini.
 */
export function createDefaultPeriod(refDate: Date = new Date()): PeriodFilterValue {
  const today = getLocalDateKey(refDate);
  return {
    mode: "month",
    monthKey: getCurrentMonthKey(refDate),
    dayKey: today,
    rangeStart: today,
    rangeEnd: today,
  };
}

/**
 * Format Rupiah ringkas untuk sumbu grafik (contoh: Rp200 rb, Rp1,5 jt)
 */
export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  const short = (value: number) =>
    new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value);
  // Spasi tidak terputus agar label sumbu tetap satu baris.
  if (abs >= 1_000_000) return `${sign}Rp${short(abs / 1_000_000)} jt`;
  if (abs >= 1_000) return `${sign}Rp${short(abs / 1_000)} rb`;
  return `${sign}Rp${short(abs)}`;
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Batas awal & akhir periode (inklusif). Minggu dihitung Senin sampai Minggu.
 * Rentang yang terbalik otomatis diurutkan.
 */
export function getPeriodRange(period: PeriodFilterValue): DateRange {
  switch (period.mode) {
    case "day":
      return { start: period.dayKey, end: period.dayKey };
    case "week": {
      const anchor = parseDateKey(period.dayKey);
      const daysFromMonday = (anchor.getDay() + 6) % 7;
      const monday = new Date(
        anchor.getFullYear(),
        anchor.getMonth(),
        anchor.getDate() - daysFromMonday
      );
      const sunday = new Date(
        monday.getFullYear(),
        monday.getMonth(),
        monday.getDate() + 6
      );
      return { start: getLocalDateKey(monday), end: getLocalDateKey(sunday) };
    }
    case "range":
      return period.rangeStart <= period.rangeEnd
        ? { start: period.rangeStart, end: period.rangeEnd }
        : { start: period.rangeEnd, end: period.rangeStart };
    case "month":
    default: {
      const [year, month] = period.monthKey.split("-").map(Number);
      return {
        start: `${period.monthKey}-01`,
        end: getLocalDateKey(new Date(year, month, 0)),
      };
    }
  }
}

/**
 * Cek apakah YYYY-MM-DD berada di dalam periode yang dipilih
 */
export function isDateInPeriod(dateKey: string, period: PeriodFilterValue): boolean {
  const { start, end } = getPeriodRange(period);
  return dateKey >= start && dateKey <= end;
}

/**
 * Label periode (contoh: "November 2026", "16–22 November 2026", "21 November 2026")
 */
export function formatPeriodID(period: PeriodFilterValue): string {
  if (period.mode === "month") return formatMonthKeyID(period.monthKey);

  const { start, end } = getPeriodRange(period);
  const full = (key: string) =>
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parseDateKey(key));

  if (start === end) return full(start);
  if (start.slice(0, 7) === end.slice(0, 7)) {
    return `${Number(start.slice(8))}–${full(end)}`;
  }
  if (start.slice(0, 4) === end.slice(0, 4)) {
    const dayMonth = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
    }).format(parseDateKey(start));
    return `${dayMonth} – ${full(end)}`;
  }
  return `${full(start)} – ${full(end)}`;
}

/**
 * Sebutan periode untuk label rekap
 */
export function getPeriodNoun(period: PeriodFilterValue): string {
  const nouns: Record<PeriodMode, string> = {
    month: "Bulanan",
    week: "Mingguan",
    day: "Harian",
    range: "Periode",
  };
  return nouns[period.mode];
}

/**
 * Kunci periode untuk nama file & baris rekap CSV
 */
export function getPeriodKey(period: PeriodFilterValue): string {
  if (period.mode === "month") return period.monthKey;
  if (period.mode === "day") return period.dayKey;
  const { start, end } = getPeriodRange(period);
  return `${start}_sd_${end}`;
}

/**
 * Menghasilkan daftar opsi varian yang sah untuk sebuah item menu.
 * Mematuhi aturan: jangan menebak varian panas/dingin bila temperature_mode === "UNSPECIFIED".
 */
export function getMenuVariantOptions(item: MenuItem): MenuVariantOption[] {
  switch (item.temperature_mode) {
    case "HOT_ONLY":
      return [
        {
          variant_key: "PANAS",
          label: "Panas",
          price: item.hot_price ?? item.default_price ?? 0,
        },
      ];
    case "HOT_COLD": {
      const options: MenuVariantOption[] = [];
      if (item.hot_price !== null && item.hot_price >= 0) {
        options.push({
          variant_key: "PANAS",
          label: "Panas",
          price: item.hot_price,
        });
      }
      if (item.cold_price !== null && item.cold_price >= 0) {
        options.push({
          variant_key: "DINGIN",
          label: "Dingin",
          price: item.cold_price,
        });
      }
      return options;
    }
    case "UNSPECIFIED":
      return [
        {
          variant_key: "UNSPECIFIED",
          label: "Suhu Tidak Disebutkan",
          price: item.default_price ?? 0,
        },
      ];
    case "NONE":
    default:
      return [
        {
          variant_key: "DEFAULT",
          label: "Standar",
          price: item.default_price ?? 0,
        },
      ];
  }
}

/**
 * Ringkasan teks harga sebuah item menu untuk ditampilkan pada katalog & POS
 */
export function formatMenuPriceLabel(item: MenuItem): string {
  if (item.temperature_mode === "HOT_ONLY") {
    return `Panas ${formatIDR(item.hot_price)}`;
  }
  if (item.temperature_mode === "HOT_COLD") {
    return `Panas ${formatIDR(item.hot_price)} • Dingin ${formatIDR(item.cold_price)}`;
  }
  if (item.temperature_mode === "UNSPECIFIED") {
    return `${formatIDR(item.default_price)} (suhu tidak disebutkan)`;
  }
  return formatIDR(item.default_price);
}

/**
 * Konversi array objek menjadi string CSV yang valid (dengan escaping tanda kutip)
 */
export function objectsToCSV(
  headers: Array<{ key: string; label: string }>,
  rows: Array<Record<string, string | number | boolean | null | undefined>>
): string {
  const escapeCell = (val: string | number | boolean | null | undefined): string => {
    if (val === null || val === undefined) return "";
    const str = String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = headers.map((h) => escapeCell(h.label)).join(",");
  const dataLines = rows.map((row) =>
    headers.map((h) => escapeCell(row[h.key])).join(",")
  );
  return [headerLine, ...dataLines].join("\n");
}
