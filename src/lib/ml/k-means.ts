import { createSeededRandom, shuffle } from "./random";
import type { Point2D } from "./point";
import { euclideanDistance } from "./point";
import { pickRandomIndex } from "./datasets";

/**
 * Small, readable Lloyd's-algorithm (standard) K-Means restricted to the 2D
 * points every demo dataset already has. Educational scope only — see
 * `docs/decisions/0002-educational-ml-implementations.md`: no mini-batch, no
 * k-d tree acceleration, no automatic choice of `k`.
 *
 * K-Means is unsupervised: it never looks at `LabeledPoint2D.label`. Callers
 * pass plain `Point2D`s (or strip the label themselves) — see
 * `k-means-dataset.ts` for how the demo does this for its labeled preset
 * generators.
 */

export type InitMethod = "random" | "kmeans++";

/** Lloyd's algorithm never guarantees convergence in a fixed step count for pathological inputs, so a hard cap keeps a run bounded. */
export const MAX_ITERATIONS = 100;

/** A run is considered converged once no centroid moves farther than this between iterations. */
export const CONVERGENCE_THRESHOLD = 1e-4;

function assertPositiveIntegerK(k: number): void {
  if (!Number.isSafeInteger(k) || k < 1) {
    throw new RangeError("k must be a positive safe integer");
  }
}

function assertNonEmptyPoints(points: readonly Point2D[]): void {
  if (points.length === 0) {
    throw new RangeError("k-means requires at least one point to initialize centroids from");
  }
}

function squaredDistance(a: Point2D, b: Point2D): number {
  const d = euclideanDistance(a, b);
  return d * d;
}

function toPoint(point: Point2D): Point2D {
  return { x: point.x, y: point.y };
}

/**
 * Forgy initialization: `k` distinct training points, chosen uniformly at
 * random via a Fisher–Yates shuffle of point indices (reusing `shuffle` from
 * `random.ts`), become the initial centroids. Deliberately not k-means++ by
 * default — this method is *supposed* to be sensitive to a bad draw, which is
 * exactly the "sensibilidad a inicialización" failure case the demo shows by
 * comparing two seeds on the same dataset.
 *
 * If `k` exceeds the number of available points (a config the UI treats as a
 * recoverable error before ever calling this), indices are cycled so every
 * cluster still gets a starting point instead of throwing; the duplicated
 * starting positions immediately produce empty clusters that the first
 * update step resolves.
 */
function initializeRandom(points: readonly Point2D[], seed: number, k: number): Point2D[] {
  const rng = createSeededRandom(seed);
  const shuffledIndices = shuffle(
    points.map((_, i) => i),
    rng,
  );
  return Array.from({ length: k }, (_, i) => toPoint(points[shuffledIndices[i % shuffledIndices.length]]));
}

/**
 * k-means++ seeding, bounded to this demo's small `k`: the first centroid is
 * picked uniformly at random, then each subsequent centroid is picked from
 * the remaining points with probability proportional to its squared distance
 * to the nearest centroid already chosen (`D²` weighting) — points far from
 * every existing centroid are more likely to seed a new one, which spreads
 * centroids out and makes bad initial draws far less likely than plain
 * random selection.
 *
 * Deterministic tie-break: if every remaining point has zero weight (all
 * remaining points exactly coincide with an already-chosen centroid), the
 * first not-yet-chosen point in array order is used instead of leaving the
 * weighted draw undefined.
 */
