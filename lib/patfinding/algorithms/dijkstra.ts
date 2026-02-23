import { PathfindingAlgorithm } from ".";
import type { GridPos, PathStep } from "../types";

/**
 * Dijkstra on a grid (4-neighbors), non-negative weights.
 * - If grid.weights is not provided, treats every move cost as 1 (still valid).
 * Produces steps for: frontier, visited, current, and final path.
 */
export const dijkstra: PathfindingAlgorithm = {
  key: "dijkstra",
  *generate(grid) {
    const rows = grid.rows;
    const cols = grid.cols;

    const start = grid.start ?? { r: 0, c: 0 };
    const goal = grid.goal ?? { r: rows - 1, c: cols - 1 };

    const walls = grid.walls ?? new Set<string>();

    // Optional per-cell cost to ENTER that cell (common convention).
    // If absent, all cells cost 1 to enter.
    const weights = grid.weights as Map<string, number> | undefined;

    const startK = keyOf(start);
    const goalK = keyOf(goal);

    function step(
      actions: PathStep["actions"],
      meta?: PathStep["meta"],
    ): PathStep {
      return { actions, meta };
    }

    function inBounds(p: GridPos) {
      return p.r >= 0 && p.r < rows && p.c >= 0 && p.c < cols;
    }

    function neighbors(p: GridPos): GridPos[] {
      return [
        { r: p.r - 1, c: p.c },
        { r: p.r + 1, c: p.c },
        { r: p.r, c: p.c - 1 },
        { r: p.r, c: p.c + 1 },
      ];
    }

    function costToEnter(p: GridPos): number {
      const k = keyOf(p);
      const w = weights?.get(k);
      return Number.isFinite(w) ? (w as number) : 1;
    }

    // parent pointers for path reconstruction
    const parent = new Map<string, string | null>();
    parent.set(startK, null);

    // distances
    const dist = new Map<string, number>();
    dist.set(startK, 0);

    // visited / finalized
    const visited = new Set<string>();

    // frontier set for UI + simple "priority queue" with array scan (fine for visualizer)
    const inFrontier = new Set<string>();
    const frontier: GridPos[] = [];

    function pushFrontier(p: GridPos) {
      frontier.push(p);
      inFrontier.add(keyOf(p));
    }

    function popMin(): GridPos | null {
      if (!frontier.length) return null;

      let bestIdx = 0;
      let bestK = keyOf(frontier[0]);
      let bestD = dist.get(bestK) ?? Number.POSITIVE_INFINITY;

      for (let i = 1; i < frontier.length; i++) {
        const k = keyOf(frontier[i]);
        const d = dist.get(k) ?? Number.POSITIVE_INFINITY;
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
          bestK = k;
        }
      }

      const [best] = frontier.splice(bestIdx, 1);
      inFrontier.delete(bestK);
      return best;
    }

    // init
    pushFrontier(start);
    yield step(
      [
        { type: "setCurrent", pos: start },
        { type: "frontierAdd", pos: start },
      ],
      { line: "dijkstra.init", current: start, node: startK, dist: 0 },
    );

    while (frontier.length) {
      yield step([], { line: "dijkstra.loop" });
      const cur = popMin()!;
      const curK = keyOf(cur);

      // pop from frontier, mark current
      yield step(
        [
          { type: "setCurrent", pos: cur },
          { type: "frontierRemove", pos: cur },
        ],
        {
          line: "dijkstra.extractMin",
          current: cur,
          node: curK,
          dist: dist.get(curK) ?? Infinity,
        },
      );

      if (visited.has(curK)) continue;
      visited.add(curK);

      // visit/finalize
      yield step([{ type: "visit", pos: cur }], {
        line: "dijkstra.visit",
        current: cur,
        node: curK,
        dist: dist.get(curK) ?? Infinity,
      });

      // goal check (valid to early-exit in Dijkstra when goal is extracted-min)
      if (curK === goalK) {
        yield step([], {
          line: "dijkstra.found",
          current: cur,
          node: curK,
          dist: dist.get(curK) ?? Infinity,
        });

        // reconstruct path (start..goal)
        const path: GridPos[] = [];
        let k: string | null | undefined = goalK;

        while (k) {
          path.push(fromKey(k));
          k = parent.get(k) ?? null;
        }

        path.reverse();

        yield step([{ type: "setPath", path }], {
          line: "dijkstra.setPath",
          node: goalK,
        });

        yield step([{ type: "done" }], { line: "dijkstra.done" });
        return;
      }

      // expand neighbors
      yield step([], { line: "dijkstra.expand", current: cur, node: curK });

      const curD = dist.get(curK) ?? Number.POSITIVE_INFINITY;

      for (const nb of neighbors(cur)) {
        if (!inBounds(nb)) continue;

        const nbK = keyOf(nb);
        if (walls.has(nbK)) continue;
        if (visited.has(nbK)) continue;

        const nd = curD + costToEnter(nb);

        

        const old = dist.get(nbK);
        if (old === undefined || nd < old) {
          dist.set(nbK, nd);
          parent.set(nbK, curK);

          // Add to frontier if not already there
          if (!inFrontier.has(nbK)) {
            pushFrontier(nb);
            yield step([{ type: "frontierAdd", pos: nb }], {
              line: "dijkstra.frontierAdd",
              current: cur,
              node: nbK,
              from: curK,
              to: nbK,
              dist: nd,
            });
          }

          // Relax event (useful even if already in frontier)
          yield step([], {
            line: "dijkstra.relax",
            current: cur,
            node: nbK,
            from: curK,
            to: nbK,
            dist: nd,
          });
        }
      }
    }

    // no path
    yield step([], { line: "dijkstra.noPath" });
    yield step([{ type: "done" }], { line: "dijkstra.done" });
  },
};

function keyOf(p: GridPos) {
  return `${p.r},${p.c}`;
}

function fromKey(k: string): GridPos {
  const [r, c] = k.split(",").map(Number);
  return { r, c };
}
