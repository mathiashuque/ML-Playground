import type { LabeledPoint2D, Point2D } from "./point";
import { buildDecisionTree, predict, type DecisionTreeOptions, type TreeNode } from "./decision-tree";
import { createSeededRandom, type RandomSource } from "./random";

/**
 * Small bagging ensemble ("Random Forest with no feature subsampling", since
 * every split here already only ever chooses between the two fixed features
 * `x`/`y` — see `decision-tree.ts`) built on top of `buildDecisionTree`
 * without touching its contract. Each tree trains on an independent
 * bootstrap resample of the same training set; predictions are aggregated by
 * majority vote. See `docs/decisions/0002-educational-ml-implementations.md`
 * for why this stays a small, readable implementation instead of wrapping a
 * library.
 */

export const N_TREES_MIN = 1;
/**
 * Upper bound on tree count. The task calls for "a few trees (5-15)"; the
 * cap is set above that range so the UI can demonstrate the edge (e.g. 20)
 * without letting a URL param force an unbounded, slow rebuild — each tree
 * is a full `buildDecisionTree` call, so cost scales linearly with this.
 */
export const N_TREES_MAX = 25;

export interface EnsembleOptions extends DecisionTreeOptions {
  nTrees: number;
  /** Seeds the bootstrap sampling only; `buildDecisionTree` itself has no randomness. */
  seed: number;
}

export interface DecisionTreeEnsemble {
  trees: TreeNode[];
  nTrees: number;
  seed: number;
}

function assertEnsembleOptions(options: EnsembleOptions): void {
  if (!Number.isSafeInteger(options.nTrees) || options.nTrees < N_TREES_MIN || options.nTrees > N_TREES_MAX) {
    throw new RangeError(`nTrees must be a safe integer between ${N_TREES_MIN} and ${N_TREES_MAX}`);
  }
  if (!Number.isSafeInteger(options.seed)) {
    throw new RangeError("seed must be a safe integer");
  }
}

/**
 * Draws a bootstrap sample: `points.length` draws with replacement. Returns
 * `[]` for an empty input (nothing to resample). Deterministic given `rng` —
 * consumes exactly `points.length` values from it, in order, so calling this
 * repeatedly against the same `rng` instance (as `buildDecisionTreeEnsemble`
 * does, once per tree) advances a single deterministic stream rather than
 * restarting it.
 */
export function bootstrapSample(points: readonly LabeledPoint2D[], rng: RandomSource): LabeledPoint2D[] {
  if (points.length === 0) return [];

  const sample: LabeledPoint2D[] = [];
  for (let i = 0; i < points.length; i++) {
    const draw = rng();
    if (!Number.isFinite(draw) || draw < 0 || draw >= 1) {
      throw new RangeError("random source must return values in [0, 1)");
    }
    const index = Math.min(Math.floor(draw * points.length), points.length - 1);
    sample.push(points[index]);
  }
  return sample;
}

/**
 * Builds `options.nTrees` trees, each on its own bootstrap resample of
 * `points`, sharing one seeded random stream (so trees differ from each
 * other, and the whole ensemble is reproducible from `options.seed`).
 * `points` itself is never mutated (bootstrap sampling only reads it).
 */
export function buildDecisionTreeEnsemble(
  points: readonly LabeledPoint2D[],
  options: EnsembleOptions,
): DecisionTreeEnsemble {
  assertEnsembleOptions(options);

  const treeOptions: DecisionTreeOptions = { maxDepth: options.maxDepth, minSamplesSplit: options.minSamplesSplit };
  const rng = createSeededRandom(options.seed);
  const trees: TreeNode[] = [];
  for (let i = 0; i < options.nTrees; i++) {
    const sample = bootstrapSample(points, rng);
    trees.push(buildDecisionTree(sample, treeOptions));
  }

  return { trees, nTrees: options.nTrees, seed: options.seed };
}

export interface EnsemblePredictionResult {
  predictedLabel: number;
  /** Vote count per label across all trees. */
  votes: Map<number, number>;
  /** Each tree's individual prediction, same order as `ensemble.trees`. */
  treePredictions: number[];
}

