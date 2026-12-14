// ============================================================================
// WARCOFFE 13 — EKSPOR LAPORAN (CSV, EXCEL, PDF)
// Library Excel & PDF dimuat saat dibutuhkan agar halaman tetap ringan.
// ============================================================================

import type { Worksheet } from "exceljs";
import type { jsPDF as JsPDFDocument } from "jspdf";
import type { TrendBucket } from "@/lib/calculations";
import type {
  ExpenseRecord,
  MonthlySummaryReport,
  SalesTransaction,
} from "@/types/warcoffe";
import {
  formatCompactIDR,
  formatDateID,
  formatIDR,
  getRecordDateKey,
  objectsToCSV,
} from "@/lib/format";

export type ExportFormat = "csv" | "xlsx" | "pdf";

export type ReportExportData = {
  periodLabel: string;
  periodNoun: string;
  periodKey: string;
  generatedAt: Date;
  summary: MonthlySummaryReport;
  transactions: SalesTransaction[];
  expenses: ExpenseRecord[];
  trend: TrendBucket[];
};

type LedgerRow = {
  date: string;
  sortKey: string;
  type: "Pemasukan" | "Pengeluaran";
  reference: string;
  category: string;
  description: string;
  payment: string;
  income: number;
  expense: number;
  isDemo: boolean;
};

const BRAND = {
  espresso: "2B1810",
  cream: "F7EFE7",
  line: "E5D3C5",
  muted: "6B4A3A",
  revenue: "2A78D6",
  expenses: "EB6834",
};
const IDR_FORMAT = '"Rp"#,##0;[Red]-"Rp"#,##0';
const DISCLAIMER = "Selisih bersih adalah kas masuk dikurangi kas keluar, bukan laporan laba rugi akuntansi resmi.";

function buildLedger(data: ReportExportData): LedgerRow[] {
  const sales: LedgerRow[] = data.transactions.map((tx) => ({
    date: getRecordDateKey(tx.transaction_date),
    sortKey: tx.transaction_date,
    type: "Pemasukan",
    reference: tx.transaction_number,
    category: Array.from(new Set(tx.items.map((i) => i.category_name_snapshot))).join(", "),
    description: tx.items
      .map((i) => `${i.quantity}x ${i.menu_name_snapshot} (${i.variant_label})`)
      .join("; "),
    payment: tx.payment_method,
    income: tx.total_amount,
    expense: 0,
    isDemo: tx.is_demo,
  }));
  const expenses: LedgerRow[] = data.expenses.map((exp) => ({
    date: exp.expense_date.slice(0, 10),
    sortKey: `${exp.expense_date.slice(0, 10)}T12:00:00.000Z`,
    type: "Pengeluaran",
    reference: exp.id,
    category: exp.category,
    description: exp.description,
    payment: "-",
    income: 0,
    expense: exp.amount,
    isDemo: exp.is_demo,
  }));
  return [...sales, ...expenses].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
}

function formatGeneratedAt(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getDataStatus(data: ReportExportData): string {
  return data.summary.has_demo_data ? "Mengandung data demo / uji" : "Seluruh data tercatat aktual";
}

// ---------------------------------------------------------------------------
// CSV
// ---------------------------------------------------------------------------

export function buildReportCsv(data: ReportExportData): string {
  const rows: Array<Record<string, string | number>> = buildLedger(data).map((row) => ({
    tanggal: row.date,
    jenis: row.type === "Pemasukan" ? "PEMASUKAN_PENJUALAN" : "PENGELUARAN_OPERASIONAL",
    nomor_referensi: row.reference,
    kategori: row.category,
    deskripsi: row.description,
    metode_pembayaran: row.payment,
    nominal_masuk_idr: row.income,
    nominal_keluar_idr: row.expense,
    status_data: row.isDemo ? "DEMO_UJI" : "DATA_ASLI_TERCATAT",
  }));

  const { summary } = data;
  rows.push({
    tanggal: data.periodKey,
    jenis: `REKAP_TOTAL_${data.periodNoun.toUpperCase()}`,
    nomor_referensi: "SUMMARY",
    kategori: "Selisih Bersih (Pemasukan - Pengeluaran)",
    deskripsi: `Total Pemasukan: ${summary.monthly_revenue} | Total Pengeluaran: ${summary.monthly_expenses} | Selisih Bersih: ${summary.net_difference}`,
    metode_pembayaran: "-",
    nominal_masuk_idr: summary.monthly_revenue,
    nominal_keluar_idr: summary.monthly_expenses,
    status_data: summary.has_demo_data ? "TERMASUK_DEMO" : "DATA_ASLI_TERCATAT",
  });

  return objectsToCSV(
    [
      { key: "tanggal", label: "Tanggal" },
      { key: "jenis", label: "Jenis Transaksi" },
      { key: "nomor_referensi", label: "No. Referensi" },
      { key: "kategori", label: "Kategori" },
      { key: "deskripsi", label: "Rincian / Deskripsi" },
      { key: "metode_pembayaran", label: "Metode Pembayaran" },
      { key: "nominal_masuk_idr", label: "Nominal Pemasukan (IDR)" },
      { key: "nominal_keluar_idr", label: "Nominal Pengeluaran (IDR)" },
      { key: "status_data", label: "Status Data" },
    ],
    rows
  );
}

// ---------------------------------------------------------------------------
// EXCEL
// ---------------------------------------------------------------------------

function toExcelDate(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function styleTableSheet(sheet: Worksheet, lastRow: number, columnCount: number) {
  const header = sheet.getRow(1);
  header.height = 22;
  header.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${BRAND.espresso}` } };
    cell.alignment = { vertical: "middle" };
  });
  const total = sheet.getRow(lastRow);
  for (let col = 1; col <= columnCount; col += 1) {
    const cell = total.getCell(col);
    cell.font = { bold: true };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${BRAND.cream}` } };
    cell.border = { top: { style: "thin", color: { argb: `FF${BRAND.muted}` } } };
  }
  sheet.views = [{ state: "frozen", ySplit: 1 }];
}

