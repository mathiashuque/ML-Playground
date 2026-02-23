import { cn } from "@/components/navbar/utils";
import type { GraphEdge, GraphNode, NodeId } from "./graphLayout";
import { curvedMidpoint, curvedPath } from "./graphLayout";

export function GraphSvg({
  size,
  nodes,
  edges,
  posById,
  visited,
  frontier,
  path,
  current,
  onNodeClick,
  nodeRadius,
  fontSize,
  isDirected,
}: {
  size: { w: number; h: number };
  nodes: GraphNode[];
  edges: GraphEdge[];
  posById: Map<NodeId, { x: number; y: number; label?: string }>;
  isDirected: boolean;

  visited: Set<NodeId>;
  frontier: Set<NodeId>;
  path: Set<NodeId>;
  current?: NodeId;
  nodeRadius: number;
  fontSize: number;

  onNodeClick?: (id: NodeId) => void;
}) {
  function curvedLabelPoint(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    offset?: number,
  ) {
    return curvedMidpoint(x1, y1, x2, y2);
  }
  const directed = isDirected;

  return (
    <svg viewBox={`0 0 ${size.w} ${size.h}`} className="w-full h-full">
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" className="fill-slate-500/70" />
        </marker>

        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* edges */}
      {edges.map((e, idx) => {
        const a = posById.get(e.from);
        const b = posById.get(e.to);
        if (!a || !b) return null;

        const x1 = a.x;
        const y1 = a.y;
        const x2 = b.x;
        const y2 = b.y;

        const endpointsInPath = path.has(e.from) && path.has(e.to);
        const endpointsActive =
          endpointsInPath ||
          frontier.has(e.from) ||
          frontier.has(e.to) ||
          visited.has(e.from) ||
          visited.has(e.to) ||
          current === e.from ||
          current === e.to;

        const edgeCls = cn(
          "stroke-slate-400/20 dark:stroke-slate-500/15",
          endpointsActive && "stroke-slate-400/35 dark:stroke-slate-500/30",
          endpointsInPath && "stroke-violet-500/90 dark:stroke-violet-400/90",
        );

        // --- trim endpoints so arrowheads don't sit under nodes ---
        const START_PAD = Math.max(3, nodeRadius * 0.25);
        const END_PAD = Math.max(6, nodeRadius * 0.35);

        // Rebuild the same quadratic Bezier geometry that curvedPath uses
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;

        const nx = -dy / dist;
        const ny = dx / dist;

        const bend = Math.min(16, Math.max(5, dist * 0.045));
        const mx = (x1 + x2) / 2 + nx * bend;
        const my = (y1 + y2) / 2 + ny * bend;

        // Unit direction near start (towards control point)
        const sdx = mx - x1;
        const sdy = my - y1;
        const sLen = Math.hypot(sdx, sdy) || 1;
        const sux = sdx / sLen;
        const suy = sdy / sLen;

        // Unit direction near end (from control point to end)
        const edx = x2 - mx;
        const edy = y2 - my;
        const eLen = Math.hypot(edx, edy) || 1;
        const eux = edx / eLen;
        const euy = edy / eLen;

        // Trim points
        const ax1 = x1 + sux * (nodeRadius + START_PAD);
        const ay1 = y1 + suy * (nodeRadius + START_PAD);

        const ax2 = x2 - eux * (nodeRadius + END_PAD);
        const ay2 = y2 - euy * (nodeRadius + END_PAD);

        // Final path (trimmed)
        const d = `M ${ax1} ${ay1} Q ${mx} ${my} ${ax2} ${ay2}`;
        // ---------------------------------------------------------

        const label = curvedLabelPoint(
          x1,
          y1,
          x2,
          y2,
          Math.max(10, nodeRadius * 0.9), // 👈 offset scales with node size
        );

        const weightFont = Math.max(9, Math.round(fontSize * 0.75));
        return (
          <g key={e.id ?? `${e.from}-${e.to}-${idx}`} className="group">
            <path
              d={d}
              fill="none"
              className={edgeCls}
              strokeWidth={endpointsInPath ? 4 : 2}
              markerEnd={directed ? "url(#arrow)" : undefined}
              strokeLinecap="round"
            />

            {typeof e.weight === "number" && (
              <text
                x={label.x}
                y={label.y}
                fontSize={weightFont}
                textAnchor="middle"
                dominantBaseline="middle"
                className="select-none font-mono fill-slate-900 dark:fill-slate-100"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth={Math.max(1.25, weightFont * 0.12)}
                paintOrder="stroke"
              >
                {e.weight}
              </text>
            )}
          </g>
        );
      })}

      {/* nodes */}
      {nodes.map((n) => {
        const p = posById.get(n.id);
        if (!p) return null;

        const isVisited = visited.has(n.id);
        const isFrontier = frontier.has(n.id);
        const isPath = path.has(n.id);
        const isCurrent = current === n.id;
        const endpointsInPath = isPath;
        const baseStroke = Math.max(1.5, nodeRadius * 0.06);
        const pathStroke = Math.max(3, nodeRadius * 0.1);

        const state = isCurrent
          ? "current"
          : isPath
            ? "path"
            : isFrontier
              ? "frontier"
              : isVisited
                ? "visited"
                : "idle";

        const cls =
          state === "idle"
            ? "fill-slate-200/70 dark:fill-slate-800/70 stroke-slate-400/35 dark:stroke-slate-600/35"
            : state === "visited"
              ? "fill-sky-500/55 stroke-sky-400/75"
              : state === "frontier"
                ? "fill-amber-400/80 stroke-amber-300/80"
                : state === "path"
                  ? "fill-violet-500/90 stroke-violet-300/80"
                  : "fill-white dark:fill-black stroke-fuchsia-400/85";

        const ring =
          state === "current"
            ? "drop-shadow-[0_0_0.6rem_rgba(217,70,239,0.28)]"
            : "drop-shadow-[0_3px_10px_rgba(0,0,0,0.08)]";

        return (
          <g
            key={n.id}
            onClick={onNodeClick ? () => onNodeClick(n.id) : undefined}
            className={cn(onNodeClick && "cursor-pointer", ring)}
            filter={isCurrent ? "url(#softGlow)" : undefined}
          >
            <circle
              cx={p.x}
              cy={p.y}
              r={nodeRadius}
              className={cls}
              strokeWidth={endpointsInPath ? pathStroke : baseStroke}
            />
            <text
              x={p.x}
              y={p.y}
              fontSize={fontSize}
              textAnchor="middle"
              dominantBaseline="middle"
              className="select-none fill-slate-900 dark:fill-slate-100 font-mono"
            >
              {n.label ?? n.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
