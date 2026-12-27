"use client";

import { PseudocodePanel } from "@/components/visualizer/PseudocodePanel";

function mapPathfindingStepToPseudocodeLine(
  algorithmKey: string,
  step?: string,
) {
  if (!step) return undefined;

  switch (algorithmKey) {
    case "bfs": {
      const m: Record<string, string> = {
        init: "init",
        dequeue: "loop",
        expand: "neighbors",
        enqueue: "enqueue",
        visit: "loop",
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
      };
      return m[step];
    }
    case "dfs": {
      const m: Record<string, string> = {
        init: "init",
        pop: "loop",
        expand: "neighbors",
        mark: "mark",
        push: "push",
        visit: "loop",
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
      };
      return m[step];
    }
    case "dijkstra": {
      const m: Record<string, string> = {
        init: "init",
        extractMin: "extract",
        expand: "neighbors",
        frontierAdd: "relax",
        relax: "relax",
        visit: "extract",
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
      };
      return m[step];
    }
    case "astar": {
      const m: Record<string, string> = {
        init: "init",
        loop: "loop",
        extractMin: "extract",
        expand: "neighbors",
        frontierAdd: "relax",
        relax: "relax",
        visit: "extract",
        found: "done",
        setPath: "done",
        noPath: "done",
        done: "done",
      };
      return m[step];
    }
    default:
      return undefined;
  }
}

export function PathfindingPseudocode({
  algorithmKey,
  activeLine,
}: {
  algorithmKey: string;
  activeLine?: string;
}) {
  return (
    <PseudocodePanel
      basePath={`pathfinding.algorithms.${algorithmKey}`}
      activeLine={activeLine}
      mapStepToLineId={(stepId) =>
        mapPathfindingStepToPseudocodeLine(algorithmKey, stepId)
      }
    />
  );
}
