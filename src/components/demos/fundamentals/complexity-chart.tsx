"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatNumber } from "@/lib/ml/format";
import type { FundamentalsSample } from "@/lib/ml/fundamentals-dataset";
import { predictPolynomial, type PolynomialModel } from "@/lib/ml/polynomial-fit";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getFundamentalsContent } from "./content";

const CURVE_SAMPLE_COUNT = 60;

interface ComplexityChartProps {
  train: FundamentalsSample[];
  validation: FundamentalsSample[];
  model: PolynomialModel | null;
  degree: number;
  lang: Locale;
}

export function ComplexityChart({ train, validation, model, degree, lang }: ComplexityChartProps) {
  const content = getFundamentalsContent(lang);
  const allPoints = [...train, ...validation];
  const domainX = computeDomain(allPoints.map((p) => p.x));
  const domainY = computeDomain(allPoints.map((p) => p.y));

  const curvePoints =
    model !== null
      ? Array.from({ length: CURVE_SAMPLE_COUNT }, (_, i) => {
          const x = domainX.min + ((domainX.max - domainX.min) * i) / (CURVE_SAMPLE_COUNT - 1);
          return { x, y: predictPolynomial(model, x) };
        })
      : [];
  const curveIsFinite = curvePoints.every((p) => Number.isFinite(p.y));

  const summary =
    allPoints.length === 0
      ? content.complexityChartSummaryEmpty
      : model === null
        ? content.complexityChartSummaryNoModel(train.length, validation.length, degree)
        : content.complexityChartSummaryWithModel(train.length, validation.length, degree);

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title={content.complexityChartTitle}
        summary={summary}
        domainX={domainX}
        domainY={domainY}
        xLabel="x"
        yLabel="y"
      >
        {({ x, y }) => (
          <>
            {curveIsFinite && curvePoints.length > 1 && (
              <polyline
                points={curvePoints.map((p) => `${x(p.x)},${y(p.y)}`).join(" ")}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={2}
              />
            )}
            {train.map((point) => (
              <Marker key={`train-${point.id}`} x={x(point.x)} y={y(point.y)} shape="circle" color="var(--series-1)" size={4} />
            ))}
            {validation.map((point) => (
              <Marker
                key={`validation-${point.id}`}
                x={x(point.x)}
                y={y(point.y)}
                shape="square"
                color="var(--series-2)"
                size={4}
              />
            ))}
          </>
        )}
      </ChartFrame>
      <Legend
        items={[
          { color: "var(--series-1)", shape: "circle", label: content.legendTrain },
          { color: "var(--series-2)", shape: "square", label: content.legendValidation },
          { color: "var(--accent)", shape: "circle", label: content.legendFit(degree) },
        ]}
      />
      {!curveIsFinite && model !== null && (
        <p role="status" className="text-xs text-muted-foreground">
          {content.nonFiniteCurveMessage(formatNumber(domainX.min, 1), formatNumber(domainX.max, 1))}
        </p>
      )}
    </div>
  );
}
