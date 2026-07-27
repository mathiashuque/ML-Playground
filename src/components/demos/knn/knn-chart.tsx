"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend, type LegendItem } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatNumber } from "@/lib/ml/format";
import { getClassStyle } from "@/lib/ml/palette";
import type { DecisionBoundaryCell, Neighbor } from "@/lib/ml/knn";
import type { LabeledPoint2D, Point2D } from "@/lib/ml/point";
import { computeDomain } from "@/lib/viz/scale";

interface KnnChartProps {
  training: LabeledPoint2D[];
  query: Point2D;
  neighbors: Neighbor[];
  boundaryCells: DecisionBoundaryCell[];
  boundaryResolution: number;
  predictedLabel: number;
  k: number;
}

const QUERY_COLOR = "var(--signal)";

export function KnnChart({
  training,
  query,
  neighbors,
  boundaryCells,
  boundaryResolution,
  predictedLabel,
  k,
}: KnnChartProps) {
  const classLabels = [...new Set(training.map((p) => p.label))].sort((a, b) => a - b);
  const domainX = computeDomain([...training.map((p) => p.x), query.x]);
  const domainY = computeDomain([...training.map((p) => p.y), query.y]);
  const neighborPoints = new Set<LabeledPoint2D>(neighbors.map((n) => n.point));

  const summary =
    training.length === 0
      ? "Sin puntos de entrenamiento todavía."
      : `${training.length} puntos de entrenamiento en ${classLabels.length} clases. Con k=${k}` +
        (neighbors.length < k ? ` (limitado a ${neighbors.length} por el tamaño del dataset)` : "") +
        `, el punto de consulta (${formatNumber(query.x, 2)}, ${formatNumber(query.y, 2)}) se clasifica como clase ${predictedLabel}.`;

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title="Puntos de entrenamiento, punto de consulta y frontera de decisión"
        summary={summary}
        domainX={domainX}
        domainY={domainY}
        xLabel="x"
        yLabel="y"
      >
        {({ x, y }) => {
          // Cell size is derived from the grid's own spacing (not this
          // chart's domain) so alignment holds even though the grid is built
          // once from the training extent while this chart's domain also
          // grows to keep an edited query point in view.
          const hasFullRow = boundaryCells.length > boundaryResolution;
          const stepWorldX = hasFullRow ? boundaryCells[boundaryResolution].x - boundaryCells[0].x : 0;
          const stepWorldY = boundaryCells.length > 1 ? boundaryCells[1].y - boundaryCells[0].y : 0;
          const cellWidth =
            boundaryCells.length > 0 ? Math.abs(x(boundaryCells[0].x + stepWorldX) - x(boundaryCells[0].x)) : 0;
          const cellHeight =
            boundaryCells.length > 0 ? Math.abs(y(boundaryCells[0].y + stepWorldY) - y(boundaryCells[0].y)) : 0;

          return (
            <>
              {boundaryCells.map((cell, index) => (
                <rect
                  key={index}
                  x={x(cell.x) - cellWidth / 2}
                  y={y(cell.y) - cellHeight / 2}
                  width={cellWidth}
                  height={cellHeight}
                  fill={getClassStyle(cell.label).color}
                  fillOpacity={0.12}
                  stroke="none"
                />
              ))}

              {neighbors.map((neighbor, index) => (
                <line
                  key={`link-${index}`}
                  x1={x(query.x)}
                  y1={y(query.y)}
                  x2={x(neighbor.point.x)}
                  y2={y(neighbor.point.y)}
                  stroke="var(--accent)"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
              ))}

              {training.map((point, index) => {
                const isNeighbor = neighborPoints.has(point);
                const style = getClassStyle(point.label);
                return (
                  <g key={index}>
                    {isNeighbor && (
                      <Marker
                        x={x(point.x)}
                        y={y(point.y)}
                        shape={style.shape}
                        color="var(--accent)"
                        size={9}
                        strokeOnly
                      />
                    )}
                    <Marker x={x(point.x)} y={y(point.y)} shape={style.shape} color={style.color} size={5} />
                  </g>
                );
              })}

              <Marker x={x(query.x)} y={y(query.y)} shape="cross" color={QUERY_COLOR} size={8} />
            </>
          );
        }}
      </ChartFrame>
      <Legend
        items={[
          ...classLabels.map(
            (label): LegendItem => ({
              color: getClassStyle(label).color,
              shape: getClassStyle(label).shape,
              label: `Clase ${label}`,
            }),
          ),
          { color: QUERY_COLOR, shape: "cross", label: "Punto de consulta" },
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Los {neighbors.length} vecinos usados en la votación se marcan con un anillo de acento y una línea
        discontinua hacia el punto de consulta. La región sombreada usa el color de cada clase para mostrar
        la frontera de decisión.
      </p>
    </div>
  );
}
