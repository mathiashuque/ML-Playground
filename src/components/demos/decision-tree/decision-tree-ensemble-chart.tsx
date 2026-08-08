"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend, type LegendItem } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatNumber } from "@/lib/ml/format";
import { getClassStyle } from "@/lib/ml/palette";
import type { EnsembleBoundaryCell } from "@/lib/ml/decision-tree-ensemble";
import type { LabeledPoint2D, Point2D } from "@/lib/ml/point";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getDecisionTreeContent } from "./content";

interface DecisionTreeEnsembleChartProps {
  title: string;
  training: LabeledPoint2D[];
  query: Point2D;
  boundaryCells: EnsembleBoundaryCell[];
  boundaryResolution: number;
  predictedLabel: number;
  nTrees: number;
  lang: Locale;
}

const QUERY_COLOR = "var(--signal)";

/**
 * Renders the ensemble's aggregate decision boundary as a sampled grid
 * (same pattern as `KnnChart`'s `boundaryCells`), unlike a single tree's
 * exact leaf rectangles (`DecisionTreeChart`): the union of many trees'
 * rectangles isn't itself a small set of rectangles, so it has to be
 * approximated by classifying a bounded grid of cell centers.
 */
export function DecisionTreeEnsembleChart({
  title,
  training,
  query,
  boundaryCells,
  boundaryResolution,
  predictedLabel,
  nTrees,
  lang,
}: DecisionTreeEnsembleChartProps) {
  const content = getDecisionTreeContent(lang);
  const classLabels = [...new Set(training.map((p) => p.label))].sort((a, b) => a - b);
  const domainX = computeDomain([...training.map((p) => p.x), query.x]);
  const domainY = computeDomain([...training.map((p) => p.y), query.y]);

  const summary =
    training.length === 0
      ? content.ensembleChartSummaryEmpty
      : content.ensembleChartSummary(nTrees, formatNumber(query.x, 2), formatNumber(query.y, 2), predictedLabel);

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame title={title} summary={summary} domainX={domainX} domainY={domainY} xLabel="x" yLabel="y">
        {({ x, y }) => {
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

              {training.map((point, index) => {
                const style = getClassStyle(point.label);
                return <Marker key={index} x={x(point.x)} y={y(point.y)} shape={style.shape} color={style.color} size={5} />;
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
              label: content.classLabel(label),
            }),
          ),
          { color: QUERY_COLOR, shape: "cross", label: content.queryPointLabel },
        ]}
      />
    </div>
  );
}
