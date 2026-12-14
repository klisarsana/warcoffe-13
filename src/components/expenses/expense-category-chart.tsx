"use client";

import React, { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, TooltipProps } from "recharts";
import { ExpenseRecord } from "@/types/warcoffe";
import { EXPENSE_CATEGORIES } from "@/lib/menu-seed-data";
import { ExpenseCategorySummary, summarizeExpensesByCategory } from "@/lib/calculations";
import { formatIDR } from "@/lib/format";

// Warna melekat pada kategori agar tidak berubah saat filter mengurangi jumlah irisan.
const CATEGORY_COLORS: Record<string, string> = {
  "Bahan Baku & Kemasan": "#2a78d6",
  "Gas, Listrik & Air": "#eb6834",
  "Operasional Warung": "#1baf7a",
  "Perlengkapan & Peralatan": "#eda100",
  "Transportasi & Belanja": "#e87ba4",
  Lainnya: "#008300",
};

const formatPercent = (value: number) =>
  `${new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)}%`;

function CategoryTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload as ExpenseCategorySummary;
  return (
    <div className="rounded-xl border border-espresso-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-bold text-espresso-900">{row.category}</p>
      <p className="mt-0.5 text-espresso-700">
        {formatIDR(row.amount)} • {formatPercent(row.percent)}
      </p>
      <p className="text-espresso-500">{row.count} catatan</p>
    </div>
  );
}

type ExpenseCategoryChartProps = {
  expenses: ExpenseRecord[];
  periodLabel: string;
  className?: string;
};

export function ExpenseCategoryChart({
  expenses,
  periodLabel,
  className,
}: ExpenseCategoryChartProps) {
  const rows = useMemo(
    () => summarizeExpensesByCategory(expenses, EXPENSE_CATEGORIES),
    [expenses]
  );
  const recordCount = rows.reduce((sum, r) => sum + r.count, 0);

  if (rows.length === 0) return null;

  return (
    <section
      className={`bg-white rounded-2xl p-5 border border-espresso-200/80 shadow-sm flex flex-col ${className ?? ""}`}
    >
      <h2 className="text-sm font-bold text-espresso-900">Komposisi Pengeluaran per Kategori</h2>
      <p className="text-xs text-espresso-500">{periodLabel}</p>

      <div className="mt-4 flex flex-1 flex-col sm:flex-row items-center gap-6">
        <div className="relative h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={rows}
                dataKey="amount"
                nameKey="category"
                innerRadius={58}
                outerRadius={84}
                startAngle={90}
                endAngle={-270}
                stroke="#ffffff"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {rows.map((row) => (
                  <Cell key={row.category} fill={CATEGORY_COLORS[row.category]} />
                ))}
              </Pie>
              <Tooltip content={<CategoryTooltip />} wrapperStyle={{ zIndex: 10 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold leading-none text-espresso-900">{recordCount}</span>
            <span className="mt-1 text-[11px] font-medium text-espresso-600">catatan</span>
          </div>
        </div>

        <ul className="w-full min-w-0 flex-1 divide-y divide-espresso-100">
          {rows.map((row) => (
            <li key={row.category} className="flex items-center gap-2.5 py-2 text-xs">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[row.category] }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-espresso-900">{row.category}</span>
                <span className="text-[11px] text-espresso-500">{row.count} catatan</span>
              </span>
              <span className="text-right">
                <span className="block font-bold text-espresso-900">{formatIDR(row.amount)}</span>
                <span className="text-[11px] text-espresso-600">{formatPercent(row.percent)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
