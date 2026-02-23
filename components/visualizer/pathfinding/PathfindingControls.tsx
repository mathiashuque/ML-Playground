"use client";

import * as React from "react";
import { cn } from "@/components/navbar/utils";
import { PlaybackControls } from "@/components/visualizer/PlaybackControls";
import { Eraser, Square, Weight, Flag, MapPin, Dices } from "lucide-react";

export type PathEditMode = "wall" | "weight" | "start" | "goal";

export function PathfindingControls({
  isPlaying,
  onReset,
  onStep,
  onStepBack,
  onPlayPause,

  onClearWalls,
  onClearWeights,
  onRandomMaze, // ✅ NEW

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
  onRandomMaze?: () => void; // ✅ NEW

  editMode?: PathEditMode;
  onEditModeChange?: (m: PathEditMode) => void;
}) {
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

  const toolBtn = cn(
    "flex items-center justify-center",
    "h-8 w-8 rounded-full",
    "border border-accent/30",
    "bg-surface hover:bg-accent/10",
    "text-slate-700 dark:text-slate-200",
    "transition-all duration-200",
    "active:scale-95",
  );

  const canEdit = !!onEditModeChange && !!editMode;

  const toolsRow =
    canEdit ? (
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

        {/* ✅ Random Maze */}
        {!!onRandomMaze && (
          <button
            type="button"
            onClick={onRandomMaze}
            className={toolBtn}
            title="Random maze"
            aria-label="Random maze"
          >
            <Dices size={16} />
          </button>
        )}

        {!!onClearWalls && (
          <button
            type="button"
            onClick={onClearWalls}
            className={toolBtn}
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
            className={toolBtn}
            title="Clear weights"
            aria-label="Clear weights"
          >
            <Eraser size={16} />
          </button>
        )}
      </div>
    ) : null;

  return (
    <PlaybackControls
      isPlaying={isPlaying}
      onStepBack={onStepBack}
      onPlayPause={onPlayPause}
      onStep={onStep}
      onReset={onReset}
      toolsRow={toolsRow}
    />
  );
}