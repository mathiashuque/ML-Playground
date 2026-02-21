"use client";

import { useTranslations } from "next-intl";
import { PathfindingPseudocode } from "@/components/visualizer/pathfinding/PathfindingPseudocode";

import { usePathfindingRun } from "@/hooks/usePathfindingRun";
import { PathfindingControls } from "./PathfindingControls";
import { PathfindingAlgorithmInfo } from "./PathfindingAlgorithmInfo";
import { describePathfindingStatus } from "@/lib/patfinding/describe";
import { GridPos } from "@/lib/patfinding/types";
import { GridCanvas } from "./GridPathfinding";

export function PathfindingShell({ algorithmKey }: { algorithmKey: string }) {
  const t = useTranslations("pathfinding");

  const {
    run,
    rows,
    cols,
    speed,
    isPlaying,

    setRows,
    setCols,
    setSpeed,

    reset,
    clearWalls,
    clearWeights,
    step,
    stepBack,
    playPause,

    // optional editing hooks (wire later if you want)
    toggleWall,
    cycleWeight,
    setStart,
    setGoal,

    editMode,
    setEditMode,
  } = usePathfindingRun({ algorithmKey });

  const statusText = describePathfindingStatus(t, algorithmKey, run);

  // If you want to interpret clicks later: wall drawing / start / goal / weight
  const handleCellClick = (pos: GridPos) => {
    // keep this minimal for now; you can expand later
    switch (editMode) {
      case "wall":
        toggleWall?.(pos);
        break;
      case "weight":
        cycleWeight?.(pos);
        break;
      case "start":
        setStart?.(pos);
        break;
      case "goal":
        setGoal?.(pos);
        break;
      default:
        toggleWall?.(pos);
    }
  };

  return (
    <div className="space-y-4">
      <PathfindingAlgorithmInfo algorithmKey={algorithmKey} />

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-4">
        {/* Left: pseudocode */}
        <div className="min-h-0 flex">
          <PathfindingPseudocode
            algorithmKey={algorithmKey}
            activeLine={run.activeLine}
          />
        </div>

        {/* Right: grid + controls */}
        <div className="rounded-2xl border border-border bg-surface p-2 min-w-0 min-h-0 flex flex-col gap-1 overflow-auto">
          <GridCanvas
            rows={rows}
            cols={cols}
            setRows={setRows}
            setCols={setCols}
            speed={speed}
            setSpeed={setSpeed}
            statusText={statusText}
            start={run.grid.start}
            goal={run.grid.goal}
            walls={run.grid.walls}
            weights={run.grid.weights}
            visited={run.highlights.visited}
            frontier={run.highlights.frontier}
            path={run.highlights.path}
            current={run.highlights.current}
            onCellClick={handleCellClick}
          />

          <div className="shrink-0">
            <PathfindingControls
              isPlaying={isPlaying}
              onReset={reset}
              onClearWalls={clearWalls}
              onClearWeights={clearWeights}
              onStepBack={stepBack}
              onStep={step}
              onPlayPause={playPause}
              editMode={editMode}
              onEditModeChange={setEditMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
