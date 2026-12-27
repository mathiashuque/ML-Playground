"use client";

import { useEffect, useRef, useState } from "react";
import { Settings } from "lucide-react";
import { cn } from "@/lib/cn";
import { useTranslator } from "@/i18n/translator-context";

export function GraphSettingsPopover({
  nodeCount,
  setNodeCount,
  speed,
  setSpeed,
}: {
  speed: number;
  setSpeed: (ms: number) => void;
  nodeCount: number;
  setNodeCount: (n: number) => void;
}) {
  const tControls = useTranslator("graph.controls");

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

  return (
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
          aria-label="Graph settings"
          className={cn(
            "absolute right-0 mt-2 z-50",
            "w-72 max-w-[calc(100vw-2rem)]",
            "bg-surface",
            "border border-border",
            "p-3 space-y-4",
          )}
        >
          <div>
            <div className="text-xs font-mono text-muted-foreground">
              {tControls("nodeCount")}
            </div>
            <input
              type="range"
              min={5}
              max={15}
              value={nodeCount}
              onChange={(e) => setNodeCount(Number(e.target.value))}
              className="w-full"
            />
            <div className="text-[11px] font-mono text-muted-foreground">
              {nodeCount}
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
  );
}
