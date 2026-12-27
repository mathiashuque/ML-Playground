import type { PathStep } from "../types";

export type PathfindingAlgorithm = {
  key: string;
  generate: (grid: {
    rows: number;
    cols: number;
    start?: { r: number; c: number };
    goal?: { r: number; c: number };
    walls: Set<string>;
    weights: Map<string, number>;
  }) => Generator<PathStep, void, void>;
};

import { bfs } from "./bfs";
import { dfs } from "./dfs";
import { dijkstra } from "./dijkstra";
import { astar } from "./AStar";

const ALL = [bfs, dfs, dijkstra, astar];

export function getPathfindingAlgorithm(key: string) {
  return ALL.find((a) => a.key === key) ?? bfs;
}
