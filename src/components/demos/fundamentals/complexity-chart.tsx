"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatNumber } from "@/lib/ml/format";
import type { FundamentalsSample } from "@/lib/ml/fundamentals-dataset";
import { predictPolynomial, type PolynomialModel } from "@/lib/ml/polynomial-fit";
import { computeDomain } from "@/lib/viz/scale";

const CURVE_SAMPLE_COUNT = 60;

interface ComplexityChartProps {
  train: FundamentalsSample[];
  validation: FundamentalsSample[];
  model: PolynomialModel | null;
  degree: number;
}

export function ComplexityChart({ train, validation, model, degree }: ComplexityChartProps) {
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
      ? "Sin muestras disponibles."
      : model === null
        ? `${train.length} muestras de entrenamiento, ${validation.length} de validación. No se dibuja curva: el ajuste de grado ${degree} no pudo calcularse.`
        : `${train.length} muestras de entrenamiento, ${validation.length} de validación. Curva polinómica de grado ${degree} ajustada sobre el conjunto de entrenamiento.`;

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Ajuste polinómico sobre entrenamiento y validación"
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
          { color: "var(--series-1)", shape: "circle", label: "Entrenamiento" },
          { color: "var(--series-2)", shape: "square", label: "Validación" },
          { color: "var(--accent)", shape: "circle", label: `Ajuste (grado ${degree})` },
        ]}
      />
      {!curveIsFinite && model !== null && (
        <p role="status" className="text-xs text-muted-foreground">
          El ajuste produjo valores no finitos en parte del dominio ({formatNumber(domainX.min, 1)} a{" "}
          {formatNumber(domainX.max, 1)}): la curva no se dibuja.
        </p>
      )}
    </div>
  );
}
