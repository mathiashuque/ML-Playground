"use client";

import { usePathfindingRun } from "@/lib/hooks/use-pathfinding-run";
import { PathfindingPseudocode } from "@/components/visualizer/pathfinding/PathfindingPseudocode";
import { PathfindingAlgorithmInfo } from "./PathfindingAlgorithmInfo";
import { GridCanvas } from "./GridCanvas";
import { PathEditMode, PathfindingControls } from "./PathfindingControls";
import { describePathfindingStatus } from "@/lib/pathfinding/describe";
import type { GridPos } from "@/lib/pathfinding/types";
import { VisualizerShell } from "../VisualizerShell";

export function PathfindingShell({ algorithmKey }: { algorithmKey: string }) {
  return (
    <VisualizerShell
      key={algorithmKey}
      algorithmKey={algorithmKey}
      tNamespace="pathfinding"
      useRun={usePathfindingRun}
      describeStatus={describePathfindingStatus}
      AlgorithmInfo={PathfindingAlgorithmInfo}
      Pseudocode={PathfindingPseudocode}
      Canvas={GridCanvas}
      Controls={PathfindingControls}
      getInfoProps={({ algorithmKey }) => ({ algorithmKey })}
      getPseudocodeProps={({ algorithmKey, state }) => ({
        algorithmKey,
        activeLine: state.run.activeLine,
      })}
      getCanvasProps={({ state, statusText }) => {
        const handleCellClick = (pos: GridPos) => {
          switch (state.editMode) {
            case "wall":
              (state.toggleWall as (pos: GridPos) => void)?.(pos);
              break;
            case "weight":
              (state.cycleWeight as (pos: GridPos) => void)?.(pos);
              break;
            case "start":
              (state.setStart as (pos: GridPos) => void)?.(pos);
              break;
            case "goal":
              (state.setGoal as (pos: GridPos) => void)?.(pos);
              break;
            default:
              (state.toggleWall as (pos: GridPos) => void)?.(pos);
          }
        };

        return {
          rows: state.rows as number,
          cols: state.cols as number,
          setRows: state.setRows as (n: number) => void,
          setCols: state.setCols as (n: number) => void,
          speed: state.speed as number,
          setSpeed: state.setSpeed as (ms: number) => void,
          statusText,
          start: state.run.grid.start,
          goal: state.run.grid.goal,
          walls: state.run.grid.walls,
          weights: state.run.grid.weights,
          visited: state.run.highlights.visited,
          frontier: state.run.highlights.frontier,
          path: state.run.highlights.path,
          current: state.run.highlights.current,
          onCellClick: handleCellClick,
        };
      }}
      getControlsProps={({ state }) => ({
        isPlaying: state.isPlaying,
        onReset: state.reset as () => void,
        onClearWalls: state.clearWalls as () => void,
        onClearWeights: state.clearWeights as () => void,
        onRandomMaze: state.randomMaze as () => void, // ✅ NEW
        onStepBack: state.stepBack as () => void,
        onStep: state.step as () => void,
        onPlayPause: state.playPause as () => void,
        editMode: state.editMode as PathEditMode | undefined,
        onEditModeChange: state.setEditMode as (mode: PathEditMode) => void,
      })}
    />
  );
}
