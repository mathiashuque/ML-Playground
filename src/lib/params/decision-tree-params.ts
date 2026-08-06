/**
 * Reproducible-URL parameters for the decision tree demo. Schema version 1,
 * following the same pattern as `src/lib/params/knn-params.ts` (see
 * `docs/decisions/0001-reproducible-url-state.md`).
 *
 * Unlike KNN, there's no `xScale`/feature-scaling control here: CART picks
 * its own threshold per feature independently, so stretching one axis by a
 * constant factor doesn't change which points end up on which side of any
 * split — it would be a control with no visible effect, which is worse than
 * no control.
 *
 * `maxDepth` is clamped to `[1, MAX_TREE_DEPTH]`, reusing the algorithm's own
 * cap (`src/lib/ml/decision-tree.ts`) as the single source of truth instead
 * of duplicating that number here.
 */
import { clamp, strictParseFloat, strictParseInt } from "@/lib/strict-number";
import { MAX_TREE_DEPTH } from "@/lib/ml/decision-tree";
import { N_TREES_MAX, N_TREES_MIN } from "@/lib/ml/decision-tree-ensemble";

export const SCHEMA_VERSION = 1;

export type DatasetPreset = "blobs" | "circles";

export const SEED_MIN = 0;
export const SEED_MAX = 9999;
export const DEFAULT_SEED = 42;

export const DEFAULT_PRESET: DatasetPreset = "blobs";

export const POINTS_PER_GROUP_MIN = 5;
export const POINTS_PER_GROUP_MAX = 120;
export const DEFAULT_POINTS_PER_GROUP = 40;

export const SPREAD_MIN = 0.2;
export const SPREAD_MAX = 4;
export const DEFAULT_SPREAD = 1.2;

export const MAX_DEPTH_MIN = 1;
export const MAX_DEPTH_MAX = MAX_TREE_DEPTH;
export const DEFAULT_MAX_DEPTH = 3;

export const MIN_SAMPLES_SPLIT_MIN = 2;
export const MIN_SAMPLES_SPLIT_MAX = 40;
export const DEFAULT_MIN_SAMPLES_SPLIT = 4;

export const QUERY_MIN = -40;
export const QUERY_MAX = 40;
export const DEFAULT_QUERY_X = 0;
export const DEFAULT_QUERY_Y = 0;

export const DEFAULT_COMPARE = false;

/**
 * Ensemble ("bagging") section — extends this demo rather than living as a
 * separate one; see `decision-tree-playground.tsx` for why. `ensembleSeed`
 * is deliberately independent from the dataset `seed`: it drives only
 * bootstrap resampling, so changing it restructures the ensemble/single
 * bootstrap trees without regenerating the training data itself.
 */
export const DEFAULT_ENSEMBLE = false;

export const ENSEMBLE_SEED_MIN = 0;
export const ENSEMBLE_SEED_MAX = 9999;
export const DEFAULT_ENSEMBLE_SEED = 1;

export const N_TREES_SLIDER_MIN = N_TREES_MIN;
export const N_TREES_SLIDER_MAX = N_TREES_MAX;
export const DEFAULT_N_TREES = 9;

export interface DecisionTreeParams {
  seed: number;
  preset: DatasetPreset;
  pointsPerGroup: number;
  spread: number;
  maxDepth: number;
  minSamplesSplit: number;
  queryX: number;
  queryY: number;
  compare: boolean;
  ensemble: boolean;
  ensembleSeed: number;
  nTrees: number;
}

export function parseSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_SEED), SEED_MIN, SEED_MAX);
}

export function parsePreset(raw: string | null | undefined): DatasetPreset {
  return raw === "circles" ? "circles" : DEFAULT_PRESET;
}

export function parsePointsPerGroup(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_POINTS_PER_GROUP), POINTS_PER_GROUP_MIN, POINTS_PER_GROUP_MAX);
}

export function parseSpread(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_SPREAD), SPREAD_MIN, SPREAD_MAX);
}

export function parseMaxDepth(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_MAX_DEPTH), MAX_DEPTH_MIN, MAX_DEPTH_MAX);
}

export function parseMinSamplesSplit(raw: string | null | undefined): number {
  return clamp(
    strictParseInt(raw, DEFAULT_MIN_SAMPLES_SPLIT),
    MIN_SAMPLES_SPLIT_MIN,
    MIN_SAMPLES_SPLIT_MAX,
  );
}

export function parseQueryX(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_QUERY_X), QUERY_MIN, QUERY_MAX);
}

export function parseQueryY(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_QUERY_Y), QUERY_MIN, QUERY_MAX);
}

export function parseCompare(raw: string | null | undefined): boolean {
  return raw === "1";
}

export function parseEnsemble(raw: string | null | undefined): boolean {
  return raw === "1";
}

export function parseEnsembleSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_ENSEMBLE_SEED), ENSEMBLE_SEED_MIN, ENSEMBLE_SEED_MAX);
}

export function parseNTrees(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_N_TREES), N_TREES_SLIDER_MIN, N_TREES_SLIDER_MAX);
}

export function parseDecisionTreeParams(searchParams: URLSearchParams): DecisionTreeParams {
  return {
    seed: parseSeed(searchParams.get("seed")),
    preset: parsePreset(searchParams.get("preset")),
    pointsPerGroup: parsePointsPerGroup(searchParams.get("pointsPerGroup")),
    spread: parseSpread(searchParams.get("spread")),
    maxDepth: parseMaxDepth(searchParams.get("maxDepth")),
    minSamplesSplit: parseMinSamplesSplit(searchParams.get("minSamplesSplit")),
    queryX: parseQueryX(searchParams.get("queryX")),
    queryY: parseQueryY(searchParams.get("queryY")),
    compare: parseCompare(searchParams.get("compare")),
    ensemble: parseEnsemble(searchParams.get("ensemble")),
    ensembleSeed: parseEnsembleSeed(searchParams.get("ensembleSeed")),
    nTrees: parseNTrees(searchParams.get("nTrees")),
  };
}

export function serializeDecisionTreeParams(
  current: URLSearchParams,
  next: Partial<DecisionTreeParams>,
): string {
  const params = new URLSearchParams(current.toString());

  if (next.seed !== undefined) params.set("seed", String(next.seed));
  if (next.preset !== undefined) params.set("preset", next.preset);
  if (next.pointsPerGroup !== undefined) params.set("pointsPerGroup", String(next.pointsPerGroup));
  if (next.spread !== undefined) params.set("spread", String(next.spread));
  if (next.maxDepth !== undefined) params.set("maxDepth", String(next.maxDepth));
  if (next.minSamplesSplit !== undefined) params.set("minSamplesSplit", String(next.minSamplesSplit));
  if (next.queryX !== undefined) params.set("queryX", String(next.queryX));
  if (next.queryY !== undefined) params.set("queryY", String(next.queryY));
  if (next.compare !== undefined) params.set("compare", next.compare ? "1" : "0");
  if (next.ensemble !== undefined) params.set("ensemble", next.ensemble ? "1" : "0");
  if (next.ensembleSeed !== undefined) params.set("ensembleSeed", String(next.ensembleSeed));
  if (next.nTrees !== undefined) params.set("nTrees", String(next.nTrees));

  return `?${params.toString()}`;
}
