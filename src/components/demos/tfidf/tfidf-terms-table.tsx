"use client";

import { useState } from "react";
import { formatNumber } from "@/lib/ml/format";
import type { TermWeight } from "@/lib/ml/tfidf";
import type { Locale } from "@/i18n/config";
import { getTfidfContent } from "./content";

const DEFAULT_VISIBLE_ROWS = 8;

interface TfidfTermsTableProps {
  caption: string;
  rows: TermWeight[];
  emptyMessage: string;
  lang: Locale;
}

/**
 * Compact per-text breakdown (count, TF, IDF, TF-IDF weight) for a document
 * or a query, already sorted by descending weight. Collapsed to the
 * `DEFAULT_VISIBLE_ROWS` heaviest terms by default and expandable — a
 * vocabulary can grow past what's useful to show at once, but the ranking
 * only ever depends on a handful of high-weight terms per text.
 */
export function TfidfTermsTable({ caption, rows, emptyMessage, lang }: TfidfTermsTableProps) {
  const content = getTfidfContent(lang);
  const [expanded, setExpanded] = useState(false);

  if (rows.length === 0) {
    return <p className="text-xs text-muted-foreground">{emptyMessage}</p>;
  }

  const visibleRows = expanded ? rows : rows.slice(0, DEFAULT_VISIBLE_ROWS);
  const hiddenCount = rows.length - visibleRows.length;

  return (
    <div className="flex flex-col gap-2">
      <div className="max-h-64 overflow-y-auto border border-border">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-surface-raised">
            <tr>
              <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
                {content.termsColumnHeaders.term}
              </th>
              <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
                {content.termsColumnHeaders.count}
              </th>
              <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
                {content.termsColumnHeaders.tf}
              </th>
              <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
                {content.termsColumnHeaders.idf}
              </th>
              <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
                {content.termsColumnHeaders.weight}
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.term} className="border-t border-border">
                <td className="px-3 py-1.5 font-mono text-xs">{row.term}</td>
                <td className="px-3 py-1.5 font-mono text-xs">{row.count}</td>
                <td className="px-3 py-1.5 font-mono text-xs">{formatNumber(row.termFrequency, 3)}</td>
                <td className="px-3 py-1.5 font-mono text-xs">{formatNumber(row.inverseDocumentFrequency, 3)}</td>
                <td className="px-3 py-1.5 font-mono text-xs font-semibold text-foreground">
                  {formatNumber(row.weight, 3)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > DEFAULT_VISIBLE_ROWS && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="self-start border border-border-strong px-2 py-1 text-xs text-foreground hover:border-accent"
        >
          {expanded ? content.showLess : content.showMore(hiddenCount)}
        </button>
      )}
    </div>
  );
}
