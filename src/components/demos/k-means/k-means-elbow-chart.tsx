"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { formatNumber } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";
import type { ElbowPoint } from "@/lib/ml/k-means";
import type { Locale } from "@/i18n/config";
import { getKMeansContent } from "./content";

interface KMeansElbowChartProps {
  curve: ElbowPoint[];
  currentK: number;
  lang: Locale;
}

/**
 * Finds the `k` right after the single largest drop in final inertia
 * between consecutive `k` values — a simple, deterministic stand-in for
 * "eyeballing the elbow": the point where adding one more cluster stops
 * buying much of a compactness improvement. Ties break toward the smaller
 * `k` (first found), matching the rest of this demo's deterministic
 * tie-break convention.
 */
function steepestDropK(curve: readonly ElbowPoint[]): number | null {
  if (curve.length < 2) return null;
  let bestDrop = -Infinity;
  let bestK = curve[1].k;
  for (let i = 1; i < curve.length; i++) {
    const drop = curve[i - 1].inertia - curve[i].inertia;
    if (drop > bestDrop) {
      bestDrop = drop;
      bestK = curve[i].k;
    }
  }
  return bestK;
}

/**
 * Elbow-method plot: final (post-convergence) inertia against `k`, for a
 * fixed dataset/seed/initialization swept over several `k` values (see
 * `computeElbowCurve` in `src/lib/ml/k-means.ts`). Inertia always falls as
 * `k` grows — more clusters can only subdivide, never merge — so this curve
 * is not itself the signal; the *rate* at which it falls is: a sharp drop
 * followed by a flatter tail suggests the flattening point is a reasonable
 * `k`, which is what `steepestDropK` highlights.
 */
export function KMeansElbowChart({ curve, currentK, lang }: KMeansElbowChartProps) {
  const content = getKMeansContent(lang);
  const domainX = computeDomain(curve.map((p) => p.k), 0.15);
  const domainY = computeDomain(curve.map((p) => p.inertia), 0.15);
  const elbowK = steepestDropK(curve);

  const summary =
    curve.length === 0
      ? content.elbowChartSummaryEmpty
      : content.elbowChartSummary(
          curve.map((p) => `k=${p.k} → ${formatNumber(p.inertia, 2)}`).join(", "),
          elbowK,
        );

  return (
    <ChartFrame
      title={content.elbowChartTitle}
      summary={summary}
      domainX={domainX}
      domainY={domainY}
      xLabel={content.elbowChartXLabel}
      yLabel={content.elbowChartYLabel}
    >
      {({ x, y }) => (
        <>
          <polyline
            points={curve.map((p) => `${x(p.k)},${y(p.inertia)}`).join(" ")}
            fill="none"
            stroke="var(--muted-foreground)"
            strokeWidth={2}
          />
          {curve.map((p) => {
            const isCurrent = p.k === currentK;
            const isElbow = p.k === elbowK;
            return (
              <circle
                key={p.k}
                cx={x(p.k)}
                cy={y(p.inertia)}
                r={isCurrent ? 6 : 3.5}
                fill={isCurrent ? "var(--accent)" : isElbow ? "var(--series-2)" : "var(--muted-foreground)"}
              />
            );
          })}
        </>
      )}
    </ChartFrame>
  );
}
