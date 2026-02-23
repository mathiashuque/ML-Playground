"use client";

import * as React from "react";
import { cn } from "@/components/navbar/utils";
import { RotateCcw, StepForward, StepBack, Play, Pause } from "lucide-react";

type IconType = React.ElementType;

export type ControlAction = {
  key: string;
  onClick: () => void;
  icon: IconType;
  size?: number;
  title?: string;
  ariaLabel?: string;
  variant?: "small" | "toggle";
  /** for toggle buttons (optional) */
  active?: boolean;
};

export function PlaybackControls({
  isPlaying,
  onStepBack,
  onStep,
  onPlayPause,
  onReset,
  /** Optional extra small buttons shown before StepBack */
  leading = [],
  /** Optional extra small buttons shown after Reset */
  trailing = [],
  /** Optional second row (e.g. edit tools) */
  toolsRow,
}: {
  isPlaying: boolean;
  onStepBack: () => void;
  onStep: () => void;
  onPlayPause: () => void;
  onReset: () => void;

  leading?: ControlAction[];
  trailing?: ControlAction[];
  toolsRow?: React.ReactNode;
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

  const playBtn = (playing: boolean) =>
    cn(
      "flex items-center justify-center",
      "h-10 w-10 rounded-full",
      "transition-all duration-200",
      "shadow-md hover:scale-105 active:scale-95",
      playing
        ? "bg-red-500 text-white hover:bg-red-600"
        : "bg-accent text-white hover:bg-accent/90",
    );

  const renderSmall = (a: ControlAction) => {
    const Icon = a.icon;
    const size = a.size ?? 16;
    return (
      <button
        key={a.key}
        type="button"
        onClick={a.onClick}
        className={controlBtn}
        title={a.title}
        aria-label={a.ariaLabel ?? a.title}
      >
        <Icon size={size} />
      </button>
    );
  };

  return (
    <div
      className={cn(
        "w-full rounded-xl border border-border bg-surface p-2 shrink-0",
        toolsRow ? "space-y-2" : false,
      )}
    >
      <div className="flex items-center justify-center gap-2">
        {leading.map(renderSmall)}

        <button
          type="button"
          onClick={onStepBack}
          className={controlBtn}
          aria-label="Step back"
        >
          <StepBack size={16} />
        </button>

        <button
          type="button"
          onClick={onPlayPause}
          className={playBtn(isPlaying)}
          aria-label="Play / Pause"
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>

        <button
          type="button"
          onClick={onStep}
          className={controlBtn}
          aria-label="Step forward"
        >
          <StepForward size={16} />
        </button>

        <button
          type="button"
          onClick={onReset}
          className={controlBtn}
          aria-label="Reset"
        >
          <RotateCcw size={16} />
        </button>

        {trailing.map(renderSmall)}
      </div>

      {toolsRow}
    </div>
  );
}
