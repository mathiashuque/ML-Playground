"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatBoundedNumber } from "@/lib/ml/format";
import type { LineModel } from "@/lib/ml/linear-regression";
import { predict } from "@/lib/ml/linear-regression";
import { computeDomain } from "@/lib/viz/scale";

interface RegressionChartProps {
  points: { x: number; y: number; isOutlier: boolean }[];
  gdModel: LineModel;
  olsModel: LineModel;
  olsDefined: boolean;
}

export function RegressionChart({ points, gdModel, olsModel, olsDefined }: RegressionChartProps) {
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
      ? "Sin puntos en el dataset todavía."
      : (gdIsFinite
          ? `${points.length} puntos. Línea de descenso de gradiente: pendiente ${formatBoundedNumber(gdModel.slope)}, intercepto ${formatBoundedNumber(gdModel.intercept)}.`
          : `${points.length} puntos. La línea de descenso de gradiente no se dibuja: diverge con este learning rate (valores no finitos).`) +
        (olsIsFinite
          ? ` Línea óptima (mínimos cuadrados): pendiente ${formatBoundedNumber(olsModel.slope)}, intercepto ${formatBoundedNumber(olsModel.intercept)}.`
          : olsDefined
            ? " La línea de mínimos cuadrados no se dibuja porque sus extremos no son finitos en este dominio."
            : " La solución de mínimos cuadrados no está definida porque todos los puntos comparten la misma x.");

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Dispersión de puntos con línea de ajuste"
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
          { color: "var(--series-1)", shape: "circle", label: "Punto del dataset" },
          { color: "var(--signal)", shape: "diamond", label: "Outlier" },
          { color: "var(--accent)", shape: "circle", label: "Descenso de gradiente (línea sólida)" },
          { color: "var(--muted-foreground)", shape: "circle", label: "Óptima / mínimos cuadrados (discontinua)" },
        ]}
      />
    </div>
  );
}
