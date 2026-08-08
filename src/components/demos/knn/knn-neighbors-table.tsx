"use client";

import { formatNumber } from "@/lib/ml/format";
import { getClassStyle } from "@/lib/ml/palette";
import type { Neighbor } from "@/lib/ml/knn";
import type { Locale } from "@/i18n/config";
import { getKnnContent } from "./content";

interface KnnNeighborsTableProps {
  neighbors: Neighbor[];
  predictedLabel: number;
  lang: Locale;
}

/**
 * Compact, keyboard-reachable ranking of the k neighbors used for the
 * prediction — the exact distances the chart's connecting lines only imply
 * visually. Rows are already sorted by ascending distance (that's the
 * contract `classify` guarantees), so this table renders that order as-is
 * rather than re-sorting.
 */
export function KnnNeighborsTable({ neighbors, predictedLabel, lang }: KnnNeighborsTableProps) {
  const content = getKnnContent(lang);
  return (
    <div className="max-h-64 overflow-y-auto border border-border">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{content.neighborsTableCaption}</caption>
        <thead className="sticky top-0 bg-surface-raised">
          <tr>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.columnHeaders.rank}
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.columnHeaders.x}
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.columnHeaders.y}
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.columnHeaders.class}
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              {content.columnHeaders.distance}
            </th>
          </tr>
        </thead>
        <tbody>
          {neighbors.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-3 py-3 text-center text-xs text-muted-foreground">
                {content.noNeighborsMessage}
              </td>
            </tr>
          ) : (
            neighbors.map((neighbor, index) => {
              const style = getClassStyle(neighbor.point.label);
              const matchesPrediction = neighbor.point.label === predictedLabel;
              return (
                <tr
                  key={index}
                  className={`border-t border-border ${matchesPrediction ? "bg-accent/5" : ""}`}
                >
                  <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{index + 1}</td>
                  <td className="px-3 py-1.5 font-mono text-xs">{formatNumber(neighbor.point.x, 2)}</td>
                  <td className="px-3 py-1.5 font-mono text-xs">{formatNumber(neighbor.point.y, 2)}</td>
                  <td className="px-3 py-1.5 text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: style.color }}
                      />
                      {content.classLabel(neighbor.point.label)}
                    </span>
                  </td>
                  <td className="px-3 py-1.5 font-mono text-xs">{formatNumber(neighbor.distance, 3)}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
