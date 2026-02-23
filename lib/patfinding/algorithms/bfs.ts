import { PathfindingAlgorithm } from ".";
import type { GridPos, PathStep } from "../types";

/**
 * Simplest pathfinding: BFS on a grid (4-neighbors), unweighted.
 * Produces steps for: frontier, visited, current, and final path.
 */
export const bfs: PathfindingAlgorithm = {
  key: "bfs",
  *generate(grid) {
    const rows = grid.rows;
    const cols = grid.cols;

    const start = grid.start ?? { r: 0, c: 0 };
    const goal = grid.goal ?? { r: rows - 1, c: cols - 1 };

    const walls = grid.walls ?? new Set<string>();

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

    // parent pointers for path reconstruction
    const parent = new Map<string, string | null>();
    parent.set(startK, null);

    const visited = new Set<string>();
    const q: GridPos[] = [];

    // init
    q.push(start);
    yield step(
      [
        { type: "setCurrent", pos: start },
        { type: "frontierAdd", pos: start },
      ],
      { line: "bfs.init", current: start, node: startK },
    );

    while (q.length) {
      yield step([], { line: "bfs.loop" });
      const cur = q.shift()!;
      const curK = keyOf(cur);

      // pop from frontier, mark current
      yield step(
        [
          { type: "setCurrent", pos: cur },
          { type: "frontierRemove", pos: cur },
        ],
        { line: "bfs.dequeue", current: cur, node: curK },
      );

      if (visited.has(curK)) continue;
      visited.add(curK);

      // visit
      yield step([{ type: "visit", pos: cur }], {
        line: "bfs.visit",
        current: cur,
        node: curK,
      });

      // goal check
      if (curK === goalK) {
        yield step([], { line: "bfs.found", current: cur, node: curK });

        // reconstruct path (start..goal)
        const path: GridPos[] = [];
        let k: string | null | undefined = goalK;

        while (k) {
          path.push(fromKey(k));
          k = parent.get(k) ?? null;
        }

        path.reverse();

        yield step([{ type: "setPath", path }], {
          line: "bfs.setPath",
          node: goalK,
        });

        yield step([{ type: "done" }], { line: "bfs.done" });
        return;
      }

      // expand neighbors
      yield step([], { line: "bfs.expand", current: cur, node: curK });

      for (const nb of neighbors(cur)) {
        if (!inBounds(nb)) continue;

        const nbK = keyOf(nb);
        if (walls.has(nbK)) continue;
        if (parent.has(nbK)) continue; // discovered already

        // NEW: mark/discover neighbor (parent pointer)
        yield step([], {
          line: "bfs.mark",
          current: cur,
          node: nbK,
          from: curK,
          to: nbK,
        });

        parent.set(nbK, curK);
        q.push(nb);

        yield step([{ type: "frontierAdd", pos: nb }], {
          line: "bfs.enqueue",
          current: cur,
          node: nbK,
          from: curK,
          to: nbK,
        });
      }
    }

    // no path
    yield step([], { line: "bfs.noPath" });
    yield step([{ type: "done" }], { line: "bfs.done" });
  },
};

function keyOf(p: GridPos) {
  return `${p.r},${p.c}`;
}

function fromKey(k: string): GridPos {
  const [r, c] = k.split(",").map(Number);
  return { r, c };
}
