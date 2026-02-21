"use client";

import { cn } from "@/components/navbar/utils";
import {
  RotateCcw,
  StepForward,
  StepBack,
  Play,
  Pause,
  Wand2,
} from "lucide-react";

export function GraphControls({
  isPlaying,
  onGenerate,
  onReset,
  onStep,
  onStepBack,
  onPlayPause,
}: {
  isPlaying: boolean;
  onGenerate: () => void; // generate new random graph
  onReset: () => void; // reset algorithm state
  onStep: () => void; // step forward
  onStepBack: () => void; // step backward
  onPlayPause: () => void; // toggle autoplay
}) {
  const controlBtn = cn(
    "flex items-center justify-center",
    "h-8 w-8 rounded-full",
    "border border-accent/30",
    "bg-surface hover:bg-accent/10",
    "text-slate-700 dark:text-slate-200",
    "transition-all duration-200",
    "active:scale-95",
  );

  return (
    <div className="w-full rounded-xl border border-border bg-surface p-2 shrink-0">
      <div className="flex items-center justify-center gap-2">
        {/* Generate graph */}
        <button type="button" onClick={onGenerate} className={controlBtn}>
          <Wand2 size={16} />
        </button>

        {/* Step back */}
        <button type="button" onClick={onStepBack} className={controlBtn}>
          <StepBack size={16} />
        </button>

        {/* Play / Pause */}
        <button
          type="button"
          onClick={onPlayPause}
          className={cn(
            "flex items-center justify-center",
            "h-10 w-10 rounded-full",
            "transition-all duration-200",
            "shadow-md hover:scale-105 active:scale-95",
            isPlaying
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-accent text-white hover:bg-accent/90",
          )}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>

        {/* Step forward */}
        <button type="button" onClick={onStep} className={controlBtn}>
          <StepForward size={16} />
        </button>

        {/* Reset */}
        <button type="button" onClick={onReset} className={controlBtn}>
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  );
}
