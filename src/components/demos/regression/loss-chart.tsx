"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { formatMse } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";

export function LossChart({ lossHistory }: { lossHistory: number[] }) {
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
      ? "Todavía no hay iteraciones registradas."
      : `Pérdida (MSE) tras ${lossHistory.length - 1} iteraciones: ${formatMse(lastLoss)}, partiendo de ${formatMse(lossHistory[0])}.` +
        (Number.isFinite(lastLoss)
          ? ""
          : " El cálculo alcanzó el límite numérico de JavaScript.");

  const points = lossHistory
    .map((loss, i) => (Number.isFinite(loss) ? `${i},${loss}` : null))
    .filter((value): value is string => value !== null);

  return (
    <ChartFrame title="Evolución de la pérdida (MSE) por iteración" summary={summary} domainX={domainX} domainY={domainY} xLabel="Iteración" yLabel="MSE" xTickDecimals={0}>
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
