"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";
import { Settings } from "lucide-react";

export function BarsCanvas({
  array,
  compare,
  swap,
  sorted,
  statusText,
  size,
  setSize,
  speed,
  setSpeed,
  cursorIndex,
  activeRange,
}: {
  array: number[];
  compare?: [number, number];
  swap?: [number, number];
  sorted: Set<number>;
  cursorIndex?: number; // single bar
  activeRange?: [number, number]; // segment boundaries
  statusText?: string;

  size: number;
  setSize: (n: number) => void;
  speed: number;
  setSpeed: (ms: number) => void;
}) {
  const tSorting = useTranslations("sorting");
  const tControls = useTranslations("sorting.controls");

  const max = Math.max(...array, 1);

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

  return (
    <div className="w-full rounded-2xl border border-border bg-surface p-4 flex flex-col">
      {" "}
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
              aria-label="Sorting settings"
              className={cn(
                "absolute right-0 mt-2",
                "w-64 max-w-[calc(100vw-2rem)]", // replaces w-65
                "rounded-2xl border border-border bg-surface/95 backdrop-blur",
                "shadow-lg",
                "p-3 space-y-3",
              )}
            >
              <div>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  {tControls("arraySize")}
                </div>
                <input
                  type="range"
                  min={10}
                  max={50}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full"
                />
                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  {size}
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
        <div className="flex-1 min-h-0 overflow-hidden flex justify-center">
          <div
            className="w-full rounded-xl overflow-hidden"
            style={{
              height: "min(520px, 100%)", // ✅ max height so 25% zoom isn't gigantic
              minHeight: "220px", // ✅ min height so 150% zoom doesn't vanish
            }}
          >
            <div
              className="h-full grid items-end gap-1"
              style={{ gridAutoFlow: "column", gridAutoColumns: "1fr" }}
            >
              {array.map((v, idx) => {
                const h = (v / max) * 100;
                const isCompare = compare?.includes(idx);
                const isSwap = swap?.includes(idx);
                const isSorted = sorted.has(idx);
                const isCursor = cursorIndex === idx;

                const isRangeEdge =
                  activeRange &&
                  (idx === activeRange[0] || idx === activeRange[1]);

                // optional: highlight full range subtly
                const isInRange =
                  activeRange && idx >= activeRange[0] && idx <= activeRange[1];

                const state = isSwap
                  ? "swap"
                  : isCompare
                    ? "compare"
                    : isCursor
                      ? "cursor"
                      : isSorted
                        ? "sorted"
                        : "unsorted";

                return (
                  <div
                    key={idx}
                    className={cn(
                      "rounded-md transition-[height,background-color,box-shadow] duration-150",
                      state === "unsorted" &&
                        "bg-slate-400/40 dark:bg-slate-500/30",
                      state === "sorted" &&
                        "bg-emerald-500 ring-2 ring-emerald-400/60",
                      state === "cursor" &&
                        "bg-sky-400/60 ring-2 ring-sky-300/40",
                      state === "compare" &&
                        "bg-amber-400 ring-2 ring-amber-300/70",
                      state === "swap" && "bg-red-500 ring-2 ring-red-400/70",

                      // range visuals (independent of state)
                      isInRange && "opacity-95",
                      isRangeEdge &&
                        "ring-1 ring-slate-500/40 dark:ring-slate-300/20",
                    )}
                    style={{ height: `${h}%` }}
                    title={`${v}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 shrink-0 flex flex-wrap gap-4 text-xs font-mono text-slate-600 dark:text-slate-400">
          <LegendItem
            color="bg-slate-400/60 dark:bg-slate-500/50"
            label={tSorting("canvas.legend.unsorted")}
          />
          <LegendItem
            color="bg-amber-400"
            label={tSorting("canvas.legend.comparing")}
          />
          <LegendItem
            color="bg-red-500"
            label={tSorting("canvas.legend.swapping")}
          />
          <LegendItem
            color="bg-emerald-500"
            label={tSorting("canvas.legend.sorted")}
          />
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-4 h-4 rounded-sm", color)} />
      <span>{label}</span>
    </div>
  );
}
