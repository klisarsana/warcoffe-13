// ============================================================================
// WARCOFFE 13 — AI MONTHLY HISTORY (12 BULAN)
// ============================================================================

import { calculateMonthlySummary } from "@/lib/calculations";
import type { ExpenseRecord, SalesTransaction } from "@/types/warcoffe";

const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX_HISTORY_MONTHS = 12;

export interface AIMonthlyHistoryItem {
  month: string; // YYYY-MM
  monthly_revenue: number;
  monthly_expenses: number;
  net_difference: number;
  transaction_count: number;
  top_selling_items: Array<{ name: string; qty: number; revenue: number }>;
}

function isValidMonthKey(value: string): boolean {
  return MONTH_KEY_PATTERN.test(value) && Number(value.slice(0, 4)) > 0;
}

function shiftMonth(monthKey: string, delta: number): string {
  const year = Number(monthKey.slice(0, 4));
  const month = Number(monthKey.slice(5, 7));
  const totalMonths = year * 12 + (month - 1) + delta;
  const shiftedYear = Math.floor(totalMonths / 12);
  const shiftedMonth = (totalMonths % 12) + 1;
  return `${String(shiftedYear).padStart(4, "0")}-${String(
    shiftedMonth
  ).padStart(2, "0")}`;
}

function monthKeyOf(dateValue: string): string {
  return dateValue.slice(0, 7);
}

/**
 * Bangun riwayat bulanan untuk konteks AI.
 *
 * Angka setiap bulan berasal dari calculateMonthlySummary agar identik dengan
 * Laporan Bulanan. Hanya bulan <= endMonth yang dipakai; bulan kosong di dalam
 * rentang tetap disertakan dengan nilai 0.
 */
export function buildMonthlyHistory(params: {
  transactions: SalesTransaction[];
  expenses: ExpenseRecord[];
  endMonth: string; // YYYY-MM
  maxMonths?: number;
}): AIMonthlyHistoryItem[] {
  const { transactions, expenses, endMonth } = params;
  if (!isValidMonthKey(endMonth)) return [];

  const requestedMax = params.maxMonths ?? MAX_HISTORY_MONTHS;
  const requestedMonths = Number.isFinite(requestedMax)
    ? Math.floor(requestedMax)
    : MAX_HISTORY_MONTHS;
  const monthLimit = Math.min(
    Math.max(requestedMonths, 1),
    MAX_HISTORY_MONTHS
  );

  const observedMonths = [
    ...transactions.map((transaction) => monthKeyOf(transaction.transaction_date)),
    ...expenses.map((expense) => monthKeyOf(expense.expense_date)),
  ].filter(
    (month) => isValidMonthKey(month) && month <= endMonth
  );

  if (observedMonths.length === 0) return [];

  const earliestMonth = observedMonths.reduce((earliest, month) =>
    month < earliest ? month : earliest
  );
  const windowStart = shiftMonth(endMonth, -(monthLimit - 1));
  const startMonth = earliestMonth > windowStart ? earliestMonth : windowStart;

  const history: AIMonthlyHistoryItem[] = [];
  for (
    let month = startMonth;
    month <= endMonth;
    month = shiftMonth(month, 1)
  ) {
    const summary = calculateMonthlySummary({
      transactions,
      expenses,
      monthKey: month,
    });

    history.push({
      month,
      monthly_revenue: summary.monthly_revenue,
      monthly_expenses: summary.monthly_expenses,
      net_difference: summary.net_difference,
      transaction_count: summary.monthly_transaction_count,
      top_selling_items: summary.top_selling_menus.slice(0, 3).map((menu) => ({
        name: menu.menu_name,
        qty: menu.total_quantity_sold,
        revenue: menu.total_revenue,
      })),
    });
  }

  return history;
}
