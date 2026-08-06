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

interface LogisticRegressionChartProps {
  points: LabeledPoint2D[];
  model: LogisticModel;
  threshold: number;
}

export function LogisticRegressionChart({ points, model, threshold }: LogisticRegressionChartProps) {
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
      ? "Sin puntos de entrenamiento todavía."
      : segment
        ? `${points.length} puntos de entrenamiento en 2 clases. La frontera lineal clasifica correctamente ${points.length - misclassified.size} de ${points.length} puntos con el umbral actual (${formatNumber(threshold, 2)}).`
        : `${points.length} puntos de entrenamiento. El modelo todavía no define una frontera lineal (pesos en cero o degenerados).`;

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Puntos de entrenamiento y frontera de decisión lineal"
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
              label: `Clase ${label}`,
            }),
          ),
        ]}
      />
      <p className="text-xs text-muted-foreground">
        La línea sólida es la frontera de decisión (<code>w·x + b = 0</code>). Los puntos con un
        anillo rojo están mal clasificados con el modelo y el umbral actuales.
      </p>
    </div>
  );
}
