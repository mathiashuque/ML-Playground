"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { formatMse } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getRegressionContent } from "./content";

export function LossChart({ lossHistory, lang }: { lossHistory: number[]; lang: Locale }) {
  const content = getRegressionContent(lang);
  const lastIteration = Math.max(0, lossHistory.length - 1);
  const domainX = {
    min: 0,
    max: Math.max(4, Math.ceil(lastIteration / 4) * 4),
  };
  const domainY = {
    ...computeDomain(lossHistory.filter(Number.isFinite), 0.15),
    min: 0,
  };
  const lastLoss = lossHistory[lossHistory.length - 1];

  const summary =
    lossHistory.length < 2
      ? content.lossChartSummaryEmpty
      : content.lossChartSummary(
          lossHistory.length - 1,
          formatMse(lastLoss),
          formatMse(lossHistory[0]),
          !Number.isFinite(lastLoss),
        );

  const points = lossHistory
    .map((loss, i) => (Number.isFinite(loss) ? `${i},${loss}` : null))
    .filter((value): value is string => value !== null);

  return (
    <ChartFrame title={content.lossChartTitle} summary={summary} domainX={domainX} domainY={domainY} xLabel={content.lossChartXLabel} yLabel={content.lossChartYLabel} xTickDecimals={0}>
      {({ x, y }) => (
        <polyline
          points={points.map((p) => {
            const [i, loss] = p.split(",").map(Number);
            return `${x(i)},${y(loss)}`;
          }).join(" ")}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
        />
      )}
    </ChartFrame>
  );
}
