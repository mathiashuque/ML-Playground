"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { formatNumber } from "@/lib/ml/format";
import { computeDomain } from "@/lib/viz/scale";

export function LossChart({ lossHistory }: { lossHistory: number[] }) {
  const domainX = computeDomain(lossHistory.map((_, i) => i), 0.05);
  const domainY = computeDomain(lossHistory.filter(Number.isFinite), 0.15);
  const lastLoss = lossHistory[lossHistory.length - 1];

  const summary =
    lossHistory.length < 2
      ? "Todavía no hay iteraciones registradas."
      : `Pérdida (log-loss) tras ${lossHistory.length - 1} iteraciones: ${formatNumber(lastLoss, 4)}, partiendo de ${formatNumber(lossHistory[0], 4)}.` +
        (Number.isFinite(lastLoss)
          ? ""
          : " El entrenamiento diverge: baja el learning rate y reinicia.");

  const points = lossHistory
    .map((loss, i) => (Number.isFinite(loss) ? `${i},${loss}` : null))
    .filter((value): value is string => value !== null);

  return (
    <ChartFrame
      title="Evolución de la pérdida (log-loss) por iteración"
      summary={summary}
      domainX={domainX}
      domainY={domainY}
      xLabel="Iteración"
      yLabel="Log-loss"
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
