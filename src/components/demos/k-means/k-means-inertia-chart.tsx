"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { formatNumber } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getKMeansContent } from "./content";

/**
 * Inertia (within-cluster sum of squares) recorded once per completed
 * assignment — the same quantity `computeInertia` returns, plotted against
 * how many assignment steps have happened. K-Means's inertia never increases
 * from one assignment to the next (each step only reassigns points to a
 * strictly nearer-or-equal centroid, then recenters), so this history is
 * monotonically non-increasing by construction — a flat tail is exactly what
 * convergence looks like here, not a coincidence.
 */
export function KMeansInertiaChart({ inertiaHistory, lang }: { inertiaHistory: number[]; lang: Locale }) {
  const content = getKMeansContent(lang);
  const domainX = computeDomain(inertiaHistory.map((_, i) => i), 0.05);
  const domainY = computeDomain(inertiaHistory, 0.15);
  const last = inertiaHistory[inertiaHistory.length - 1];

  const summary =
    inertiaHistory.length === 0
      ? content.inertiaChartSummaryEmpty
      : content.inertiaChartSummary(
          inertiaHistory.length,
          inertiaHistory.length === 1 ? content.assignmentSingular : content.assignmentPlural,
          formatNumber(last, 3),
          inertiaHistory.length > 1 ? formatNumber(inertiaHistory[0], 3) : null,
        );

  const points = inertiaHistory.map((value, i) => `${i},${value}`);

  return (
    <ChartFrame
      title={content.inertiaChartTitle}
      summary={summary}
      domainX={domainX}
      domainY={domainY}
      xLabel={content.inertiaChartXLabel}
      yLabel={content.inertiaChartYLabel}
    >
      {({ x, y }) => (
        <>
          <polyline
            points={points
              .map((p) => {
                const [i, value] = p.split(",").map(Number);
                return `${x(i)},${y(value)}`;
              })
              .join(" ")}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2}
          />
          {inertiaHistory.map((value, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(value)}
              r={3}
              fill="var(--accent)"
            />
          ))}
        </>
      )}
    </ChartFrame>
  );
}
