"use client";

import { downloadTextFile, toCsv } from "@/lib/export/csv";

interface ExportCsvButtonProps {
  filename: string;
  headers: string[];
  rows: (string | number)[][];
  label?: string;
}

/**
 * Client-side CSV download, shared by the KNN neighbors table, the TF-IDF
 * ranking, and the fundamentals metrics panel — one implementation instead
 * of three, since all three exports are "here's the visible table, as a
 * file".
 */
export function ExportCsvButton({ filename, headers, rows, label = "Exportar CSV" }: ExportCsvButtonProps) {
  function handleExport() {
    downloadTextFile(filename, toCsv(headers, rows), "text/csv;charset=utf-8");
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={rows.length === 0}
      className="border border-border-strong px-3 py-1.5 text-xs text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
    >
      {label}
    </button>
  );
}
