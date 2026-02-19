"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";

export function SortingControls({
  size,
  setSize,
  speed,
  setSpeed,
  isPlaying,
  onShuffle,
  onReset,
  onStep,
  onPlayPause,
}: {
  size: number;
  setSize: (n: number) => void;
  speed: number;
  setSpeed: (ms: number) => void;
  isPlaying: boolean;
  onShuffle: () => void;
  onReset: () => void;
  onStep: () => void;
  onPlayPause: () => void;
}) {
  const t = useTranslations("sorting.controls");

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 space-y-4">
      <div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {t("arraySize")}
        </div>
        <input
          type="range"
          min={10}
          max={120}
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          className="w-full"
        />
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {size}
        </div>
      </div>

      <div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {t("speed")}
        </div>
        <input
          type="range"
          min={10}
          max={1000}
          step={10}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full"
        />
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {speed}ms
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onShuffle}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-mono transition-colors",
            "border border-accent/30 bg-surface hover:bg-accent/10 text-slate-700 dark:text-slate-200",
          )}
        >
          {t("shuffle")}
        </button>

        <button
          type="button"
          onClick={onReset}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-mono transition-colors",
            "border border-accent/30 bg-surface hover:bg-accent/10 text-slate-700 dark:text-slate-200",
          )}
        >
          {t("reset")}
        </button>

        <button
          type="button"
          onClick={onStep}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-mono transition-colors",
            "border border-accent/30 bg-surface hover:bg-accent/10 text-slate-700 dark:text-slate-200",
          )}
        >
          {t("step")}
        </button>

        <button
          type="button"
          onClick={onPlayPause}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-mono transition-colors",
            "border border-accent/30 bg-accent/10 hover:bg-accent/15 text-accent",
          )}
        >
          {isPlaying ? t("pause") : t("play")}
        </button>
      </div>
    </div>
  );
}
