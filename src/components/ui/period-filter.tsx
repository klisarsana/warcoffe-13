"use client";

import React from "react";
import {
  formatPeriodID,
  getLocalDateKey,
  getPeriodRange,
  PeriodFilterValue,
  PeriodMode,
} from "@/lib/format";

type PeriodFilterProps = {
  value: PeriodFilterValue;
  onChange: (next: PeriodFilterValue) => void;
  className?: string;
};

const MODES: Array<{ mode: PeriodMode; label: string }> = [
  { mode: "month", label: "Bulan" },
  { mode: "week", label: "Minggu" },
  { mode: "day", label: "Hari" },
  { mode: "range", label: "Rentang" },
];

const INPUT_CLASS =
  "min-w-0 text-xs font-semibold text-espresso-900 bg-transparent focus:outline-none";

function getAnchorDate(value: PeriodFilterValue): string {
  if (value.mode === "range") return getPeriodRange(value).start;
  if (value.mode !== "month") return value.dayKey;
  // Pakai hari ini bila berada di bulan terpilih, selain itu tanggal 1 bulan tersebut.
  const today = getLocalDateKey();
  return today.slice(0, 7) === value.monthKey ? today : `${value.monthKey}-01`;
}

export function PeriodFilter({ value, onChange, className = "" }: PeriodFilterProps) {
  const switchMode = (mode: PeriodMode) => {
    if (mode === value.mode) return;
    if (mode === "range") {
      // Rentang dimulai dari periode yang sedang dilihat.
      const { start, end } = getPeriodRange(value);
      onChange({ ...value, mode, rangeStart: start, rangeEnd: end });
      return;
    }
    const anchor = getAnchorDate(value);
    onChange({ ...value, mode, dayKey: anchor, monthKey: anchor.slice(0, 7) });
  };

  const setDay = (next: string) => {
    if (next) onChange({ ...value, dayKey: next, monthKey: next.slice(0, 7) });
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 max-w-full bg-white border border-espresso-200 rounded-xl px-1.5 py-1 ${className}`}
    >
      <div
        role="group"
        aria-label="Jenis periode"
        className="flex shrink-0 rounded-lg bg-cream-100 p-0.5"
      >
        {MODES.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            aria-pressed={value.mode === mode}
            onClick={() => switchMode(mode)}
            className={`px-2 py-1 rounded-md text-[11px] font-bold transition ${
              value.mode === mode
                ? "bg-espresso-900 text-cream-50"
                : "text-espresso-700 hover:bg-espresso-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {value.mode === "month" && (
        <input
          type="month"
          value={value.monthKey}
          onChange={(e) => {
            if (e.target.value) onChange({ ...value, monthKey: e.target.value });
          }}
          aria-label="Pilih bulan"
          className={INPUT_CLASS}
        />
      )}

      {value.mode === "day" && (
        <input
          type="date"
          value={value.dayKey}
          onChange={(e) => setDay(e.target.value)}
          aria-label="Pilih tanggal"
          className={INPUT_CLASS}
        />
      )}

      {value.mode === "week" && (
        <>
          <input
            type="date"
            value={value.dayKey}
            onChange={(e) => setDay(e.target.value)}
            aria-label="Pilih tanggal dalam minggu"
            className={INPUT_CLASS}
          />
          <span className="text-[11px] font-medium text-espresso-600 whitespace-nowrap pr-1">
            {formatPeriodID(value)}
          </span>
        </>
      )}

      {value.mode === "range" && (
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            type="date"
            value={value.rangeStart}
            onChange={(e) => {
              if (e.target.value) onChange({ ...value, rangeStart: e.target.value });
            }}
            aria-label="Tanggal mulai"
            className={INPUT_CLASS}
          />
          <span className="text-[11px] font-medium text-espresso-600">s/d</span>
          <input
            type="date"
            value={value.rangeEnd}
            onChange={(e) => {
              if (e.target.value) onChange({ ...value, rangeEnd: e.target.value });
            }}
            aria-label="Tanggal akhir"
            className={INPUT_CLASS}
          />
        </div>
      )}
    </div>
  );
}
