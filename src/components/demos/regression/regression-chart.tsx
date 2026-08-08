"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatBoundedNumber } from "@/lib/ml/format";
import type { LineModel } from "@/lib/ml/linear-regression";
import { predict } from "@/lib/ml/linear-regression";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getRegressionContent } from "./content";

interface RegressionChartProps {
  points: { x: number; y: number; isOutlier: boolean }[];
  gdModel: LineModel;
  olsModel: LineModel;
  olsDefined: boolean;
  lang: Locale;
}

export function RegressionChart({ points, gdModel, olsModel, olsDefined, lang }: RegressionChartProps) {
  const content = getRegressionContent(lang);
  const domainX = computeDomain(points.map((p) => p.x));
  const domainY = computeDomain(points.map((p) => p.y));
  const gdLineStart = predict(gdModel, domainX.min);
  const gdLineEnd = predict(gdModel, domainX.max);
  const olsLineStart = predict(olsModel, domainX.min);
  const olsLineEnd = predict(olsModel, domainX.max);
  const gdIsFinite =
    Number.isFinite(gdModel.slope) &&
    Number.isFinite(gdModel.intercept) &&
    Number.isFinite(gdLineStart) &&
    Number.isFinite(gdLineEnd);
  const olsIsFinite =
    olsDefined &&
    Number.isFinite(olsModel.slope) &&
    Number.isFinite(olsModel.intercept) &&
    Number.isFinite(olsLineStart) &&
    Number.isFinite(olsLineEnd);

  const summary =
    points.length === 0
      ? content.chartSummaryEmpty
      : (gdIsFinite
          ? content.chartSummaryGdFinite(
              points.length,
              formatBoundedNumber(gdModel.slope),
              formatBoundedNumber(gdModel.intercept),
            )
          : content.chartSummaryGdNotFinite(points.length)) +
        (olsIsFinite
          ? content.chartSummaryOlsFinite(
              formatBoundedNumber(olsModel.slope),
              formatBoundedNumber(olsModel.intercept),
            )
          : olsDefined
            ? content.chartSummaryOlsNotFiniteDomain
            : content.chartSummaryOlsUndefined);

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title={content.chartTitle}
        summary={summary}
        domainX={domainX}
        domainY={domainY}
        xLabel="x"
        yLabel="y"
      >
        {({ x, y, padding, innerWidth }) => (
          <>
            {olsIsFinite && (
              <line
                x1={padding.left}
                x2={padding.left + innerWidth}
                y1={y(olsLineStart)}
                y2={y(olsLineEnd)}
                stroke="var(--muted-foreground)"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
            )}
            {gdIsFinite && (
              <line
                x1={padding.left}
                x2={padding.left + innerWidth}
                y1={y(gdLineStart)}
                y2={y(gdLineEnd)}
                stroke="var(--accent)"
                strokeWidth={2}
              />
            )}
            {points.map((point, index) => (
              <Marker
                key={index}
                x={x(point.x)}
                y={y(point.y)}
                shape={point.isOutlier ? "diamond" : "circle"}
                color={point.isOutlier ? "var(--signal)" : "var(--series-1)"}
                size={point.isOutlier ? 6 : 5}
              />
            ))}
          </>
        )}
      </ChartFrame>
      <Legend
        items={[
          { color: "var(--series-1)", shape: "circle", label: content.legend.datasetPoint },
          { color: "var(--signal)", shape: "diamond", label: content.legend.outlier },
          { color: "var(--accent)", shape: "circle", label: content.legend.gradientDescent },
          { color: "var(--muted-foreground)", shape: "circle", label: content.legend.optimal },
        ]}
      />
    </div>
  );
}
