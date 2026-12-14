"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from "recharts";
import { TrendBucket } from "@/lib/calculations";
import { formatCompactIDR, formatIDR } from "@/lib/format";

// Hijau = pemasukan, merah = pengeluaran; dipakai oleh semua bar chart.
export const TREND_COLORS = { revenue: "#059669", expenses: "#e11d48" };

function TrendTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const bucket = payload[0].payload as TrendBucket;
  const rows = [
    { label: "Pemasukan", value: bucket.revenue, color: TREND_COLORS.revenue },
    { label: "Pengeluaran", value: bucket.expenses, color: TREND_COLORS.expenses },
  ];
  return (
    <div className="min-w-48 rounded-xl border border-espresso-200 bg-white px-3 py-2.5 text-xs shadow-md">
      <p className="font-bold text-espresso-900">{bucket.tooltipLabel}</p>
      <div className="mt-2 space-y-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-espresso-700">
              <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: row.color }} />
              {row.label}
            </span>
            <span className="font-semibold text-espresso-900">{formatIDR(row.value)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between gap-4 border-t border-espresso-100 pt-2">
        <span className="text-espresso-700">Selisih</span>
        <span className="font-bold text-espresso-900">{formatIDR(bucket.net_difference)}</span>
      </div>
      <p className="mt-1 text-[11px] text-espresso-500">{bucket.transaction_count} transaksi penjualan</p>
    </div>
  );
}

type ReportTrendChartProps = {
  buckets: TrendBucket[];
  totalRevenue: number;
  totalExpenses: number;
};

export function ReportTrendChart({ buckets, totalRevenue, totalExpenses }: ReportTrendChartProps) {
  const legend = [
    { label: "Pemasukan", value: totalRevenue, color: TREND_COLORS.revenue },
    { label: "Pengeluaran", value: totalExpenses, color: TREND_COLORS.expenses },
  ];

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-6 gap-y-2">
        {legend.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
            <span className="text-espresso-600">{item.label}</span>
            <span className="font-bold text-espresso-900">{formatIDR(item.value)}</span>
          </div>
        ))}
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={buckets} barGap={2} barCategoryGap="24%" margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#efe6dd" />
            <XAxis
              dataKey="label"
              interval="preserveStartEnd"
              minTickGap={10}
              tickLine={false}
              axisLine={{ stroke: "#d3b59f" }}
              tick={{ fontSize: 11, fill: "#6b4a3a" }}
            />
            <YAxis
              width={74}
              tickCount={5}
              tickFormatter={(value) => formatCompactIDR(Number(value))}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#6b4a3a" }}
            />
            <Tooltip content={<TrendTooltip />} cursor={{ fill: "#f7efe7" }} />
            <Bar
              dataKey="revenue"
              name="Pemasukan"
              fill={TREND_COLORS.revenue}
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
              isAnimationActive={false}
            />
            <Bar
              dataKey="expenses"
              name="Pengeluaran"
              fill={TREND_COLORS.expenses}
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
