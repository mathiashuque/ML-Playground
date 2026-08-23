import type { PathRunState, PathStep, GridPos, PathAction } from "./types";
import { makeEmptyGrid, randomWalls, randomWeights, mulberry32 } from "./utils";

/**
 * Apply a single recorded step to the current run state.
 * Mirrors the structure/style of the sorting applyStep.
 */
export function applyStep(state: PathRunState, step: PathStep): PathRunState {
  const next: PathRunState = {
    grid: {
      rows: state.grid.rows,
      cols: state.grid.cols,
      start: state.grid.start ? { ...state.grid.start } : undefined,
      goal: state.grid.goal ? { ...state.grid.goal } : undefined,
      walls: new Set(state.grid.walls),
      weights: new Map(state.grid.weights),
    },
    highlights: {
      visited: new Set(state.highlights.visited),
      frontier: new Set(state.highlights.frontier),
      path: new Set(state.highlights.path),
      current: state.highlights.current
        ? { ...state.highlights.current }
        : undefined,
    },
    metrics: { ...state.metrics, steps: state.metrics.steps + 1 },
    activeLine: step.meta?.line ?? state.activeLine,
    meta: state.meta,
  };

  // allow meta-driven focus
  if (step.meta?.current) next.highlights.current = { ...step.meta.current };

  for (const action of step.actions) {
    applyAction(next, action);
  }

  return {
    ...next,
    activeLine: step.meta?.line ?? next.activeLine,
    meta: step.meta, // ✅ store meta for UI interpolation/status text
  };
}

function applyAction(state: PathRunState, action: PathAction) {
  switch (action.type) {
    case "visit": {
      const k = keyOf(action.pos);
      state.highlights.visited.add(k);
      state.metrics.visited += 1;
      break;
    }

    case "frontierAdd": {
      const k = keyOf(action.pos);
      state.highlights.frontier.add(k);
      state.metrics.frontierAdds += 1;
      break;
    }

    case "frontierRemove": {
      const k = keyOf(action.pos);
      state.highlights.frontier.delete(k);
      state.metrics.frontierRemoves += 1;
      break;
    }

    case "setCurrent":
      state.highlights.current = { ...action.pos };
      break;

    case "setPath": {
      state.highlights.path = new Set(action.path.map(keyOf));
      state.metrics.pathWrites += 1;
      break;
    }

    // Handles grid mutations during a run (most algorithms don't trigger these)
    case "setWall": {
      const k = keyOf(action.pos);
      if (action.isWall) state.grid.walls.add(k);
      else state.grid.walls.delete(k);
      break;
    }

    case "setWeight": {
      const k = keyOf(action.pos);
      if (action.weight == null || action.weight <= 1)
        state.grid.weights.delete(k);
      else state.grid.weights.set(k, action.weight);
      break;
    }

    case "setStart":
      state.grid.start = { ...action.pos };
      break;

    case "setGoal":
      state.grid.goal = { ...action.pos };
      break;

    case "done":
      state.metrics.done = true;
      // Clear "current" highlight on completion
      state.highlights.current = undefined;
      break;
  }
}

/** ----- Run creation helpers (mirrors makeArray / makeRunFromArray) ----- */

export function makeGrid(
  rows: number,
  cols: number,
  seed: number,
  opts?: {
    wallRate?: number; // 0..1
    weighted?: boolean;
    weightRate?: number; // 0..1
    minW?: number;
    maxW?: number;
  },
) {
  const rng = mulberry32(seed);

  const grid = makeEmptyGrid(rows, cols);

  // default start/goal
  grid.start = { r: 1, c: 1 };
  grid.goal = { r: rows - 2, c: cols - 2 };

  // random walls (avoid start/goal)
  const wallRate = opts?.wallRate ?? 0.18;
  grid.walls = randomWalls(
    rows,
    cols,
    rng,
    wallRate,
    new Set([keyOf(grid.start), keyOf(grid.goal)]),
  );

  // random weights (optional; useful for Dijkstra/A*)
  if (opts?.weighted) {
    const weightRate = opts?.weightRate ?? 0.15;
    const minW = opts?.minW ?? 2;
    const maxW = opts?.maxW ?? 9;
    grid.weights = randomWeights(
      rows,
      cols,
      rng,
      weightRate,
      minW,
      maxW,
      new Set([keyOf(grid.start), keyOf(grid.goal)]),
      grid.walls,
    );
  } else {
    grid.weights = new Map();
  }

  return grid;
}

export function makeRunFromGrid(grid: {
  rows: number;
  cols: number;
  start?: GridPos;
  goal?: GridPos;
  walls?: Set<string>;
  weights?: Map<string, number>;
}): PathRunState {
  return {
    grid: {
      rows: grid.rows,
      cols: grid.cols,
      start: grid.start,
      goal: grid.goal,
      walls: grid.walls ?? new Set(),
      weights: grid.weights ?? new Map(),
    },
    highlights: {
      visited: new Set(),
      frontier: new Set(),
      path: new Set(),
      current: undefined,
    },
    metrics: {
      steps: 0,
      visited: 0,
      frontierAdds: 0,
      frontierRemoves: 0,
      relaxations: 0, // used by Dijkstra/A*
      pathWrites: 0,
      done: false,
    },
    activeLine: undefined,
    meta: undefined,
  };
}

/** ----- Small helpers ----- */

export function keyOf(p: GridPos) {
  return `${p.r},${p.c}`;
}
