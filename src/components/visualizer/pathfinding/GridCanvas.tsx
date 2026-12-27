"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslator } from "@/i18n/translator-context";
import { Settings } from "lucide-react";
import { cn } from "@/lib/cn";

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

  // Speed control (same mapping style as BarsCanvas)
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
  const tControls = useTranslator("pathfinding.controls");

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
    <div className="bg-surface p-3 flex flex-col">
      {/* Header row (NO absolute positioning) */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {!!statusText && (
            <div
              className={cn(
                "inline-flex max-w-full items-center px-3 py-2",
                "bg-foreground text-background",
                "text-xs md:text-sm font-mono",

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
              "h-9 w-9",
              "bg-surface",
              "text-foreground",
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
                "bg-surface",
                "border border-border",
                "p-3 space-y-4",
              )}
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs font-mono text-muted-foreground">
                    {tControls("rows")}
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={30}
                    value={rows}
                    onChange={(e) => setRows(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-[11px] font-mono text-muted-foreground">
                    {rows}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-mono text-muted-foreground">
                    {tControls("cols")}
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={30}
                    value={cols}
                    onChange={(e) => setCols(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-[11px] font-mono text-muted-foreground">
                    {cols}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-muted-foreground">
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
                <div className="text-[11px] font-mono text-muted-foreground">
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
              "max-w-105", // caps max size
              "aspect-square", // ✅ forces a square container
              "overflow-hidden",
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

  const cls = {
    empty: "bg-background",
    wall: "bg-viz-wall",
    start: "bg-viz-start",
    goal: "bg-viz-goal",
    visited: "bg-viz-visited",
    frontier: "bg-viz-frontier",
    path: "bg-viz-path",
    current: "bg-surface ring-2 ring-inset ring-viz-current",
  }[state];

  const onStrongFill = ["start", "goal", "frontier", "path"].includes(state);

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
            onStrongFill ? "text-surface" : "text-foreground",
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
