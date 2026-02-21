"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Settings } from "lucide-react";
import { cn } from "@/components/navbar/utils";

export type NodeId = string;

export type GraphNode = {
  id: NodeId;
  label?: string;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
};

export type GraphEdge = {
  id?: string;
  from: NodeId;
  to: NodeId;
  directed?: boolean;
  weight?: number;
};

export function GraphCanvas({
  nodes,
  edges,

  visited,
  frontier,
  path,
  current,

  statusText,

  // optional controls (mirrors your speed + "density" style)
  speed,
  setSpeed,
  nodeCount,
  setNodeCount,

  onNodeClick,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];

  visited?: Set<NodeId>;
  frontier?: Set<NodeId>;
  path?: Set<NodeId>;
  current?: NodeId;

  statusText?: string;

  // Optional settings (wire later)
  speed: number;
  setSpeed: (ms: number) => void;
  nodeCount: number;
  setNodeCount: (n: number) => void;

  onNodeClick?: (id: NodeId) => void;
}) {
  const tGraph = useTranslations("graph");
  const tControls = useTranslations("graph.controls");

  // speed mapping (same feel as BarsCanvas)
  const MAX_DELAY = 1000;
  const MIN_DELAY = 1;

  const handleSpeedChange = (value: number) => {
    const normalized = value / 100;
    const invertedDelay = MAX_DELAY - normalized * (MAX_DELAY - MIN_DELAY);
    setSpeed(Math.round(invertedDelay));
  };

  const sliderValue =
    100 - ((speed - MIN_DELAY) / (MAX_DELAY - MIN_DELAY)) * 100;

  const [open, setOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const onMouseDown = (e: MouseEvent) => {
      if (!popoverRef.current) return;
      if (!popoverRef.current.contains(e.target as Node)) setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const posById = useMemo(() => {
    const m = new Map<NodeId, GraphNode>();
    for (const n of nodes) m.set(n.id, n);
    return m;
  }, [nodes]);

  const _visited = visited ?? new Set<NodeId>();
  const _frontier = frontier ?? new Set<NodeId>();
  const _path = path ?? new Set<NodeId>();

  return (
    <div className="w-full rounded-2xl border border-border bg-surface p-4 flex flex-col">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {!!statusText && (
            <div
              className={cn(
                "inline-flex max-w-full items-center rounded-xl px-3 py-2",
                "bg-slate-900/70 text-white backdrop-blur",
                "text-xs md:text-sm font-mono",
                "ring-1 ring-white/10",
                "truncate",
              )}
              title={statusText}
            >
              {statusText}
            </div>
          )}
        </div>

        {/* Settings */}
        <div ref={popoverRef} className="relative shrink-0">
          <button
            type="button"
            aria-label="Settings"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "inline-flex items-center justify-center",
              "h-9 w-9 rounded-xl",
              "border border-border bg-surface/80 backdrop-blur",
              "text-slate-700 dark:text-slate-200",
              "hover:bg-accent/10 transition",
            )}
          >
            <Settings size={18} />
          </button>

          {open && (
            <div
              role="dialog"
              aria-label="Graph settings"
              className={cn(
                "absolute right-0 mt-2",
                "w-72 max-w-[calc(100vw-2rem)]",
                "rounded-2xl border border-border bg-surface/95 backdrop-blur",
                "shadow-lg",
                "p-3 space-y-4",
              )}
            >
              <div>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  {tControls("nodeCount")}
                </div>
                <input
                  type="range"
                  min={5}
                  max={40}
                  value={nodeCount}
                  onChange={(e) => setNodeCount(Number(e.target.value))}
                  className="w-full"
                />
                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  {nodeCount}
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  {tControls("speed")}
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sliderValue}
                  onChange={(e) => handleSpeedChange(Number(e.target.value))}
                  className="w-full"
                />
                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  {Math.round(sliderValue)}%
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SVG */}
      <div className="mt-4 flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-hidden flex justify-center">
          <div
            className="w-full rounded-xl overflow-hidden border border-border bg-slate-50/40 dark:bg-slate-900/20"
            style={{ height: "min(560px, 100%)", minHeight: "260px" }}
          >
            <svg viewBox="0 0 1000 600" className="w-full h-full">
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
                  <path d="M 0 0 L 10 5 L 0 10 z" />
                </marker>
              </defs>

              {/* edges */}
              {edges.map((e, idx) => {
                const a = posById.get(e.from);
                const b = posById.get(e.to);
                if (!a || !b) return null;

                const x1 = a.x * 1000;
                const y1 = a.y * 600;
                const x2 = b.x * 1000;
                const y2 = b.y * 600;

                const inPath =
                  _path.has(e.from) && _path.has(e.to) && isConsecutiveInPath(_path, e.from, e.to);

                const edgeCls = cn(
                  "stroke-slate-400/70 dark:stroke-slate-500/50",
                  inPath && "stroke-violet-500 dark:stroke-violet-400",
                );

                return (
                  <g key={e.id ?? `${e.from}-${e.to}-${idx}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      className={edgeCls}
                      strokeWidth={inPath ? 4 : 2}
                      markerEnd={e.directed ? "url(#arrow)" : undefined}
                    />
                    {typeof e.weight === "number" && (
                      <text
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2}
                        className="select-none fill-slate-700 dark:fill-slate-200"
                        fontSize={12}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        {e.weight}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* nodes */}
              {nodes.map((n) => {
                const isVisited = _visited.has(n.id);
                const isFrontier = _frontier.has(n.id);
                const isPath = _path.has(n.id);
                const isCurrent = current === n.id;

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
                    ? "fill-slate-200 dark:fill-slate-800 stroke-slate-400/70 dark:stroke-slate-600/60"
                    : state === "visited"
                      ? "fill-sky-500/60 stroke-sky-400/70"
                      : state === "frontier"
                        ? "fill-amber-400 stroke-amber-300/80"
                        : state === "path"
                          ? "fill-violet-500 stroke-violet-300/80"
                          : "fill-white dark:fill-black stroke-fuchsia-400/80";

                const ring =
                  state === "current"
                    ? "drop-shadow-[0_0_0.5rem_rgba(217,70,239,0.35)]"
                    : "";

                const x = n.x * 1000;
                const y = n.y * 600;

                return (
                  <g
                    key={n.id}
                    onClick={onNodeClick ? () => onNodeClick(n.id) : undefined}
                    className={cn(onNodeClick && "cursor-pointer", ring)}
                  >
                    <circle cx={x} cy={y} r={18} className={cls} strokeWidth={3} />
                    <text
                      x={x}
                      y={y}
                      fontSize={12}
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
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 shrink-0 flex flex-wrap gap-4 text-xs font-mono text-slate-600 dark:text-slate-400">
          <LegendItem color="bg-slate-200 dark:bg-slate-800" label={tGraph("canvas.legend.idle")} />
          <LegendItem color="bg-sky-500/70" label={tGraph("canvas.legend.visited")} />
          <LegendItem color="bg-amber-400" label={tGraph("canvas.legend.frontier")} />
          <LegendItem color="bg-violet-500" label={tGraph("canvas.legend.path")} />
          <LegendItem color="bg-white dark:bg-black ring-2 ring-fuchsia-400/70" label={tGraph("canvas.legend.current")} />
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-4 h-4 rounded-sm border border-border", color)} />
      <span>{label}</span>
    </div>
  );
}

/**
 * Super basic helper: we can’t know true “path edges” without an ordered path list.
 * For now this just makes path nodes pop; edges stay default unless you upgrade to an ordered array.
 */
function isConsecutiveInPath(_path: Set<string>, _a: string, _b: string) {
  return false;
}