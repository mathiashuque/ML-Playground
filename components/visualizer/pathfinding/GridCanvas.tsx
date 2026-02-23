"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Settings } from "lucide-react";
import { cn } from "@/components/navbar/utils";

export type GridPos = { r: number; c: number };
export type GridSize = { rows: number; cols: number };

function keyOf(p: GridPos) {
  return `${p.r},${p.c}`;
}

export function GridCanvas({
  rows,
  cols,
  setRows,
  setCols,

  speed,
  setSpeed,

  start,
  goal,

  walls,
  weights,

  visited,
  frontier,
  path,
  current,

  statusText,

  onCellClick,
}: {
  // Grid size (great for BFS/DFS/Dijkstra/A*)
  rows: number;
  cols: number;
  setRows: (n: number) => void;
  setCols: (n: number) => void;

  // Optional speed control (same mapping style as your BarsCanvas)
  speed: number; // delay in ms
  setSpeed: (ms: number) => void;

  // Special nodes
  start?: GridPos;
  goal?: GridPos;

  // Obstacles / costs
  walls?: Set<string>; // keys "r,c"
  weights?: Map<string, number>; // keys "r,c" -> cost (e.g., 2..9)

  // Algorithm visuals
  visited?: Set<string>;
  frontier?: Set<string>; // queue/stack/priority frontier
  path?: Set<string>; // final path highlight
  current?: GridPos; // current expanded node

  statusText?: string;

  // Optional interactivity (build maze, set weights, etc.)
  onCellClick?: (pos: GridPos) => void;
}) {
  const tPath = useTranslations("pathfinding");
  const tControls = useTranslations("pathfinding.controls");

  // speed mapping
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

  const grid = useMemo(() => {
    const out: GridPos[] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) out.push({ r, c });
    return out;
  }, [rows, cols]);

  const startKey = start ? keyOf(start) : null;
  const goalKey = goal ? keyOf(goal) : null;
  const currentKey = current ? keyOf(current) : null;

  const _walls = walls ?? new Set<string>();
  const _weights = weights ?? new Map<string, number>();
  const _visited = visited ?? new Set<string>();
  const _frontier = frontier ?? new Set<string>();
  const _path = path ?? new Set<string>();

  return (
    <div className="w-full rounded-2xl border border-border bg-surface p-3 flex flex-col">
      {/* Header row (NO absolute positioning) */}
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

        {/* Settings button + popover */}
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
              aria-label="Pathfinding settings"
              className={cn(
                "absolute right-0 mt-2 z-50",
                "w-72 max-w-[calc(100vw-2rem)]",
                "rounded-2xl border border-border bg-surface/95 backdrop-blur",
                "shadow-lg",
                "p-3 space-y-4",
              )}
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                    {tControls("rows")}
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={rows}
                    onChange={(e) => setRows(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                    {rows}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                    {tControls("cols")}
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={cols}
                    onChange={(e) => setCols(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                    {cols}
                  </div>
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
      {/* Content */}
      <div className="mt-4 flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-hidden w-full flex justify-center">
          <div
            className={cn(
              "w-full",
              "max-w-105", // cap size (tweak as you like)
              "aspect-square", // ✅ forces a square container
              "overflow-hidden border border-border",
            )}
          >
            <div
              className="h-full w-full grid"
              style={{
                gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              }}
            >
              {grid.map((pos) => {
                const k = keyOf(pos);

                const isStart = startKey === k;
                const isGoal = goalKey === k;
                const isWall = _walls.has(k);
                const w = _weights.get(k);

                const isPath = _path.has(k);

                const hasFinalPath = _path.size > 0;
                const showSearchLayers = !hasFinalPath;

                const isFrontier = showSearchLayers && _frontier.has(k);
                const isVisited = showSearchLayers && _visited.has(k);
                const isCurrent = showSearchLayers && currentKey === k;

                // Priority: start/goal > wall > current > path > frontier > visited > default
                const state = isStart
                  ? "start"
                  : isGoal
                    ? "goal"
                    : isWall
                      ? "wall"
                      : isCurrent
                        ? "current"
                        : isPath
                          ? "path"
                          : isFrontier
                            ? "frontier"
                            : isVisited
                              ? "visited"
                              : "empty";

                return (
                  <NodeCell
                    key={k}
                    state={state}
                    weight={w}
                    onClick={onCellClick ? () => onCellClick(pos) : undefined}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 shrink-0 flex flex-wrap gap-4 text-xs font-mono text-slate-600 dark:text-slate-400">
          <LegendItem
            color="bg-slate-200 dark:bg-slate-800"
            label={tPath("canvas.legend.empty")}
          />
          <LegendItem
            color="bg-slate-900 dark:bg-slate-50"
            label={tPath("canvas.legend.wall")}
          />
          <LegendItem
            color="bg-emerald-500"
            label={tPath("canvas.legend.start")}
          />
          <LegendItem color="bg-rose-500" label={tPath("canvas.legend.goal")} />
          <LegendItem
            color="bg-sky-500/70"
            label={tPath("canvas.legend.visited")}
          />
          <LegendItem
            color="bg-amber-400"
            label={tPath("canvas.legend.frontier")}
          />
          <LegendItem
            color="bg-violet-500"
            label={tPath("canvas.legend.path")}
          />
          <LegendItem
            color="bg-white dark:bg-black ring-2 ring-fuchsia-400/70"
            label={tPath("canvas.legend.current")}
          />
        </div>
      </div>
    </div>
  );
}

function NodeCell({
  state,
  weight,
  onClick,
}: {
  state:
    | "empty"
    | "wall"
    | "start"
    | "goal"
    | "visited"
    | "frontier"
    | "path"
    | "current";
  weight?: number;
  onClick?: () => void;
}) {
  const base = cn(
    "relative",
    "w-full h-full",

    "transition-[background-color,box-shadow,transform] duration-150",
    onClick && "cursor-pointer hover:brightness-110 active:scale-[0.98]",
  );

  const cls =
    state === "empty"
      ? "bg-slate-50 dark:bg-slate-950"
      : state === "wall"
        ? "bg-slate-300 dark:bg-slate-700"
        : state === "start"
          ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.35)] dark:shadow-[0_0_12px_rgba(16,185,129,0.55)]"
          : state === "goal"
            ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.35)] dark:shadow-[0_0_12px_rgba(244,63,94,0.55)]"
            : state === "visited"
              ? "bg-sky-300/70 dark:bg-sky-500/35"
              : state === "frontier"
                ? "bg-amber-300 dark:bg-amber-400/80"
                : state === "path"
                  ? "bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.35)] dark:shadow-[0_0_12px_rgba(139,92,246,0.6)]"
                  : "bg-white dark:bg-slate-950 ring-2 ring-fuchsia-500/70 dark:ring-fuchsia-400/80";

  const showWeight = typeof weight === "number" && state !== "wall";

  return (
    <div
      className={cn(base, cls)}
      onClick={onClick}
      role={onClick ? "button" : undefined}
    >
      {showWeight && (
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center",
            "text-[10px] md:text-[11px] font-mono",
            "text-slate-900/80 dark:text-slate-100/80",
            "select-none pointer-events-none",
          )}
          title={`weight: ${weight}`}
        >
          {weight}
        </div>
      )}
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
