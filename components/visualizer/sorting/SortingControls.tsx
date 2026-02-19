"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";
import {
  Shuffle,
  RotateCcw,
  StepForward,
  StepBack,
  Play,
  Pause,
} from "lucide-react";

export function SortingControls({
  size,
  setSize,
  speed,
  setSpeed,
  isPlaying,
  onShuffle,
  onReset,
  onStep,
  onStepBack,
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
  onStepBack: () => void;
  onPlayPause: () => void;
}) {
  const t = useTranslations("sorting.controls");

  const controlBtn = cn(
    "flex items-center justify-center",
    "h-10 w-10 rounded-full",
    "border border-accent/30",
    "bg-surface hover:bg-accent/10",
    "text-slate-700 dark:text-slate-200",
    "transition-all duration-200",
    "active:scale-95",
  );

  const playBtn = cn(
    "flex items-center justify-center",
    "h-12 w-12 rounded-full",
    "bg-accent text-white",
    "shadow-md hover:scale-105",
    "transition-all duration-200",
    "active:scale-95",
  );

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 space-y-4">
      <div>
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {t("arraySize")}
        </div>
        <input
          type="range"
          min={10}
          max={100}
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
          max={1500}
          step={10}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full"
        />
        <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {speed}ms
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 pt-2">
        <button type="button" onClick={onShuffle} className={controlBtn}>
          <Shuffle size={18} />
        </button>

        <button type="button" onClick={onStepBack} className={controlBtn}>
          <StepBack size={18} />
        </button>

        <button
          type="button"
          onClick={onPlayPause}
          className={cn(
            "flex items-center justify-center",
            "h-12 w-12 rounded-full",
            "transition-all duration-200",
            "shadow-md hover:scale-105 active:scale-95",
            isPlaying
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-accent text-white hover:bg-accent/90",
          )}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>

        <button type="button" onClick={onStep} className={controlBtn}>
          <StepForward size={18} />
        </button>

        <button type="button" onClick={onReset} className={controlBtn}>
          <RotateCcw size={18} />
        </button>
      </div>
    </div>
  );
}
