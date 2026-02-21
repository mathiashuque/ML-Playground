import { PathfindingAlgorithm } from ".";
import type { GridPos, PathStep } from "../types";

/**
 * A* on a grid (4-neighbors), non-negative weights.
 * - If grid.weights is not provided, treats every move cost as 1.
 * - Heuristic: Manhattan distance (admissible for 4-neighbor moves with min step cost 1).
 *
 * Produces steps for: frontier, visited, current, and final path.
 */
export const astar: PathfindingAlgorithm = {
  key: "astar",
  *generate(grid) {
    const rows = grid.rows;
    const cols = grid.cols;

    const start = grid.start ?? { r: 0, c: 0 };
    const goal = grid.goal ?? { r: rows - 1, c: cols - 1 };

    const walls = grid.walls ?? new Set<string>();

    // Optional per-cell cost to ENTER that cell.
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

    function h(p: GridPos): number {
      return Math.abs(p.r - goal.r) + Math.abs(p.c - goal.c);
    }

    // parent pointers for path reconstruction
    const parent = new Map<string, string | null>();
    parent.set(startK, null);

    // gScore = best known cost from start to node
    const g = new Map<string, number>();
    g.set(startK, 0);

    // fScore = gScore + heuristic
    const f = new Map<string, number>();
    f.set(startK, h(start));

    // closed set
    const visited = new Set<string>();

    // frontier set for UI + simple "priority queue" with array scan
    const inFrontier = new Set<string>();
    const frontier: GridPos[] = [];

    function pushFrontier(p: GridPos) {
      frontier.push(p);
      inFrontier.add(keyOf(p));
    }

    function popMinF(): GridPos | null {
      if (!frontier.length) return null;

      let bestIdx = 0;
      let bestK = keyOf(frontier[0]);
      let bestF = f.get(bestK) ?? Number.POSITIVE_INFINITY;

      for (let i = 1; i < frontier.length; i++) {
        const k = keyOf(frontier[i]);
        const score = f.get(k) ?? Number.POSITIVE_INFINITY;
        if (score < bestF) {
          bestF = score;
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
      {
        line: "astar.init",
        current: start,
        node: startK,
        g: 0,
        h: h(start),
        f: f.get(startK) ?? 0,
      },
    );

    while (frontier.length) {
      yield step([], { line: "astar.loop" });
      const cur = popMinF()!;
      const curK = keyOf(cur);

      // pop from frontier, mark current
      yield step(
        [
          { type: "setCurrent", pos: cur },
          { type: "frontierRemove", pos: cur },
        ],
        {
          line: "astar.extractMin",
          current: cur,
          node: curK,
          g: g.get(curK) ?? Infinity,
          h: h(cur),
          f: f.get(curK) ?? Infinity,
        },
      );

      if (visited.has(curK)) continue;
      visited.add(curK);

      // visit/finalize
      yield step([{ type: "visit", pos: cur }], {
        line: "astar.visit",
        current: cur,
        node: curK,
        g: g.get(curK) ?? Infinity,
        h: h(cur),
        f: f.get(curK) ?? Infinity,
      });

      // goal check
      if (curK === goalK) {
        yield step([], {
          line: "astar.found",
          current: cur,
          node: curK,
          g: g.get(curK) ?? Infinity,
          h: 0,
          f: f.get(curK) ?? Infinity,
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
          line: "astar.setPath",
          node: goalK,
        });

        yield step([{ type: "done" }], { line: "astar.done" });
        return;
      }

      // expand neighbors
      yield step([], { line: "astar.expand", current: cur, node: curK });

      const curG = g.get(curK) ?? Number.POSITIVE_INFINITY;

      for (const nb of neighbors(cur)) {
        if (!inBounds(nb)) continue;

        const nbK = keyOf(nb);
        if (walls.has(nbK)) continue;
        if (visited.has(nbK)) continue;

        const tentativeG = curG + costToEnter(nb);
        const oldG = g.get(nbK);

        if (oldG === undefined || tentativeG < oldG) {
          parent.set(nbK, curK);
          g.set(nbK, tentativeG);

          const nbH = h(nb);
          const nbF = tentativeG + nbH;
          f.set(nbK, nbF);

          if (!inFrontier.has(nbK)) {
            pushFrontier(nb);
            yield step([{ type: "frontierAdd", pos: nb }], {
              line: "astar.frontierAdd",
              current: cur,
              node: nbK, // useful even if string says {to}
              from: curK,
              to: nbK,
              g: tentativeG,
              h: nbH,
              f: nbF,
            });
          }

          // Relax/update
          yield step([], {
            line: "astar.relax",
            current: cur,
            node: nbK,
            from: curK,
            to: nbK,
            g: tentativeG,
            h: nbH,
            f: nbF,
          });
        }
      }
    }

    // no path
    yield step([], { line: "astar.noPath" });
    yield step([{ type: "done" }], { line: "astar.done" });
  },
};

function keyOf(p: GridPos) {
  return `${p.r},${p.c}`;
}

function fromKey(k: string): GridPos {
  const [r, c] = k.split(",").map(Number);
  return { r, c };
}