function initializeKMeansPlusPlus(points: readonly Point2D[], seed: number, k: number): Point2D[] {
  const rng = createSeededRandom(seed);
  const chosenIndices: number[] = [pickRandomIndex(rng, points.length)];

  while (chosenIndices.length < k && chosenIndices.length < points.length) {
    const chosenSet = new Set(chosenIndices);
    const weights = points.map((point, index) => {
      if (chosenSet.has(index)) return 0;
      let nearest = Infinity;
      for (const chosenIndex of chosenIndices) {
        const d = squaredDistance(point, points[chosenIndex]);
        if (d < nearest) nearest = d;
      }
      return nearest;
    });

    const totalWeight = weights.reduce((sum, w) => sum + w, 0);

    let nextIndex: number;
    if (totalWeight <= 0) {
      nextIndex = points.findIndex((_, index) => !chosenSet.has(index));
    } else {
      const draw = rng() * totalWeight;
      let cumulative = 0;
      nextIndex = weights.length - 1;
      for (let index = 0; index < weights.length; index++) {
        cumulative += weights[index];
        if (draw < cumulative && weights[index] > 0) {
          nextIndex = index;
          break;
        }
      }
    }

    chosenIndices.push(nextIndex);
  }

  // Cycle if k > distinct points, same fallback as initializeRandom.
  return Array.from({ length: k }, (_, i) => toPoint(points[chosenIndices[i % chosenIndices.length]]));
}

export function initializeCentroids(
  points: readonly Point2D[],
  k: number,
  seed: number,
  method: InitMethod,
): Point2D[] {
  assertNonEmptyPoints(points);
  assertPositiveIntegerK(k);
  return method === "kmeans++" ? initializeKMeansPlusPlus(points, seed, k) : initializeRandom(points, seed, k);
}

/**
 * Assigns each point to its nearest centroid. Deterministic tie-break:
 * centroids are compared in ascending index order and only a *strictly*
 * closer candidate replaces the current best, so among equidistant
 * centroids the lowest index wins — this never depends on object/array
 * iteration order beyond that fixed index order.
 */
export function assignPoints(points: readonly Point2D[], centroids: readonly Point2D[]): number[] {
  return points.map((point) => {
    let bestIndex = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < centroids.length; i++) {
      const d = euclideanDistance(point, centroids[i]);
      if (d < bestDistance) {
        bestDistance = d;
        bestIndex = i;
      }
    }
    return bestIndex;
  });
}

/** Within-cluster sum of squares: total squared distance from each point to the centroid it's assigned to. */
export function computeInertia(
  points: readonly Point2D[],
  centroids: readonly Point2D[],
  assignments: readonly number[],
): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    sum += squaredDistance(points[i], centroids[assignments[i]]);
  }
  return sum;
}

export interface CentroidUpdate {
  centroids: Point2D[];
  /** Ascending indices of clusters that had zero assigned points and were reseeded — see module docs. */
  resolvedEmptyClusters: number[];
}

/**
 * Updates each centroid to the mean of the points assigned to it.
 *
 * Explicit empty-cluster resolution: a cluster with no assigned points would
 * otherwise divide by zero. Instead, empty clusters are reseeded — in
 * ascending cluster-index order — with the points that are currently
 * *worst represented* by their own assigned centroid (largest distance to
 * it), most-poorly-represented first; each such point can only resolve one
 * empty cluster. Ties in that distance break in favor of the point that
 * appears first in `points`, so the choice never depends on iteration order.
 * If there are more empty clusters than points available to reseed with
 * (only possible when `k` exceeds the point count, a configuration the demo
 * UI blocks before ever reaching this function), the leftover empty
 * clusters simply keep their previous centroid rather than crashing.
 */
export function updateCentroids(
  points: readonly Point2D[],
  assignments: readonly number[],
  previousCentroids: readonly Point2D[],
  k: number,
): CentroidUpdate {
  assertPositiveIntegerK(k);

  const sums = Array.from({ length: k }, () => ({ x: 0, y: 0, count: 0 }));
  for (let i = 0; i < points.length; i++) {
    const cluster = assignments[i];
    sums[cluster].x += points[i].x;
    sums[cluster].y += points[i].y;
    sums[cluster].count += 1;
  }

  const centroids: Point2D[] = sums.map((sum, index) =>
    sum.count > 0 ? { x: sum.x / sum.count, y: sum.y / sum.count } : previousCentroids[index],
  );
  const resolvedEmptyClusters = sums
    .map((sum, index) => (sum.count === 0 ? index : -1))
    .filter((index) => index >= 0);

  if (resolvedEmptyClusters.length > 0) {
    const ranked = points
      .map((point, index) => ({ index, distance: euclideanDistance(point, previousCentroids[assignments[index]]) }))
      .sort((a, b) => b.distance - a.distance);

    for (let i = 0; i < resolvedEmptyClusters.length && i < ranked.length; i++) {
      centroids[resolvedEmptyClusters[i]] = toPoint(points[ranked[i].index]);
    }
  }

  return { centroids, resolvedEmptyClusters };
}

