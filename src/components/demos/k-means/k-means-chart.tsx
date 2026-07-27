"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend, type LegendItem } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { getClassStyle } from "@/lib/ml/palette";
import type { Point2D } from "@/lib/ml/point";
import { computeDomain } from "@/lib/viz/scale";

const UNASSIGNED_COLOR = "var(--muted-foreground)";

interface KMeansChartProps {
  title?: string;
  points: Point2D[];
  /** Cluster index per point; an empty array means no assignment has happened yet ("listo"). */
  assignments: number[];
  centroids: Point2D[];
  /** Centroid positions before the most recent update — draws a movement line when they differ from `centroids`. */
  previousCentroids: Point2D[];
  k: number;
}

/**
 * Shows the assignment phase and the update phase in the same picture: point
 * color/shape reflects the *current* assignment (or gray, before the first
 * assignment ever runs), each centroid is a larger ring-marked version of its
 * cluster's style plus its index label, and a dashed line from a centroid's
 * previous position to its current one makes the update step's movement
 * visible instead of an instant jump.
 */
export function KMeansChart({ title, points, assignments, centroids, previousCentroids, k }: KMeansChartProps) {
  const domainX = computeDomain([...points.map((p) => p.x), ...centroids.map((p) => p.x)]);
  const domainY = computeDomain([...points.map((p) => p.y), ...centroids.map((p) => p.y)]);
  const hasAssignments = assignments.length === points.length && points.length > 0;

  const summary = hasAssignments
    ? `${points.length} puntos repartidos en ${k} clusters. Centroides marcados con anillo y número.`
    : `${points.length} puntos sin asignar todavía. Los ${k} centroides iniciales se muestran antes de la primera asignación.`;

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame
        title={title ?? "Puntos, asignación de cluster y centroides"}
        summary={summary}
        domainX={domainX}
        domainY={domainY}
        xLabel="x"
        yLabel="y"
      >
        {({ x, y }) => (
          <>
            {centroids.map((centroid, index) => {
              const previous = previousCentroids[index];
              if (!previous || (previous.x === centroid.x && previous.y === centroid.y)) return null;
              return (
                <line
                  key={`move-${index}`}
                  x1={x(previous.x)}
                  y1={y(previous.y)}
                  x2={x(centroid.x)}
                  y2={y(centroid.y)}
                  stroke="var(--accent)"
                  strokeWidth={1.5}
                  strokeDasharray="4 3"
                />
              );
            })}

            {points.map((point, index) => {
              const style = hasAssignments ? getClassStyle(assignments[index]) : null;
              return (
                <Marker
                  key={index}
                  x={x(point.x)}
                  y={y(point.y)}
                  shape={style?.shape ?? "circle"}
                  color={style?.color ?? UNASSIGNED_COLOR}
                  size={4}
                />
              );
            })}

            {centroids.map((centroid, index) => {
              const style = getClassStyle(index);
              return (
                <g key={`centroid-${index}`}>
                  <Marker x={x(centroid.x)} y={y(centroid.y)} shape={style.shape} color={style.color} size={11} strokeOnly />
                  <Marker x={x(centroid.x)} y={y(centroid.y)} shape={style.shape} color={style.color} size={6} />
                  <text
                    x={x(centroid.x)}
                    y={y(centroid.y) - 15}
                    textAnchor="middle"
                    className="fill-foreground font-mono text-[10px] font-semibold"
                  >
                    C{index}
                  </text>
                </g>
              );
            })}
          </>
        )}
      </ChartFrame>
      <Legend
        items={[
          ...(hasAssignments
            ? []
            : [{ color: UNASSIGNED_COLOR, shape: "circle" as const, label: "Punto sin asignar" }]),
          ...Array.from({ length: k }, (_, index): LegendItem => ({
            color: getClassStyle(index).color,
            shape: getClassStyle(index).shape,
            label: `Cluster ${index} (centroide C${index})`,
          })),
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Cada punto toma el color y la forma del cluster de su centroide más cercano (distancia euclídea). La
        línea discontinua de acento muestra cuánto se movió cada centroide en la última actualización.
      </p>
    </div>
  );
}
