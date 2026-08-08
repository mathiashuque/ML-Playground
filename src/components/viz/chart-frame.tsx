import type { ReactNode } from "react";
import { computeTicks, createLinearScale, type Domain, type Scale } from "@/lib/viz/scale";
import { formatNumber } from "@/lib/ml/format";

const VIEW_WIDTH = 480;
const VIEW_HEIGHT = 360;
const PADDING = { top: 16, right: 16, bottom: 32, left: 44 };

export interface ChartScales {
  x: Scale;
  y: Scale;
  innerWidth: number;
  innerHeight: number;
  padding: typeof PADDING;
}

interface ChartFrameProps {
  title: string;
  summary: string;
  domainX: Domain;
  domainY: Domain;
  xLabel?: string;
  yLabel?: string;
  xTickDecimals?: number;
  children: (scales: ChartScales) => ReactNode;
}

/**
 * Shared SVG scaffold: axes, gridlines, a responsive `viewBox`, and a visible
 * text summary of the result (never only a hidden one) so the chart has a
 * non-visual equivalent. Demos supply their marks via `children`, receiving
 * ready-made pixel scales instead of each reimplementing axis/grid layout.
 */
export function ChartFrame({
  title,
  summary,
  domainX,
  domainY,
  xLabel,
  yLabel,
  xTickDecimals = 1,
  children,
}: ChartFrameProps) {
  const innerWidth = VIEW_WIDTH - PADDING.left - PADDING.right;
  const innerHeight = VIEW_HEIGHT - PADDING.top - PADDING.bottom;

  const scaleX = createLinearScale(domainX, [PADDING.left, PADDING.left + innerWidth]);
  const scaleY = createLinearScale(domainY, [PADDING.top + innerHeight, PADDING.top]);

  const ticksX = computeTicks(domainX, 5);
  const ticksY = computeTicks(domainY, 5);

  return (
    <figure className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        role="img"
        aria-label={title}
        className="h-auto w-full border border-border bg-surface"
      >
        <title>{title}</title>
        {ticksY.map((tick) => (
          <line
            key={`grid-y-${tick}`}
            x1={PADDING.left}
            x2={PADDING.left + innerWidth}
            y1={scaleY(tick)}
            y2={scaleY(tick)}
            stroke="var(--grid-line)"
            strokeWidth={1}
          />
        ))}
        {ticksX.map((tick) => (
          <line
            key={`grid-x-${tick}`}
            x1={scaleX(tick)}
            x2={scaleX(tick)}
            y1={PADDING.top}
            y2={PADDING.top + innerHeight}
            stroke="var(--grid-line)"
            strokeWidth={1}
          />
        ))}

        <line
          x1={PADDING.left}
          x2={PADDING.left + innerWidth}
          y1={PADDING.top + innerHeight}
          y2={PADDING.top + innerHeight}
          stroke="var(--border-strong)"
          strokeWidth={1}
        />
        <line
          x1={PADDING.left}
          x2={PADDING.left}
          y1={PADDING.top}
          y2={PADDING.top + innerHeight}
          stroke="var(--border-strong)"
          strokeWidth={1}
        />

        {ticksX.map((tick) => (
          <text
            key={`tick-x-${tick}`}
            x={scaleX(tick)}
            y={PADDING.top + innerHeight + 16}
            textAnchor="middle"
            className="fill-muted-foreground font-mono text-[9px]"
          >
            {formatNumber(tick, xTickDecimals)}
          </text>
        ))}
        {ticksY.map((tick) => (
          <text
            key={`tick-y-${tick}`}
            x={PADDING.left - 8}
            y={scaleY(tick)}
            textAnchor="end"
            dominantBaseline="middle"
            className="fill-muted-foreground font-mono text-[9px]"
          >
            {formatNumber(tick, 1)}
          </text>
        ))}

        {xLabel && (
          <text
            x={PADDING.left + innerWidth / 2}
            y={VIEW_HEIGHT - 4}
            textAnchor="middle"
            className="fill-muted-foreground font-mono text-[9px] uppercase"
          >
            {xLabel}
          </text>
        )}
        {yLabel && (
          <text
            x={12}
            y={PADDING.top + innerHeight / 2}
            textAnchor="middle"
            transform={`rotate(-90, 12, ${PADDING.top + innerHeight / 2})`}
            className="fill-muted-foreground font-mono text-[9px] uppercase"
          >
            {yLabel}
          </text>
        )}

        {children({ x: scaleX, y: scaleY, innerWidth, innerHeight, padding: PADDING })}
      </svg>
      <figcaption className="text-xs leading-relaxed text-muted-foreground">{summary}</figcaption>
    </figure>
  );
}
