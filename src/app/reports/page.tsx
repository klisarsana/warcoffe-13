"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Wallet,
  ReceiptText,
  Info,
  BarChart3,
  X,
} from "lucide-react";
import { useWarcoffe } from "@/context/warcoffe-context";
import { buildTrendBuckets, calculateMonthlySummary } from "@/lib/calculations";
import { exportReport, ExportFormat } from "@/lib/report-export";
import { ReportExportMenu } from "@/components/reports/report-export-menu";
import { ReportTrendChart } from "@/components/reports/report-trend-chart";
import {
  createDefaultPeriod,
  formatDateID,
  formatIDR,
  formatPeriodID,
  getPeriodKey,
  getPeriodNoun,
  getPeriodRange,
  getRecordDateKey,
  isDateInPeriod,
  PeriodFilterValue,
} from "@/lib/format";
import { PeriodFilter } from "@/components/ui/period-filter";

export default function ReportsPage() {
  const { transactions, expenses } = useWarcoffe();
  const [period, setPeriod] = useState<PeriodFilterValue>(() => createDefaultPeriod());
  const [excludeDemoData, setExcludeDemoData] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const periodNoun = getPeriodNoun(period);
  const periodKey = getPeriodKey(period);

  const activeTransactions = useMemo(
    () =>
      excludeDemoData
        ? transactions.filter((t) => !t.is_demo)
        : transactions,
    [transactions, excludeDemoData]
  );

  const activeExpenses = useMemo(
    () =>
      excludeDemoData ? expenses.filter((e) => !e.is_demo) : expenses,
    [expenses, excludeDemoData]
  );

  const summary = useMemo(
    () =>
      calculateMonthlySummary({
        transactions: activeTransactions,
        expenses: activeExpenses,
        monthKey: period.monthKey,
        dateRange: getPeriodRange(period),
      }),
    [activeTransactions, activeExpenses, period]
  );

  const monthTransactions = useMemo(
    () =>
      activeTransactions.filter((t) =>
        isDateInPeriod(getRecordDateKey(t.transaction_date), period)
      ),
    [activeTransactions, period]
  );

  const monthExpenses = useMemo(
    () =>
      activeExpenses.filter((e) =>
        isDateInPeriod(e.expense_date.slice(0, 10), period)
      ),
    [activeExpenses, period]
  );

  const trendBuckets = useMemo(
    () => buildTrendBuckets(summary.daily_trends, getPeriodRange(period)),
    [summary.daily_trends, period]
  );

  const handleExport = async (format: ExportFormat) => {
    setExportError(null);
    try {
      await exportReport(format, {
        periodLabel: formatPeriodID(period),
        periodNoun,
        periodKey,
        generatedAt: new Date(),
        summary,
        transactions: monthTransactions,
        expenses: monthExpenses,
        trend: trendBuckets,
      });
    } catch (error) {
      console.error("Gagal mengekspor laporan:", error);
      setExportError(`Gagal membuat file ${format.toUpperCase()}. Silakan coba lagi.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-espresso-900">
            Laporan & Rekapitulasi Keuangan Bulanan
          </h1>
          <p className="text-sm text-espresso-600">
            Rekap otomatis total pemasukan, total pengeluaran, dan selisih bersih Warcoffe 13 beserta ekspor PDF, Excel, dan CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PeriodFilter value={period} onChange={setPeriod} className="shadow-sm" />

          <ReportExportMenu
            disabled={monthTransactions.length === 0 && monthExpenses.length === 0}
            onExport={handleExport}
          />
        </div>
      </div>

      {exportError && (
        <div className="p-3.5 rounded-xl border bg-rose-50 border-rose-300 text-rose-900 text-xs font-medium flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            {exportError}
          </span>
          <button type="button" aria-label="Tutup" onClick={() => setExportError(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Distinction Banner: Recorded vs Empty vs Demo Data */}
      <div className="bg-white rounded-2xl p-4 border border-espresso-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <Info className="w-4 h-4 text-caramel-600 shrink-0" />
          {summary.monthly_transaction_count === 0 &&
          summary.monthly_expense_count === 0 ? (
            <span className="text-espresso-700">
              <strong>Status Data ({formatPeriodID(period)}):</strong>{" "}
              <span className="px-2 py-0.5 rounded bg-espresso-100 text-espresso-800 font-bold">
                DATA KOSONG (0 Transaksi Tercatat)
              </span>{" "}
              — Sistem tidak menampilkan angka simulasi palsu.
            </span>
          ) : summary.has_demo_data ? (
            <span className="text-amber-900">
              <strong>Status Data ({formatPeriodID(period)}):</strong>{" "}
              <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-950 font-bold">
                MENGANDUNG DATA DEMO / UJI
              </span>
            </span>
          ) : (
            <span className="text-emerald-900">
              <strong>Status Data ({formatPeriodID(period)}):</strong>{" "}
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">
                100% DATA TRANSAKSI TERCATAT AKTUAL
              </span>
            </span>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-espresso-800 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={excludeDemoData}
            onChange={(e) => setExcludeDemoData(e.target.checked)}
            className="rounded border-espresso-300 text-caramel-600"
          />
          <span>Sembunyikan transaksi berlabel DEMO dari rekap</span>
        </label>
      </div>

      {/* 4 Monthly Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-espresso-200/80 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-espresso-600">
            <span>Total Pemasukan {periodNoun}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-2">
            {formatIDR(summary.monthly_revenue)}
          </p>
          <p className="text-xs text-espresso-500 mt-1">
            Dari {summary.monthly_transaction_count} transaksi penjualan
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-espresso-200/80 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-espresso-600">
            <span>Total Pengeluaran {periodNoun}</span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-rose-700 mt-2">
            {formatIDR(summary.monthly_expenses)}
          </p>
          <p className="text-xs text-espresso-500 mt-1">
            Dari {summary.monthly_expense_count} catatan pengeluaran
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-espresso-200/80 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-espresso-600">
            <span>Selisih Bersih (Pemasukan - Pengeluaran)</span>
            <Wallet className="w-4 h-4 text-caramel-600" />
          </div>
          <p
            className={`text-2xl font-bold mt-2 ${
              summary.net_difference >= 0 ? "text-espresso-900" : "text-rose-700"
            }`}
          >
            {formatIDR(summary.net_difference)}
          </p>
          <p className="text-[11px] text-espresso-500 mt-1">
            Selisih kas masuk & keluar (bukan laporan laba rugi akuntansi resmi)
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-espresso-200/80 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-espresso-600">
            <span>Total Aktivitas Tercatat</span>
            <ReceiptText className="w-4 h-4 text-espresso-700" />
          </div>
          <p className="text-2xl font-bold text-espresso-900 mt-2">
            {summary.monthly_transaction_count + summary.monthly_expense_count}{" "}
            Catatan
          </p>
          <p className="text-xs text-espresso-500 mt-1">
            {summary.monthly_transaction_count} penjualan •{" "}
            {summary.monthly_expense_count} pengeluaran
          </p>
        </div>
      </div>

      {/* Daily Trend Chart */}
      <div className="bg-white rounded-2xl p-5 border border-espresso-200/80 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-bold text-espresso-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-caramel-600" />
            Pemasukan vs Pengeluaran ({formatPeriodID(period)})
          </h2>
          <p className="text-xs text-espresso-500">
            Perbandingan per {trendBuckets[0]?.key.length === 7 ? "bulan" : "tanggal"}. Arahkan kursor ke batang untuk melihat detail.
          </p>
        </div>

        {summary.daily_trends.length === 0 ? (
          <div className="py-12 text-center bg-cream-50 rounded-xl border border-dashed border-espresso-200">
            <p className="text-sm font-semibold text-espresso-800">
              Tidak Ada Data Tren pada {formatPeriodID(period)}
            </p>
            <p className="text-xs text-espresso-600 mt-1">
              Grafik dan tabel harian akan otomatis terisi setelah ada transaksi yang disimpan pada periode ini.
            </p>
          </div>
        ) : (
          <ReportTrendChart
            buckets={trendBuckets}
            totalRevenue={summary.monthly_revenue}
            totalExpenses={summary.monthly_expenses}
          />
        )}
      </div>

      {/* Daily Breakdown Table */}
      {summary.daily_trends.length > 0 && (
        <div className="bg-white rounded-2xl border border-espresso-200/80 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-espresso-100">
            <h2 className="text-sm font-bold text-espresso-900">
              Tabel Rincian Rekap Harian ({formatPeriodID(period)})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-cream-100 border-b border-espresso-200 text-[11px] font-bold text-espresso-700 uppercase">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4 text-center">Jml Penjualan</th>
                  <th className="py-3 px-4 text-right">Total Pemasukan</th>
                  <th className="py-3 px-4 text-right">Total Pengeluaran</th>
                  <th className="py-3 px-4 text-right">Selisih Harian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso-100 text-xs">
                {summary.daily_trends.map((d) => (
                  <tr key={d.date} className="hover:bg-cream-50/70">
                    <td className="py-3 px-4 font-semibold text-espresso-900">
                      {formatDateID(d.date)}
                    </td>
                    <td className="py-3 px-4 text-center text-espresso-700">
                      {d.transaction_count} transaksi
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      {formatIDR(d.revenue)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-rose-700">
                      {formatIDR(d.expenses)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-bold ${
                        d.net_difference >= 0 ? "text-espresso-900" : "text-rose-700"
                      }`}
                    >
                      {formatIDR(d.net_difference)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-cream-100 border-t-2 border-espresso-200 text-xs font-bold">
                  <td className="py-3 px-4">TOTAL {periodNoun.toUpperCase()}</td>
                  <td className="py-3 px-4 text-center">
                    {summary.monthly_transaction_count} transaksi
                  </td>
                  <td className="py-3 px-4 text-right text-emerald-800">
                    {formatIDR(summary.monthly_revenue)}
                  </td>
                  <td className="py-3 px-4 text-right text-rose-800">
                    {formatIDR(summary.monthly_expenses)}
                  </td>
                  <td className="py-3 px-4 text-right text-espresso-950">
                    {formatIDR(summary.net_difference)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
