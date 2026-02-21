"use client";

import { cn } from "@/components/navbar/utils";
import {
  RotateCcw,
  StepForward,
  StepBack,
  Play,
  Pause,
  Eraser,
  Square,
  Weight,
  Flag,
  MapPin,
} from "lucide-react";

export type PathEditMode = "wall" | "weight" | "start" | "goal";

export function PathfindingControls({
  isPlaying,
  onReset,
  onStep,
  onStepBack,
  onPlayPause,

  onClearWalls,
  onClearWeights,

  editMode,
  onEditModeChange,
}: {
  isPlaying: boolean;
  onReset: () => void;
  onStep: () => void;
  onStepBack: () => void;
  onPlayPause: () => void;

  onClearWalls?: () => void;
  onClearWeights?: () => void;

  editMode?: PathEditMode;
  onEditModeChange?: (m: PathEditMode) => void;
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

  const toggleBtn = (active: boolean) =>
    cn(
      "flex items-center justify-center",
      "h-8 w-8 rounded-full",
      "border",
      "transition-all duration-200",
      "active:scale-95",
      active
        ? "bg-accent text-white border-accent/60"
        : "bg-surface hover:bg-accent/10 border-accent/30 text-slate-700 dark:text-slate-200",
    );

  const canEdit = !!onEditModeChange && !!editMode;

  return (
    <div className="w-full rounded-xl border border-border bg-surface p-2 shrink-0 space-y-2">
      {/* Playback row (matches SortingControls vibe) */}
      <div className="flex items-center justify-center gap-2">
        <button type="button" onClick={onStepBack} className={controlBtn}>
          <StepBack size={16} />
        </button>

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

        <button type="button" onClick={onStep} className={controlBtn}>
          <StepForward size={16} />
        </button>

        <button type="button" onClick={onReset} className={controlBtn}>
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Edit tools (optional; wire later) */}
      {canEdit && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            className={toggleBtn(editMode === "wall")}
            onClick={() => onEditModeChange?.("wall")}
            title="Draw walls"
            aria-label="Draw walls"
          >
            <Square size={16} />
          </button>

          <button
            type="button"
            className={toggleBtn(editMode === "weight")}
            onClick={() => onEditModeChange?.("weight")}
            title="Set weights"
            aria-label="Set weights"
          >
            <Weight size={16} />
          </button>

          <button
            type="button"
            className={toggleBtn(editMode === "start")}
            onClick={() => onEditModeChange?.("start")}
            title="Place start"
            aria-label="Place start"
          >
            <MapPin size={16} />
          </button>

          <button
            type="button"
            className={toggleBtn(editMode === "goal")}
            onClick={() => onEditModeChange?.("goal")}
            title="Place goal"
            aria-label="Place goal"
          >
            <Flag size={16} />
          </button>

          {!!onClearWalls && (
            <button
              type="button"
              onClick={onClearWalls}
              className={controlBtn}
              title="Clear walls"
              aria-label="Clear walls"
            >
              <Eraser size={16} />
            </button>
          )}

          {!!onClearWeights && (
            <button
              type="button"
              onClick={onClearWeights}
              className={controlBtn}
              title="Clear weights"
              aria-label="Clear weights"
            >
              <Eraser size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}