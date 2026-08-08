"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend, type LegendItem } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatNumber } from "@/lib/ml/format";
import { getClassStyle } from "@/lib/ml/palette";
import {
  decisionBoundarySegment,
  predictLabel,
  type LogisticModel,
} from "@/lib/ml/logistic-regression";
import type { LabeledPoint2D } from "@/lib/ml/point";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getLogisticRegressionContent } from "./content";

interface LogisticRegressionChartProps {
  points: LabeledPoint2D[];
  model: LogisticModel;
  threshold: number;
  lang: Locale;
}

export function LogisticRegressionChart({ points, model, threshold, lang }: LogisticRegressionChartProps) {
  const content = getLogisticRegressionContent(lang);
  const domainX = computeDomain(points.map((point) => point.x));
  const domainY = computeDomain(points.map((point) => point.y));
  const segment = decisionBoundarySegment(
    model,
    [domainX.min, domainX.max],
    [domainY.min, domainY.max],
  );
  const misclassified = new Set(
    points.filter((point) => predictLabel(model, point, threshold) !== point.label),
  );

  const summary =
    points.length === 0
      ? content.chartSummaryEmpty
      : segment
        ? content.chartSummaryWithBoundary(
            points.length,
            points.length - misclassified.size,
            formatNumber(threshold, 2),
          )
        : content.chartSummaryNoBoundary(points.length);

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
        {({ x, y }) => (
          <>
            {segment && (
              <line
                x1={x(segment.x1)}
                y1={y(segment.y1)}
                x2={x(segment.x2)}
                y2={y(segment.y2)}
                stroke="var(--accent)"
                strokeWidth={2}
              />
            )}

            {points.map((point, index) => {
              const style = getClassStyle(point.label);
              const isMisclassified = misclassified.has(point);
              return (
                <g key={index}>
                  {isMisclassified && (
                    <Marker
                      x={x(point.x)}
                      y={y(point.y)}
                      shape={style.shape}
                      color="var(--danger)"
                      size={9}
                      strokeOnly
                    />
                  )}
                  <Marker x={x(point.x)} y={y(point.y)} shape={style.shape} color={style.color} size={5} />
                </g>
              );
            })}
          </>
        )}
      </ChartFrame>
      <Legend
        items={[
          ...[0, 1].map(
            (label): LegendItem => ({
              color: getClassStyle(label).color,
              shape: getClassStyle(label).shape,
              label: content.classLabel(label),
            }),
          ),
        ]}
      />
      <p className="text-xs text-muted-foreground">{content.chartCaption}</p>
    </div>
  );
}