/**
 * Majority vote across every tree's prediction for `point`. Tie-break
 * mirrors `majorityLabel` in `decision-tree.ts`: ascending label order, a
 * strict `>` comparison, so among tied labels the smallest one wins — never
 * dependent on `Map`/array iteration order beyond that fixed ascending scan.
 * An ensemble with zero trees (not reachable through `buildDecisionTreeEnsemble`,
 * since `nTrees >= 1`, but kept safe for direct callers) predicts label 0.
 */
export function predictEnsemble(ensemble: DecisionTreeEnsemble, point: Point2D): EnsemblePredictionResult {
  const treePredictions = ensemble.trees.map((tree) => predict(tree, point).predictedLabel);

  const votes = new Map<number, number>();
  for (const label of treePredictions) {
    votes.set(label, (votes.get(label) ?? 0) + 1);
  }

  const labels = [...votes.keys()].sort((a, b) => a - b);
  let predictedLabel = labels.length > 0 ? labels[0] : 0;
  let bestCount = labels.length > 0 ? (votes.get(predictedLabel) ?? 0) : 0;
  for (const label of labels.slice(1)) {
    const count = votes.get(label) ?? 0;
    if (count > bestCount) {
      bestCount = count;
      predictedLabel = label;
    }
  }

  return { predictedLabel, votes, treePredictions };
}

/** Fraction of `points` the ensemble classifies correctly. Same caveat as `evaluateAccuracy`: not a generalization estimate. */
export function evaluateEnsembleAccuracy(ensemble: DecisionTreeEnsemble, points: readonly LabeledPoint2D[]): number {
  if (points.length === 0) return 0;
  let correct = 0;
  for (const point of points) {
    if (predictEnsemble(ensemble, point).predictedLabel === point.label) correct++;
  }
  return correct / points.length;
}

export interface EnsembleBoundaryCell {
  x: number;
  y: number;
  label: number;
}

/**
 * Same cap rationale as `computeDecisionBoundaryGrid` in `knn.ts`: bounds
 * `resolution * resolution` full ensemble classifications (each one
 * `nTrees` tree walks). Kept lower than KNN's 80 because cost scales with
 * `nTrees` on top of grid size — measured at resolution 40 with 15 trees
 * over a ~300-point training set: well under 100ms in Node, so 50 stays
 * comfortably interactive even at the largest `nTrees` this module allows.
 */
export const MAX_ENSEMBLE_BOUNDARY_RESOLUTION = 50;

/**
 * Samples a bounded grid and classifies each cell center with the whole
 * ensemble — the sampled-grid approach `decision-tree.ts` deliberately
 * avoids for a *single* tree (whose leaves are exact rectangles), but which
 * an ensemble's boundary needs: the union of many trees' rectangles is not
 * itself a small set of rectangles.
 */
export function computeEnsembleDecisionBoundaryGrid(
  ensemble: DecisionTreeEnsemble,
  domainX: readonly [number, number],
  domainY: readonly [number, number],
  resolution: number,
): EnsembleBoundaryCell[] {
  if (
    !Number.isSafeInteger(resolution) ||
    resolution <= 0 ||
    resolution > MAX_ENSEMBLE_BOUNDARY_RESOLUTION
  ) {
    throw new RangeError(`resolution must be a safe integer between 1 and ${MAX_ENSEMBLE_BOUNDARY_RESOLUTION}`);
  }

  const cells: EnsembleBoundaryCell[] = [];
  const stepX = (domainX[1] - domainX[0]) / resolution;
  const stepY = (domainY[1] - domainY[0]) / resolution;

  for (let i = 0; i < resolution; i++) {
    for (let j = 0; j < resolution; j++) {
      const x = domainX[0] + stepX * (i + 0.5);
      const y = domainY[0] + stepY * (j + 0.5);
      const { predictedLabel } = predictEnsemble(ensemble, { x, y });
      cells.push({ x, y, label: predictedLabel });
    }
  }

  return cells;
}
