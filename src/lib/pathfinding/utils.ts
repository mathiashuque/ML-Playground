import { GridPos } from "./types";

export function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomArray(size: number, min = 5, max = 100, rng = Math.random) {
  const out: number[] = [];
  for (let i = 0; i < size; i++) {
    out.push(Math.floor(rng() * (max - min + 1)) + min);
  }
  return out;
}

export function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}


const keyOf = (p: GridPos) => `${p.r},${p.c}`;

/**
 * Creates a basic empty grid structure.
 */
export function makeEmptyGrid(rows: number, cols: number) {
  return {
    rows,
    cols,
    start: undefined as GridPos | undefined,
    goal: undefined as GridPos | undefined,
    walls: new Set<string>(),
    weights: new Map<string, number>(),
  };
}

/**
 * Randomly generates wall cells.
 * Protected keys will never become walls (e.g. start/goal).
 */
export function randomWalls(
  rows: number,
  cols: number,
  rng: () => number,
  rate: number,
  protectedKeys: Set<string>,
) {
  const walls = new Set<string>();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = `${r},${c}`;
      if (protectedKeys.has(k)) continue;
      if (rng() < rate) walls.add(k);
    }
  }

  return walls;
}

/**
 * Randomly generates weighted cells.
 * Avoids walls and protected cells.
 */
export function randomWeights(
  rows: number,
  cols: number,
  rng: () => number,
  rate: number,
  minW: number,
  maxW: number,
  protectedKeys: Set<string>,
  walls: Set<string>,
) {
  const weights = new Map<string, number>();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = `${r},${c}`;

      if (protectedKeys.has(k)) continue;
      if (walls.has(k)) continue;

      if (rng() < rate) {
        const w = Math.floor(minW + rng() * (maxW - minW + 1));
        weights.set(k, w);
      }
    }
  }

  return weights;
}

/**
 * Utility to convert pos → string key
 */
export function posKey(pos: GridPos) {
  return keyOf(pos);
}