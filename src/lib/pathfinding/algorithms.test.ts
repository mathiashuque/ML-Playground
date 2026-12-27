import { describe, expect, it } from "vitest";
import { getPathfindingAlgorithm } from "@/lib/pathfinding/algorithms";
import { applyStep, keyOf, makeGrid, makeRunFromGrid } from "@/lib/pathfinding/run";

type Grid = ReturnType<typeof makeGrid>;

const KEYS = ["bfs", "dfs", "dijkstra", "astar"];
const isWeighted = (key: string) => key === "dijkstra" || key === "astar";
const seededGrid = (key: string) => makeGrid(10, 10, 1337, { weighted: isWeighted(key) });

function run(key: string, grid: Grid) {
  const steps = [...getPathfindingAlgorithm(key).generate(grid)];
  const state = steps.reduce(applyStep, makeRunFromGrid(grid));
  return { steps, state };
}

/** Independent reference: cell count of the shortest unweighted path. */
function shortestCellCount(grid: Grid) {
  const goal = keyOf(grid.goal!);
  const seen = new Set([keyOf(grid.start!)]);
  let layer = [grid.start!];
  for (let count = 1; layer.length > 0; count++) {
    const next: typeof layer = [];
    for (const { r, c } of layer) {
      if (keyOf({ r, c }) === goal) return count;
      for (const pos of [
        { r: r + 1, c },
        { r: r - 1, c },
        { r, c: c + 1 },
        { r, c: c - 1 },
      ]) {
        const key = keyOf(pos);
        const inside = pos.r >= 0 && pos.c >= 0 && pos.r < grid.rows && pos.c < grid.cols;
        if (!inside || grid.walls.has(key) || seen.has(key)) continue;
        seen.add(key);
        next.push(pos);
      }
    }
    layer = next;
  }
  return 0;
}

/** Cost of entering every path cell except the start. */
function pathCost(key: string, grid: Grid) {
  const { state } = run(key, grid);
  return [...state.highlights.path]
    .filter((cell) => cell !== keyOf(grid.start!))
    .reduce((sum, cell) => sum + (grid.weights.get(cell) ?? 1), 0);
}

describe.each(KEYS)("%s", (key) => {
  it("emits the recorded steps", () => {
    const { steps } = run(key, seededGrid(key));
    expect(steps.map((step) => JSON.stringify(step))).toMatchSnapshot();
  });

  it("reaches the goal from the start", () => {
    const grid = seededGrid(key);
    const { path } = run(key, grid).state.highlights;
    expect(path.has(keyOf(grid.start!))).toBe(true);
    expect(path.has(keyOf(grid.goal!))).toBe(true);
  });

  it("reports no path when the goal is walled off", () => {
    const grid = makeGrid(10, 10, 1337, { wallRate: 0 });
    const { r, c } = grid.goal!;
    grid.walls = new Set([`${r - 1},${c}`, `${r + 1},${c}`, `${r},${c - 1}`, `${r},${c + 1}`]);
    const { steps, state } = run(key, grid);
    expect(state.highlights.path.size).toBe(0);
    expect(steps.some((step) => step.meta?.line.endsWith("noPath"))).toBe(true);
  });
});

describe("optimal paths", () => {
  it("bfs finds the fewest cells", () => {
    const grid = seededGrid("bfs");
    expect(run("bfs", grid).state.highlights.path.size).toBe(shortestCellCount(grid));
  });

  it.each([1337, 1, 2, 3, 4, 5])("a* costs the same as dijkstra (seed %i)", (seed) => {
    const grid = makeGrid(10, 10, seed, { weighted: true, wallRate: 0.1 });
    expect(pathCost("astar", grid)).toBe(pathCost("dijkstra", grid));
  });
});
