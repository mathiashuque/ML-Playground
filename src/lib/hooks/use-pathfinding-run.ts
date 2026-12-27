"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clamp } from "@/lib/sorting/utils";
import { GridPos, PathRunState, PathStep } from "@/lib/pathfinding/types";
import { applyStep, makeGrid, makeRunFromGrid } from "@/lib/pathfinding/run";
import { getPathfindingAlgorithm } from "@/lib/pathfinding/algorithms";

// Keep aligned with the controls component
export type PathEditMode = "wall" | "weight" | "start" | "goal";

type UsePathfindingRunArgs = {
  algorithmKey: string;
  initialRows?: number;
  initialCols?: number;
  initialSeed?: number;
  initialSpeed?: number;
};

export function usePathfindingRun({
  algorithmKey,
  initialRows = 10,
  initialCols = 10,
  initialSeed = 1337,
  initialSpeed = 60,
}: UsePathfindingRunArgs) {
  const [rows, setRowsState] = useState(initialRows);
  const [cols, setColsState] = useState(initialCols);
  const [seed, setSeedState] = useState(initialSeed);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);

  const [editMode, setEditMode] = useState<PathEditMode>("wall");

  const algorithm = useMemo(
    () => getPathfindingAlgorithm(algorithmKey),
    [algorithmKey],
  );

  const genRef = useRef<Generator<PathStep, void, void> | null>(null);
  const timerRef = useRef<number | null>(null);

  // keeps deterministic seed but allows bumping per randomize click
  const seedRef = useRef(initialSeed);

  // base grid used for reset (like initialArrayRef)
  const [initialGrid] = useState(() =>
    makeGrid(initialRows, initialCols, initialSeed, {
      wallRate: 0.18,
      weighted: algorithmKey === "dijkstra" || algorithmKey === "astar",
    }),
  );
  const [initialRun] = useState(() => makeRunFromGrid(initialGrid));
  const initialGridRef = useRef(initialGrid);
  const historyRef = useRef<PathRunState[]>([initialRun]);
  const cursorRef = useRef(0);

  const [run, setRun] = useState<PathRunState>(initialRun);

  const stop = () => {
    setIsPlaying(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

  // The generator gets its own copy, so later grid edits cannot reach a running search.
  const generateFrom = (grid: ReturnType<typeof makeGrid>) =>
    algorithm.generate({
      rows: grid.rows,
      cols: grid.cols,
      start: grid.start,
      goal: grid.goal,
      walls: new Set(grid.walls),
      weights: new Map(grid.weights),
    });

  const startNewRun = (grid: ReturnType<typeof makeGrid>) => {
    stop();

    initialGridRef.current = {
      ...grid,
      start: grid.start ? { ...grid.start } : undefined,
      goal: grid.goal ? { ...grid.goal } : undefined,
      walls: new Set(grid.walls),
      weights: new Map(grid.weights),
    };

    const initial = makeRunFromGrid(initialGridRef.current);

    historyRef.current = [initial];
    cursorRef.current = 0;
    setRun(initial);

    genRef.current = generateFrom(grid);
  };

  const makeCurrentGrid = (
    nextRows: number,
    nextCols: number,
    nextSeed: number,
  ) =>
    makeGrid(clamp(nextRows, 8, 30), clamp(nextCols, 8, 30), nextSeed, {
      wallRate: 0.18,
      weighted: algorithmKey === "dijkstra" || algorithmKey === "astar",
      weightRate: 0.15,
      minW: 2,
      maxW: 9,
    });

  const setRows = (nextRows: number) => {
    setRowsState(nextRows);
    startNewRun(makeCurrentGrid(nextRows, cols, seed));
  };

  const setCols = (nextCols: number) => {
    setColsState(nextCols);
    startNewRun(makeCurrentGrid(rows, nextCols, seed));
  };

  const setSeed = (nextSeed: number) => {
    seedRef.current = nextSeed;
    setSeedState(nextSeed);
    startNewRun(makeCurrentGrid(rows, cols, nextSeed));
  };

  const stepForward = () => {
    const history = historyRef.current;
    const cursor = cursorRef.current;

    if (cursor < history.length - 1) {
      cursorRef.current = cursor + 1;
      setRun(history[cursor + 1]);
      return;
    }

    // Created on demand, so Play and Step work before any reset or edit.
    genRef.current ??= generateFrom(initialGridRef.current);

    const { value, done } = genRef.current.next();

    if (value) {
      const current = history[history.length - 1];
      const next = applyStep(current, value);

      historyRef.current = [...history, next];
      cursorRef.current = historyRef.current.length - 1;
      setRun(next);
    }

    if (done) stop();
  };

  const stepBack = () => {
    stop();
    const cursor = cursorRef.current;
    if (cursor <= 0) return;

    cursorRef.current = cursor - 1;
    setRun(historyRef.current[cursor - 1]);
  };

  const reset = () => startNewRun(initialGridRef.current);

  const clearWalls = () => {
    stop();
    const g = initialGridRef.current;
    const next = {
      ...g,
      walls: new Set<string>(),
    };
    startNewRun(next);
  };

  const clearWeights = () => {
    stop();
    const g = initialGridRef.current;
    const next = {
      ...g,
      weights: new Map<string, number>(),
    };
    startNewRun(next);
  };

  // --- Maze generation (perfect maze via randomized DFS) ---

  // Deterministic RNG based on the current seed.
  const makeRng = (s: number) => {
    // Mulberry32
    let t = s >>> 0;
    return () => {
      t += 0x6d2b79f5;
      let x = Math.imul(t ^ (t >>> 15), 1 | t);
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  };

  const randomMaze = () => {
    stop();
    const g = initialGridRef.current;

    const R = g.rows;
    const C = g.cols;

    // We build a maze on a grid where walls occupy even/odd structure.
    // Keep it simple: start with everything walled, then carve corridors.
    const walls = new Set<string>();
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        walls.add(`${r},${c}`);
      }
    }

    // bump seed so every click produces a new maze
    seedRef.current = (seedRef.current + 1) >>> 0;
    setSeedState(seedRef.current);

    const rng = makeRng(seedRef.current);

    // Maze "cells" live on odd coordinates; works for small/even grids too.
    const isCell = (r: number, c: number) => r % 2 === 1 && c % 2 === 1;

    const inBounds = (r: number, c: number) =>
      r >= 0 && r < R && c >= 0 && c < C;

    // Carve function: remove from walls => corridor
    const carve = (r: number, c: number) => {
      walls.delete(`${r},${c}`);
    };

    // Pick a starting cell for DFS
    const startCell: GridPos = (() => {
      // try to use existing start if it's on an odd cell; otherwise pick first odd cell
      if (g.start && isCell(g.start.r, g.start.c)) return { ...g.start };
      for (let r = 1; r < R; r += 2) {
        for (let c = 1; c < C; c += 2) return { r, c };
      }
      // fallback: if no odd cell exists (very tiny grids), just open everything
      return { r: 0, c: 0 };
    })();

    // If no odd cells exist, just make a sparse random-wall map as fallback
    const hasOddCells = (() => {
      for (let r = 1; r < R; r += 2) for (let c = 1; c < C; c += 2) return true;
      return false;
    })();

    if (!hasOddCells) {
      // fallback: random noise walls
      walls.clear();
      const density = 0.25;
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          const k = `${r},${c}`;
          if (rng() < density) walls.add(k);
        }
      }
    } else {
      // DFS perfect maze carve
      const visitedCells = new Set<string>();
      const stack: GridPos[] = [];

      const key = (p: GridPos) => `${p.r},${p.c}`;
      const neighbors = (p: GridPos) => {
        // neighbors are 2 steps away (up/down/left/right)
        const dirs = [
          { dr: -2, dc: 0 },
          { dr: 2, dc: 0 },
          { dr: 0, dc: -2 },
          { dr: 0, dc: 2 },
        ];

        // shuffle dirs
        for (let i = dirs.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
        }

        const out: { n: GridPos; between: GridPos }[] = [];
        for (const d of dirs) {
          const nr = p.r + d.dr;
          const nc = p.c + d.dc;
          if (!inBounds(nr, nc) || !isCell(nr, nc)) continue;

          const br = p.r + d.dr / 2; // wall between
          const bc = p.c + d.dc / 2;

          out.push({ n: { r: nr, c: nc }, between: { r: br, c: bc } });
        }
        return out;
      };

      // init
      carve(startCell.r, startCell.c);
      visitedCells.add(key(startCell));
      stack.push(startCell);

      while (stack.length) {
        const cur = stack[stack.length - 1];
        const nbs = neighbors(cur).filter(({ n }) => !visitedCells.has(key(n)));

        if (nbs.length === 0) {
          stack.pop();
          continue;
        }

        const pick = nbs[0];
        // carve corridor through the wall between
        carve(pick.between.r, pick.between.c);
        carve(pick.n.r, pick.n.c);

        visitedCells.add(key(pick.n));
        stack.push(pick.n);
      }

      // Optional: open a border entrance/exit (nice UX)
      // We'll just ensure at least some perimeter openings exist
      // (keeps the maze from looking like a solid box in some sizes)
      carve(0, 1 < C ? 1 : 0);
      carve(R - 1, C - 2 >= 0 ? C - 2 : C - 1);
    }

    // Ensure start/goal exist and are not walls
    const pickOpenCell = (): GridPos => {
      // try random picks then fallback scan
      for (let tries = 0; tries < 200; tries++) {
        const r = Math.floor(rng() * R);
        const c = Math.floor(rng() * C);
        if (!walls.has(`${r},${c}`)) return { r, c };
      }
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          if (!walls.has(`${r},${c}`)) return { r, c };
        }
      }
      return { r: 0, c: 0 };
    };

    const nextStart = g.start ? { ...g.start } : pickOpenCell();
    const nextGoal = g.goal ? { ...g.goal } : pickOpenCell();

    walls.delete(`${nextStart.r},${nextStart.c}`);
    walls.delete(`${nextGoal.r},${nextGoal.c}`);

    // If start and goal accidentally collide, move goal
    if (nextStart.r === nextGoal.r && nextStart.c === nextGoal.c) {
      const other = pickOpenCell();
      nextGoal.r = other.r;
      nextGoal.c = other.c;
      walls.delete(`${nextGoal.r},${nextGoal.c}`);
    }

    // Maze usually doesn't want weights
    const nextWeights =
      algorithmKey === "dijkstra" || algorithmKey === "astar"
        ? new Map(g.weights)
        : new Map<string, number>();

    startNewRun({
      ...g,
      start: nextStart,
      goal: nextGoal,
      walls,
      weights: nextWeights,
    });
  };

  // --- Grid editing actions used by the Shell click handler ---

  const toggleWall = (pos: GridPos) => {
    stop();
    const g = initialGridRef.current;

    const k = `${pos.r},${pos.c}`;
    const startK = g.start ? `${g.start.r},${g.start.c}` : "";
    const goalK = g.goal ? `${g.goal.r},${g.goal.c}` : "";

    if (k === startK || k === goalK) return;

    const walls = new Set(g.walls);
    if (walls.has(k)) walls.delete(k);
    else walls.add(k);

    startNewRun({ ...g, walls });
  };

  const cycleWeight = (pos: GridPos) => {
    stop();
    const g = initialGridRef.current;
    const k = `${pos.r},${pos.c}`;
    if (g.walls.has(k)) return;

    const weights = new Map(g.weights);
    const cur = weights.get(k) ?? 1;
    const next = cur >= 9 ? 1 : cur + 1;

    if (next <= 1) weights.delete(k);
    else weights.set(k, next);

    startNewRun({ ...g, weights });
  };

  const setStart = (pos: GridPos) => {
    stop();
    const g = initialGridRef.current;
    const k = `${pos.r},${pos.c}`;
    if (g.walls.has(k)) return;
    startNewRun({ ...g, start: { ...pos } });
  };

  const setGoal = (pos: GridPos) => {
    stop();
    const g = initialGridRef.current;
    const k = `${pos.r},${pos.c}`;
    if (g.walls.has(k)) return;
    startNewRun({ ...g, goal: { ...pos } });
  };

  const step = () => {
    stop();
    stepForward();
  };

  const playPause = () => setIsPlaying((p) => !p);

  // playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }

    timerRef.current = window.setInterval(() => {
      stepForward();
    }, speed);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed]);

  return {
    // state
    run,
    rows,
    cols,
    seed,
    speed,
    isPlaying,
    editMode,

    // setters
    setRows,
    setCols,
    setSeed,
    setSpeed,
    setEditMode,

    // actions
    reset,
    clearWalls,
    clearWeights,
    step,
    stepBack,
    playPause,
    stop,
    randomMaze,

    // editor helpers (used by PathfindingShell click handler)
    toggleWall,
    cycleWeight,
    setStart,
    setGoal,
  };
}
