"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clamp } from "@/lib/sorting/utils"; // reuse your clamp
import { GridPos, PathRunState, PathStep } from "@/lib/patfinding/types";
import { applyStep, makeGrid, makeRunFromGrid } from "@/lib/patfinding/run";
import { getPathfindingAlgorithm } from "@/lib/patfinding/algorithms";


// keep aligned with your controls component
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
  const [rows, setRows] = useState(initialRows);
  const [cols, setCols] = useState(initialCols);
  const [seed, setSeed] = useState(initialSeed);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);

  const [editMode, setEditMode] = useState<PathEditMode>("wall");

  const algorithm = useMemo(
    () => getPathfindingAlgorithm(algorithmKey),
    [algorithmKey],
  );

  const genRef = useRef<Generator<PathStep, void, void> | null>(null);
  const timerRef = useRef<number | null>(null);

  // base grid used for reset (like initialArrayRef)
  const initialGridRef = useRef(
    makeGrid(initialRows, initialCols, initialSeed, {
      wallRate: 0.18,
      weighted: algorithmKey === "dijkstra" || algorithmKey === "astar",
    }),
  );

  // history for stepBack
  const historyRef = useRef<PathRunState[]>([
    makeRunFromGrid(initialGridRef.current),
  ]);
  const cursorRef = useRef(0);

  const [run, setRun] = useState<PathRunState>(() => historyRef.current[0]);

  const stop = () => {
    setIsPlaying(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };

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

    // generator needs a snapshot
    genRef.current = algorithm.generate({
      rows: grid.rows,
      cols: grid.cols,
      start: grid.start,
      goal: grid.goal,
      walls: new Set(grid.walls),
      weights: new Map(grid.weights),
    });
  };

  // restart when algorithm changes (keep current initial grid)
  useEffect(() => {
    startNewRun(initialGridRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithmKey]);

  // rows/cols/seed => new deterministic grid
  useEffect(() => {
    const nextRows = clamp(rows, 8, 30);
    const nextCols = clamp(cols, 8, 30);

    const grid = makeGrid(nextRows, nextCols, seed, {
      wallRate: 0.18,
      weighted: algorithmKey === "dijkstra" || algorithmKey === "astar",
      weightRate: 0.15,
      minW: 2,
      maxW: 9,
    });

    startNewRun(grid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, cols, seed]);

  const stepForward = () => {
    const history = historyRef.current;
    const cursor = cursorRef.current;

    if (cursor < history.length - 1) {
      cursorRef.current = cursor + 1;
      setRun(history[cursor + 1]);
      return;
    }

    const gen = genRef.current;
    if (!gen) return;

    const { value, done } = gen.next();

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

  // --- simple editing actions (optional, but makes your Shell click handler work) ---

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

    // editor helpers (used by PathfindingShell click handler)
    toggleWall,
    cycleWeight,
    setStart,
    setGoal,
  };
}