"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { formatNumber } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getLogisticRegressionContent } from "./content";

export function LossChart({ lossHistory, lang }: { lossHistory: number[]; lang: Locale }) {
  const content = getLogisticRegressionContent(lang);
  const domainX = computeDomain(lossHistory.map((_, i) => i), 0.05);
  const domainY = computeDomain(lossHistory.filter(Number.isFinite), 0.15);
  const lastLoss = lossHistory[lossHistory.length - 1];

  const summary =
    lossHistory.length < 2
      ? content.lossChartSummaryEmpty
      : content.lossChartSummary(
          lossHistory.length - 1,
          formatNumber(lastLoss, 4),
          formatNumber(lossHistory[0], 4),
          !Number.isFinite(lastLoss),
        );

  const points = lossHistory
    .map((loss, i) => (Number.isFinite(loss) ? `${i},${loss}` : null))
    .filter((value): value is string => value !== null);

  return (
    <ChartFrame
      title={content.lossChartTitle}
      summary={summary}
      domainX={domainX}
      domainY={domainY}
      xLabel={content.lossChartXLabel}
      yLabel={content.lossChartYLabel}
    >
      {({ x, y }) => (
        <polyline
          points={points
            .map((p) => {
              const [i, loss] = p.split(",").map(Number);
              return `${x(i)},${y(loss)}`;
            })
            .join(" ")}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
        />
      )}
    </ChartFrame>
  );
}