export async function buildReportWorkbook(data: ReportExportData): Promise<ArrayBuffer> {
  const excelModule = await import("exceljs");
  const ExcelJS = excelModule.default ?? excelModule;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Warcoffe 13";
  workbook.created = data.generatedAt;

  const { summary } = data;

  // Sheet 1: Ringkasan
  const overview = workbook.addWorksheet("Ringkasan", {
    pageSetup: { paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  overview.columns = [{ width: 34 }, { width: 26 }];
  overview.mergeCells("A1:B1");
  overview.getCell("A1").value = "Laporan Keuangan Warcoffe 13";
  overview.getCell("A1").font = { bold: true, size: 16, color: { argb: `FF${BRAND.espresso}` } };
  overview.getRow(1).height = 26;

  const meta: Array<[string, string]> = [
    ["Periode", data.periodLabel],
    ["Dibuat", formatGeneratedAt(data.generatedAt)],
    ["Status data", getDataStatus(data)],
  ];
  meta.forEach(([label, value], index) => {
    const row = overview.getRow(index + 2);
    row.getCell(1).value = label;
    row.getCell(1).font = { color: { argb: `FF${BRAND.muted}` } };
    row.getCell(2).value = value;
  });

  const metrics: Array<[string, number, boolean]> = [
    ["Total Pemasukan", summary.monthly_revenue, true],
    ["Total Pengeluaran", summary.monthly_expenses, true],
    ["Selisih Bersih", summary.net_difference, true],
    ["Jumlah Transaksi Penjualan", summary.monthly_transaction_count, false],
    ["Jumlah Catatan Pengeluaran", summary.monthly_expense_count, false],
  ];
  const headerRow = overview.getRow(6);
  headerRow.getCell(1).value = "Ringkasan";
  headerRow.getCell(2).value = "Nilai";
  [1, 2].forEach((col) => {
    const cell = headerRow.getCell(col);
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${BRAND.espresso}` } };
  });
  headerRow.getCell(2).alignment = { horizontal: "right" };
  metrics.forEach(([label, value, isMoney], index) => {
    const row = overview.getRow(index + 7);
    row.getCell(1).value = label;
    row.getCell(2).value = value;
    row.getCell(2).numFmt = isMoney ? IDR_FORMAT : "#,##0";
    row.getCell(2).font = { bold: true };
    [1, 2].forEach((col) => {
      row.getCell(col).border = { bottom: { style: "hair", color: { argb: `FF${BRAND.line}` } } };
    });
  });
  overview.mergeCells("A13:B13");
  overview.getCell("A13").value = DISCLAIMER;
  overview.getCell("A13").alignment = { wrapText: true, vertical: "top" };
  overview.getCell("A13").font = { italic: true, size: 9, color: { argb: `FF${BRAND.muted}` } };
  overview.getRow(13).height = 30;

  // Sheet 2: Rekap Harian
  const daily = workbook.addWorksheet("Rekap Harian");
  daily.columns = [
    { header: "Tanggal", key: "date", width: 15, style: { numFmt: "dd mmm yyyy" } },
    { header: "Jumlah Penjualan", key: "count", width: 18 },
    { header: "Pemasukan", key: "revenue", width: 17, style: { numFmt: IDR_FORMAT } },
    { header: "Pengeluaran", key: "expenses", width: 17, style: { numFmt: IDR_FORMAT } },
    { header: "Selisih", key: "net", width: 17, style: { numFmt: IDR_FORMAT } },
  ];
  summary.daily_trends.forEach((point, index) => {
    const rowNumber = index + 2;
    daily.addRow({
      date: toExcelDate(point.date),
      count: point.transaction_count,
      revenue: point.revenue,
      expenses: point.expenses,
      net: { formula: `C${rowNumber}-D${rowNumber}`, result: point.net_difference },
    });
  });
  const dailyLast = summary.daily_trends.length + 1;
  const dailyTotal = daily.addRow({
    date: "TOTAL",
    count: { formula: `SUM(B2:B${dailyLast})`, result: summary.monthly_transaction_count },
    revenue: { formula: `SUM(C2:C${dailyLast})`, result: summary.monthly_revenue },
    expenses: { formula: `SUM(D2:D${dailyLast})`, result: summary.monthly_expenses },
    net: { formula: `SUM(E2:E${dailyLast})`, result: summary.net_difference },
  });
  styleTableSheet(daily, dailyTotal.number, 5);

  // Sheet 3: Rincian Transaksi
  const ledger = buildLedger(data);
  const detail = workbook.addWorksheet("Rincian Transaksi");
  detail.columns = [
    { header: "Tanggal", key: "date", width: 14, style: { numFmt: "dd mmm yyyy" } },
    { header: "Jenis", key: "type", width: 13 },
    { header: "No. Referensi", key: "reference", width: 24 },
    { header: "Kategori", key: "category", width: 28 },
    { header: "Rincian", key: "description", width: 48 },
    { header: "Pembayaran", key: "payment", width: 13 },
    { header: "Pemasukan", key: "income", width: 15, style: { numFmt: IDR_FORMAT } },
    { header: "Pengeluaran", key: "expense", width: 15, style: { numFmt: IDR_FORMAT } },
    { header: "Status", key: "status", width: 11 },
  ];
  ledger.forEach((row) => {
    detail.addRow({
      ...row,
      date: toExcelDate(row.date),
      status: row.isDemo ? "Demo/Uji" : "Aktual",
    });
  });
  const detailLast = ledger.length + 1;
  detail.autoFilter = { from: { row: 1, column: 1 }, to: { row: detailLast, column: 9 } };
  const detailTotal = detail.addRow({
    date: "TOTAL",
    income: { formula: `SUM(G2:G${detailLast})`, result: summary.monthly_revenue },
    expense: { formula: `SUM(H2:H${detailLast})`, result: summary.monthly_expenses },
  });
  styleTableSheet(detail, detailTotal.number, 9);

  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

// ---------------------------------------------------------------------------
// PDF
// ---------------------------------------------------------------------------

// Font bawaan PDF hanya mendukung Latin; karakter lain diganti agar tidak rusak.
function pdfText(value: string): string {
  return value
    .replace(/[–—]/g, "-")
    .replace(/•/g, "-")
    .replace(/[^\x20-\x7E -ÿ]/g, "?");
}

function niceAxisMax(value: number): number {
  if (value <= 0) return 1000;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  // Kelipatan yang habis dibagi 4 agar seluruh label sumbu berupa angka bulat.
  const step = [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].find((m) => m * magnitude >= value) ?? 10;
  return step * magnitude;
}

function drawPdfChart(doc: JsPDFDocument, data: ReportExportData, x: number, y: number, width: number) {
  const plotLeft = x + 17;
  const plotTop = y + 9;
  const plotWidth = width - 17;
  const plotHeight = 46;
  const plotBottom = plotTop + plotHeight;

  doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(`#${BRAND.espresso}`);
  doc.text("Pemasukan vs Pengeluaran", x, y + 3);

  // Legenda
  doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(`#${BRAND.muted}`);
  const legendX = x + width - 50;
  doc.setFillColor(`#${BRAND.revenue}`).rect(legendX, y + 0.7, 2.4, 2.4, "F");
  doc.text("Pemasukan", legendX + 3.5, y + 3);
  doc.setFillColor(`#${BRAND.expenses}`).rect(legendX + 25, y + 0.7, 2.4, 2.4, "F");
  doc.text("Pengeluaran", legendX + 28.5, y + 3);

  const peak = Math.max(...data.trend.flatMap((b) => [b.revenue, b.expenses]), 0);
  const axisMax = niceAxisMax(peak);

  doc.setLineWidth(0.15);
  for (let i = 0; i <= 4; i += 1) {
    const value = (axisMax / 4) * i;
    const lineY = plotBottom - (plotHeight * i) / 4;
    doc.setDrawColor(i === 0 ? "#B99C88" : "#EFE6DD").line(plotLeft, lineY, plotLeft + plotWidth, lineY);
    doc.setFontSize(6.5).setTextColor(`#${BRAND.muted}`);
    doc.text(pdfText(formatCompactIDR(value)), plotLeft - 1.5, lineY + 0.9, { align: "right" });
  }

  const count = data.trend.length;
  const slot = plotWidth / Math.max(count, 1);
  const barWidth = Math.min(slot * 0.36, 5);
  const labelEvery = Math.max(1, Math.ceil(count / 16));

  data.trend.forEach((bucket, index) => {
    const center = plotLeft + slot * (index + 0.5);
    const bars: Array<[number, string, number]> = [
      [bucket.revenue, BRAND.revenue, center - barWidth - 0.1],
      [bucket.expenses, BRAND.expenses, center + 0.1],
    ];
    bars.forEach(([value, color, barX]) => {
      if (value <= 0) return;
      const barHeight = Math.max((value / axisMax) * plotHeight, 0.4);
      doc.setFillColor(`#${color}`).rect(barX, plotBottom - barHeight, barWidth, barHeight, "F");
    });
    if (index % labelEvery === 0 || index === count - 1) {
      const isCrowdedLast = index === count - 1 && index % labelEvery !== 0 && labelEvery > 1;
      if (!isCrowdedLast) {
        doc.setFontSize(6.5).setTextColor(`#${BRAND.muted}`);
        doc.text(pdfText(bucket.label), center, plotBottom + 3.6, { align: "center" });
      }
    }
  });

  return plotBottom + 10;
}

export async function buildReportPdf(data: ReportExportData): Promise<ArrayBuffer> {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const autoTable = autoTableModule.default;

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setProperties({
    title: `Laporan Keuangan Warcoffe 13 - ${pdfText(data.periodLabel)}`,
    creator: "Warcoffe 13",
  });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const { summary } = data;

  // Kepala laporan
  doc.setFillColor(`#${BRAND.espresso}`).rect(0, 0, pageWidth, 28, "F");
  doc.setFont("helvetica", "bold").setFontSize(16).setTextColor("#FFFFFF");
  doc.text("Laporan Keuangan Warcoffe 13", margin, 13);
  doc.setFont("helvetica", "normal").setFontSize(9.5);
  doc.text(`Periode: ${pdfText(data.periodLabel)}`, margin, 20);
  doc.setFontSize(8);
  doc.text(`Dibuat: ${pdfText(formatGeneratedAt(data.generatedAt))}`, pageWidth - margin, 20, {
    align: "right",
  });

  let y = 34;
  if (summary.has_demo_data) {
    doc.setFillColor("#FEF3C7").setDrawColor("#FCD34D").roundedRect(margin, y, contentWidth, 7.5, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "bold").setFontSize(8).setTextColor("#78350F");
    doc.text("Perhatian: laporan ini mengandung data DEMO / UJI.", margin + 3, y + 4.8);
    y += 11;
  }

  // Kartu ringkasan
  const gap = 3;
  const cardWidth = (contentWidth - gap * 3) / 4;
  const cards: Array<[string, string, string]> = [
    ["Total Pemasukan", formatIDR(summary.monthly_revenue), `${summary.monthly_transaction_count} penjualan`],
    ["Total Pengeluaran", formatIDR(summary.monthly_expenses), `${summary.monthly_expense_count} catatan`],
    ["Selisih Bersih", formatIDR(summary.net_difference), "Pemasukan - pengeluaran"],
    [
      "Total Aktivitas",
      `${summary.monthly_transaction_count + summary.monthly_expense_count} Catatan`,
      "Penjualan + pengeluaran",
    ],
  ];
  cards.forEach(([label, value, note], index) => {
    const cardX = margin + (cardWidth + gap) * index;
    doc.setFillColor(`#${BRAND.cream}`).setDrawColor(`#${BRAND.line}`);
    doc.roundedRect(cardX, y, cardWidth, 21, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(`#${BRAND.muted}`);
    doc.text(label, cardX + 3, y + 5.5);
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(`#${BRAND.espresso}`);
    doc.text(value, cardX + 3, y + 12.5);
    doc.setFont("helvetica", "normal").setFontSize(6.8).setTextColor(`#${BRAND.muted}`);
    doc.text(note, cardX + 3, y + 17.5);
  });
  y += 27;

  y = drawPdfChart(doc, data, margin, y, contentWidth);

  const tableBase = {
    margin: { left: margin, right: margin, bottom: 16 },
    styles: { fontSize: 7.8, cellPadding: 1.8, lineColor: [229, 211, 197] as [number, number, number], lineWidth: 0.1, textColor: [43, 24, 16] as [number, number, number] },
    headStyles: { fillColor: [43, 24, 16] as [number, number, number], textColor: 255, fontStyle: "bold" as const },
    footStyles: { fillColor: [247, 239, 231] as [number, number, number], textColor: [43, 24, 16] as [number, number, number], fontStyle: "bold" as const },
    alternateRowStyles: { fillColor: [253, 251, 247] as [number, number, number] },
    showFoot: "lastPage" as const,
    rowPageBreak: "avoid" as const,
  };

  const heading = (text: string, atY: number) => {
    doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(`#${BRAND.espresso}`);
    doc.text(text, margin, atY);
  };

  heading("Rekap Harian", y + 2);
  autoTable(doc, {
    ...tableBase,
    startY: y + 4.5,
    head: [["Tanggal", "Penjualan", "Pemasukan", "Pengeluaran", "Selisih"]],
    body: summary.daily_trends.map((d) => [
      formatDateID(d.date),
      `${d.transaction_count}`,
      formatIDR(d.revenue),
      formatIDR(d.expenses),
      formatIDR(d.net_difference),
    ]),
    foot: [[
      "TOTAL",
      `${summary.monthly_transaction_count}`,
      formatIDR(summary.monthly_revenue),
      formatIDR(summary.monthly_expenses),
      formatIDR(summary.net_difference),
    ]],
    columnStyles: {
      1: { halign: "center" },
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right" },
    },
    didParseCell: (hook) => {
      if (hook.section !== "body" && hook.column.index > 0) {
        hook.cell.styles.halign = hook.column.index === 1 ? "center" : "right";
      }
    },
  });

  let tableEnd = (doc as JsPDFDocument & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  if (tableEnd > pageHeight - 45) {
    doc.addPage();
    tableEnd = 8;
  }
  heading("Rincian Transaksi", tableEnd + 8);

  const ledger = buildLedger(data);
  autoTable(doc, {
    ...tableBase,
    startY: tableEnd + 10.5,
    head: [["Tanggal", "Jenis", "Rincian", "Kategori", "Pemasukan", "Pengeluaran"]],
    body: ledger.map((row) => [
      formatDateID(row.date),
      row.isDemo ? `${row.type} (Demo)` : row.type,
      pdfText(row.type === "Pemasukan" ? `${row.reference} - ${row.description}` : row.description),
      pdfText(row.category),
      row.income ? formatIDR(row.income) : "-",
      row.expense ? formatIDR(row.expense) : "-",
    ]),
    foot: [["TOTAL", "", "", "", formatIDR(summary.monthly_revenue), formatIDR(summary.monthly_expenses)]],
    columnStyles: {
      0: { cellWidth: 21 },
      1: { cellWidth: 23 },
      2: { cellWidth: 66 },
      3: { cellWidth: 28 },
      4: { cellWidth: 22, halign: "right" },
      5: { cellWidth: 22, halign: "right" },
    },
    didParseCell: (hook) => {
      if (hook.section !== "body" && hook.column.index >= 4) hook.cell.styles.halign = "right";
    },
  });

  // Kaki halaman
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(`#${BRAND.line}`).setLineWidth(0.15).line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);
    doc.setFont("helvetica", "normal").setFontSize(6.8).setTextColor(`#${BRAND.muted}`);
    doc.text(DISCLAIMER, margin, pageHeight - 7);
    doc.text(`Halaman ${page} dari ${pageCount}`, pageWidth - margin, pageHeight - 7, { align: "right" });
  }

  return doc.output("arraybuffer");
}

// ---------------------------------------------------------------------------
// UNDUH
// ---------------------------------------------------------------------------

const MIME_TYPES: Record<ExportFormat, string> = {
  csv: "text/csv;charset=utf-8;",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pdf: "application/pdf",
};

export async function exportReport(format: ExportFormat, data: ReportExportData): Promise<void> {
  const content =
    format === "csv"
      ? buildReportCsv(data)
      : format === "xlsx"
        ? await buildReportWorkbook(data)
        : await buildReportPdf(data);

  const blob = new Blob([content], { type: MIME_TYPES[format] });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Rekap-${data.periodNoun}-Warcoffe13-${data.periodKey}.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
