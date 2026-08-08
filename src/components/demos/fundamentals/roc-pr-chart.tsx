"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import type { RocPoint, PrPoint } from "@/lib/ml/classification-metrics";
import type { Locale } from "@/i18n/config";
import { getFundamentalsContent } from "./content";

interface CurveChartProps {
  title: string;
  summary: string;
  xLabel: string;
  yLabel: string;
  points: Array<{ x: number; y: number }>;
  diagonal?: boolean;
}

/**
 * Shared scaffold for both curves: fixed `[0, 1] x [0, 1]` domain (rates and
 * precision/recall are always in that range, so there is no need to derive
 * a data-dependent domain), a polyline through the swept points, and an
 * optional dashed diagonal — the "no better than random" reference line for
 * ROC only.
 */
function CurveChart({ title, summary, xLabel, yLabel, points, diagonal }: CurveChartProps) {
  const domain = { min: 0, max: 1 };

  return (
    <ChartFrame title={title} summary={summary} domainX={domain} domainY={domain} xLabel={xLabel} yLabel={yLabel}>
      {({ x, y }) => (
        <>
          {diagonal && (
            <line
              x1={x(0)}
              y1={y(0)}
              x2={x(1)}
              y2={y(1)}
              stroke="var(--muted-foreground)"
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          )}
          {points.length > 1 && (
            <polyline
              points={points.map((p) => `${x(p.x)},${y(p.y)}`).join(" ")}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={2}
            />
          )}
        </>
      )}
    </ChartFrame>
  );
}

function definedRocPoints(points: readonly RocPoint[]): Array<{ x: number; y: number }> {
  return points
    .filter((p) => p.falsePositiveRate.defined && p.truePositiveRate.defined)
    .map((p) => ({
      x: p.falsePositiveRate.defined ? p.falsePositiveRate.value : 0,
      y: p.truePositiveRate.defined ? p.truePositiveRate.value : 0,
    }))
    .sort((a, b) => a.x - b.x || a.y - b.y);
}

function definedPrPoints(points: readonly PrPoint[]): Array<{ x: number; y: number }> {
  return points
    .filter((p) => p.precision.defined && p.recall.defined)
    .map((p) => ({
      x: p.recall.defined ? p.recall.value : 0,
      y: p.precision.defined ? p.precision.value : 0,
    }))
    .sort((a, b) => a.x - b.x || a.y - b.y);
}

export function RocChart({ points, summary, lang }: { points: readonly RocPoint[]; summary: string; lang: Locale }) {
  const content = getFundamentalsContent(lang);
  return (
    <CurveChart
      title={content.rocChartTitle}
      summary={summary}
      xLabel={content.rocXLabel}
      yLabel={content.rocYLabel}
      points={definedRocPoints(points)}
      diagonal
    />
  );
}

export function PrChart({ points, summary, lang }: { points: readonly PrPoint[]; summary: string; lang: Locale }) {
  const content = getFundamentalsContent(lang);
  return (
    <CurveChart
      title={content.prChartTitle}
      summary={summary}
      xLabel={content.prXLabel}
      yLabel={content.prYLabel}
      points={definedPrPoints(points)}
    />
  );
}