/** Largest distance any single centroid moved between two centroid sets, index-for-index. */
export function maxCentroidShift(previous: readonly Point2D[], next: readonly Point2D[]): number {
  let max = 0;
  for (let i = 0; i < previous.length; i++) {
    max = Math.max(max, euclideanDistance(previous[i], next[i]));
  }
  return max;
}

export interface KMeansRunResult {
  centroids: Point2D[];
  assignments: number[];
  inertiaHistory: number[];
  iterations: number;
  converged: boolean;
}

function finalInertia(result: KMeansRunResult): number {
  return result.inertiaHistory[result.inertiaHistory.length - 1];
}

/**
 * Runs assignment + update repeatedly from `initialCentroids` until no
 * centroid moves more than `CONVERGENCE_THRESHOLD` or `maxIterations` is
 * reached — whichever comes first. This is the same pair of primitives
 * (`assignPoints`, `updateCentroids`) the interactive playground steps
 * through one phase at a time; this function exists for batch use and tests
 * that only care about the final/aggregate result, not the phase-by-phase
 * animation.
 */
export function runKMeans(
  points: readonly Point2D[],
  initialCentroids: readonly Point2D[],
  k: number,
  maxIterations = MAX_ITERATIONS,
): KMeansRunResult {
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 0 || maxIterations > MAX_ITERATIONS) {
    throw new RangeError(`maxIterations must be an integer between 0 and ${MAX_ITERATIONS}`);
  }

  let centroids = initialCentroids.map(toPoint);
  let assignments = assignPoints(points, centroids);
  const inertiaHistory = [computeInertia(points, centroids, assignments)];
  let converged = false;
  let iterations = 0;

  for (; iterations < maxIterations; iterations++) {
    const update = updateCentroids(points, assignments, centroids, k);
    const shift = maxCentroidShift(centroids, update.centroids);
    centroids = update.centroids;
    assignments = assignPoints(points, centroids);
    inertiaHistory.push(computeInertia(points, centroids, assignments));
    if (shift < CONVERGENCE_THRESHOLD) {
      converged = true;
      iterations += 1;
      break;
    }
  }

  return { centroids, assignments, inertiaHistory, iterations, converged };
}

/**
 * Upper bound on `n_init` (how many independent initializations
 * `runKMeansMultiStart` tries before keeping the best one). Measured, not
 * assumed: 10 full runs at this demo's max reachable config (360 points,
 * k=6, up to `MAX_ITERATIONS` each) took ≈12ms in Node on a mid-range dev
 * machine — see `performance.test.ts` for the regression gate and
 * `performance-fixtures.ts` for the fixture. Well under anything a browser
 * would perceive as janky, so 10 is a UX/complexity cap (more restarts past
 * this point have sharply diminishing returns for these tiny synthetic
 * datasets), not a performance one.
 */
export const MAX_N_INIT = 10;

function assertValidNInit(nInit: number): void {
  if (!Number.isSafeInteger(nInit) || nInit < 1 || nInit > MAX_N_INIT) {
    throw new RangeError(`nInit must be an integer between 1 and ${MAX_N_INIT}`);
  }
}

