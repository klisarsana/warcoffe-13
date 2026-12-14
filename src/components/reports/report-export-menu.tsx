"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2, Table2 } from "lucide-react";
import type { ExportFormat } from "@/lib/report-export";

const OPTIONS: Array<{
  format: ExportFormat;
  label: string;
  hint: string;
  Icon: typeof FileText;
}> = [
  { format: "pdf", label: "PDF", hint: "Siap cetak, dengan grafik", Icon: FileText },
  { format: "xlsx", label: "Excel (.xlsx)", hint: "Ringkasan, harian, dan rincian", Icon: FileSpreadsheet },
  { format: "csv", label: "CSV", hint: "Data mentah", Icon: Table2 },
];

type ReportExportMenuProps = {
  disabled: boolean;
  onExport: (format: ExportFormat) => Promise<void>;
};

export function ReportExportMenu({ disabled, onExport }: ReportExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleSelect = async (format: ExportFormat) => {
    setOpen(false);
    setBusy(true);
    try {
      await onExport(format);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled || busy}
        aria-haspopup="menu"
        aria-expanded={open}
        title={disabled ? "Tidak ada data pada periode ini" : undefined}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-espresso-900 hover:bg-espresso-800 disabled:opacity-50 disabled:cursor-not-allowed text-cream-50 text-xs font-bold shadow-sm transition"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        {busy ? "Menyiapkan File..." : "Ekspor Laporan"}
        {!busy && <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-60 overflow-hidden rounded-xl border border-espresso-200 bg-white p-1 shadow-lg"
        >
          {OPTIONS.map(({ format, label, hint, Icon }) => (
            <button
              key={format}
              type="button"
              role="menuitem"
              onClick={() => handleSelect(format)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left hover:bg-cream-100"
            >
              <Icon className="w-4 h-4 shrink-0 text-caramel-600" />
              <span>
                <span className="block text-xs font-bold text-espresso-900">{label}</span>
                <span className="block text-[11px] text-espresso-500">{hint}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
