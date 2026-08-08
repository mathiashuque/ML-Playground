"use client";

import { ChartFrame } from "@/components/viz/chart-frame";
import { Legend, type LegendItem } from "@/components/viz/legend";
import { Marker } from "@/components/viz/marker";
import { formatNumber } from "@/lib/ml/format";
import { getClassStyle } from "@/lib/ml/palette";
import type { LeafRegion, TreeNode } from "@/lib/ml/decision-tree";
import type { LabeledPoint2D, Point2D } from "@/lib/ml/point";
import { computeDomain } from "@/lib/viz/scale";
import type { Locale } from "@/i18n/config";
import { getDecisionTreeContent } from "./content";

interface DecisionTreeChartProps {
  title?: string;
  training: LabeledPoint2D[];
  query: Point2D;
  regions: LeafRegion[];
  queryLeaf: TreeNode | null;
  predictedLabel: number;
  lang: Locale;
}

const QUERY_COLOR = "var(--signal)";

/**
 * Renders training points over the tree's exact leaf regions (rectangles,
 * not a sampled grid — see `computeLeafRegions`). Each region's own border
 * already traces every split line: adjacent rectangles share an edge exactly
 * where CART cut the space, so no separate "split line" layer is needed.
 */
export function DecisionTreeChart({
  title,
  training,
  query,
  regions,
  queryLeaf,
  predictedLabel,
  lang,
}: DecisionTreeChartProps) {
  const content = getDecisionTreeContent(lang);
  const resolvedTitle = title ?? content.chartTitleDefault;
  const classLabels = [...new Set(training.map((p) => p.label))].sort((a, b) => a - b);
  const domainX = computeDomain([...training.map((p) => p.x), query.x]);
  const domainY = computeDomain([...training.map((p) => p.y), query.y]);

  const summary =
    training.length === 0
      ? content.chartSummaryEmpty
      : content.chartSummary(
          training.length,
          classLabels.length,
          regions.length,
          formatNumber(query.x, 2),
          formatNumber(query.y, 2),
          predictedLabel,
        );

  return (
    <div className="flex flex-col gap-3">
      <ChartFrame title={resolvedTitle} summary={summary} domainX={domainX} domainY={domainY} xLabel="x" yLabel="y">
        {({ x, y }) => (
          <>
            {regions.map((region, index) => {
              const isQueryRegion = region.leaf === queryLeaf;
              return (
                <rect
                  key={index}
                  x={x(region.bounds.x0)}
                  y={y(region.bounds.y1)}
                  width={Math.max(0, x(region.bounds.x1) - x(region.bounds.x0))}
                  height={Math.max(0, y(region.bounds.y0) - y(region.bounds.y1))}
                  fill={getClassStyle(region.leaf.predictedLabel).color}
                  fillOpacity={isQueryRegion ? 0.28 : 0.12}
                  stroke={isQueryRegion ? "var(--accent)" : "var(--border-strong)"}
                  strokeWidth={isQueryRegion ? 2 : 1}
                />
              );
            })}

            {training.map((point, index) => {
              const style = getClassStyle(point.label);
              return <Marker key={index} x={x(point.x)} y={y(point.y)} shape={style.shape} color={style.color} size={5} />;
            })}

            <Marker x={x(query.x)} y={y(query.y)} shape="cross" color={QUERY_COLOR} size={8} />
          </>
        )}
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
      <p className="text-xs text-muted-foreground">{content.chartCaption}</p>
    </div>
  );
}