/**
 * Deterministically derives `count` distinct-but-reproducible seeds from a
 * single base `seed`, one per initialization attempt. Deliberately not
 * `Math.random` (ADR 0002: every demo must reproduce identical output for
 * the same seed) and deliberately not routed through `createSeededRandom`
 * either — a simple integer offset per attempt is enough to give
 * `initializeCentroids` a different starting draw each time, is trivial to
 * reason about and test, and keeps `n_init=1` byte-for-byte identical to
 * calling `initializeCentroids`/`runKMeans` directly with the original
 * `seed` (offset 0), so turning `n_init` on never changes the single-run
 * behavior existing callers already depend on.
 */
export function deriveInitSeeds(seed: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => seed + i);
}

export interface KMeansMultiStartResult extends KMeansRunResult {
  /** The seed (from `deriveInitSeeds`) whose run produced this result. */
  seed: number;
  /** Final inertia of every candidate run, in attempt order — lets the UI show how much n_init actually helped. */
  candidateFinalInertias: number[];
}

/**
 * Runs K-Means `nInit` times from `nInit` distinct deterministic seeds
 * (see `deriveInitSeeds`) and keeps the run with the strictly lowest final
 * inertia — the standard "n_init" mitigation for Lloyd's algorithm's
 * sensitivity to a bad initial draw. Ties keep the earliest (lowest-offset)
 * candidate, so the result never depends on iteration/object order beyond
 * the fixed seed-offset sequence.
 */
export function runKMeansMultiStart(
  points: readonly Point2D[],
  k: number,
  seed: number,
  init: InitMethod,
  nInit: number,
  maxIterations = MAX_ITERATIONS,
): KMeansMultiStartResult {
  assertValidNInit(nInit);

  const seeds = deriveInitSeeds(seed, nInit);
  let best: KMeansRunResult | null = null;
  let bestSeed = seeds[0];
  const candidateFinalInertias: number[] = [];

  for (const candidateSeed of seeds) {
    const initialCentroids = initializeCentroids(points, k, candidateSeed, init);
    const result = runKMeans(points, initialCentroids, k, maxIterations);
    candidateFinalInertias.push(finalInertia(result));
    if (best === null || finalInertia(result) < finalInertia(best)) {
      best = result;
      bestSeed = candidateSeed;
    }
  }

  return { ...(best as KMeansRunResult), seed: bestSeed, candidateFinalInertias };
}

/** Upper bound on `k` values swept by `computeElbowCurve` in a single call. */
export const MAX_ELBOW_K_COUNT = 10;

export interface ElbowPoint {
  k: number;
  inertia: number;
}

/**
 * Runs K-Means once per `k` in `kValues` (each with its own `n_init`
 * restarts, via `runKMeansMultiStart`) over the same `points`/`seed`/`init`
 * and records the final inertia reached for each — the raw data behind the
 * "elbow method" plot used to eyeball a reasonable `k`: inertia drops
 * sharply while `k` is below the data's real cluster count and flattens out
 * once `k` matches or exceeds it, because additional clusters mostly just
 * subdivide already-tight groups instead of separating genuinely distinct
 * ones.
 *
 * `kValues` is deduplicated and sorted ascending before running, so the
 * returned curve is always monotonic in `k` regardless of input order —
 * duplicate `k`s only run once.
 */
export function computeElbowCurve(
  points: readonly Point2D[],
  kValues: readonly number[],
  seed: number,
  init: InitMethod,
  nInit: number,
  maxIterations = MAX_ITERATIONS,
): ElbowPoint[] {
  if (kValues.length === 0) {
    throw new RangeError("kValues must include at least one k");
  }
  if (kValues.length > MAX_ELBOW_K_COUNT) {
    throw new RangeError(`kValues must include at most ${MAX_ELBOW_K_COUNT} values`);
  }
  for (const k of kValues) assertPositiveIntegerK(k);

  const uniqueSortedK = Array.from(new Set(kValues)).sort((a, b) => a - b);

  return uniqueSortedK.map((k) => ({
    k,
    inertia: finalInertia(runKMeansMultiStart(points, k, seed, init, nInit, maxIterations)),
  }));
}
