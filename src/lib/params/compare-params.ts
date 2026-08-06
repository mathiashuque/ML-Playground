/**
 * Reproducible-URL parameters for the comparison mode (KNN vs. decision
 * tree, side by side). Schema version 1.
 *
 * Comparison mode only supports this one pair for now (see ADR 0014): both
 * are supervised classifiers over the same synthetic 2D dataset shape
 * (`blobs` | `circles`, no `iris` — the real dataset is KNN-only per ADR
 * 0013 and has no shared hyperparameters with a tree). One shared
 * `seed`/`preset`/`pointsPerGroup`/`spread` feeds both algorithms so the
 * comparison is over the same points, not an artifact of different data;
 * each algorithm keeps its own hyperparameters (`k`/`metric`/`scaled` for
 * KNN, `maxDepth`/`minSamplesSplit` for the tree) under distinct URL keys so
 * neither collides with the single-demo pages' own params.
 */
import { clamp, strictParseFloat, strictParseInt } from "@/lib/strict-number";
import type { DistanceMetric } from "@/lib/ml/point";
import { MAX_TREE_DEPTH } from "@/lib/ml/decision-tree";

export const SCHEMA_VERSION = 1;

export type CompareDatasetPreset = "blobs" | "circles";

const DATASET_PRESETS: readonly CompareDatasetPreset[] = ["blobs", "circles"];

export const SEED_MIN = 0;
export const SEED_MAX = 9999;
export const DEFAULT_SEED = 42;

export const DEFAULT_PRESET: CompareDatasetPreset = "blobs";

export const POINTS_PER_GROUP_MIN = 5;
export const POINTS_PER_GROUP_MAX = 120;
export const DEFAULT_POINTS_PER_GROUP = 40;

export const SPREAD_MIN = 0.2;
export const SPREAD_MAX = 4;
export const DEFAULT_SPREAD = 1.2;

export const QUERY_MIN = -40;
export const QUERY_MAX = 40;
export const DEFAULT_QUERY_X = 0;
export const DEFAULT_QUERY_Y = 0;

export const K_MIN = 1;
export const K_MAX = 25;
export const DEFAULT_K = 5;

export const DEFAULT_METRIC: DistanceMetric = "euclidean";
export const DEFAULT_SCALED = false;

export const MAX_DEPTH_MIN = 1;
export const MAX_DEPTH_MAX = MAX_TREE_DEPTH;
export const DEFAULT_MAX_DEPTH = 3;

export const MIN_SAMPLES_SPLIT_MIN = 2;
export const MIN_SAMPLES_SPLIT_MAX = 40;
export const DEFAULT_MIN_SAMPLES_SPLIT = 4;

export interface CompareParams {
  seed: number;
  preset: CompareDatasetPreset;
  pointsPerGroup: number;
  spread: number;
  queryX: number;
  queryY: number;
  knnK: number;
  knnMetric: DistanceMetric;
  knnScaled: boolean;
  treeMaxDepth: number;
  treeMinSamplesSplit: number;
}

export function parseSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_SEED), SEED_MIN, SEED_MAX);
}

export function parsePreset(raw: string | null | undefined): CompareDatasetPreset {
  return DATASET_PRESETS.includes(raw as CompareDatasetPreset) ? (raw as CompareDatasetPreset) : DEFAULT_PRESET;
}

export function parsePointsPerGroup(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_POINTS_PER_GROUP), POINTS_PER_GROUP_MIN, POINTS_PER_GROUP_MAX);
}

export function parseSpread(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_SPREAD), SPREAD_MIN, SPREAD_MAX);
}

export function parseQueryX(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_QUERY_X), QUERY_MIN, QUERY_MAX);
}

export function parseQueryY(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_QUERY_Y), QUERY_MIN, QUERY_MAX);
}

export function parseKnnK(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_K), K_MIN, K_MAX);
}

export function parseKnnMetric(raw: string | null | undefined): DistanceMetric {
  return raw === "manhattan" ? "manhattan" : DEFAULT_METRIC;
}

export function parseKnnScaled(raw: string | null | undefined): boolean {
  return raw === "1";
}

export function parseTreeMaxDepth(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_MAX_DEPTH), MAX_DEPTH_MIN, MAX_DEPTH_MAX);
}

export function parseTreeMinSamplesSplit(raw: string | null | undefined): number {
  return clamp(
    strictParseInt(raw, DEFAULT_MIN_SAMPLES_SPLIT),
    MIN_SAMPLES_SPLIT_MIN,
    MIN_SAMPLES_SPLIT_MAX,
  );
}

export function parseCompareParams(searchParams: URLSearchParams): CompareParams {
  return {
    seed: parseSeed(searchParams.get("seed")),
    preset: parsePreset(searchParams.get("preset")),
    pointsPerGroup: parsePointsPerGroup(searchParams.get("pointsPerGroup")),
    spread: parseSpread(searchParams.get("spread")),
    queryX: parseQueryX(searchParams.get("queryX")),
    queryY: parseQueryY(searchParams.get("queryY")),
    knnK: parseKnnK(searchParams.get("knnK")),
    knnMetric: parseKnnMetric(searchParams.get("knnMetric")),
    knnScaled: parseKnnScaled(searchParams.get("knnScaled")),
    treeMaxDepth: parseTreeMaxDepth(searchParams.get("treeMaxDepth")),
    treeMinSamplesSplit: parseTreeMinSamplesSplit(searchParams.get("treeMinSamplesSplit")),
  };
}

export function serializeCompareParams(
  current: URLSearchParams,
  next: Partial<CompareParams>,
): string {
  const params = new URLSearchParams(current.toString());

  if (next.seed !== undefined) params.set("seed", String(next.seed));
  if (next.preset !== undefined) params.set("preset", next.preset);
  if (next.pointsPerGroup !== undefined) params.set("pointsPerGroup", String(next.pointsPerGroup));
  if (next.spread !== undefined) params.set("spread", String(next.spread));
  if (next.queryX !== undefined) params.set("queryX", String(next.queryX));
  if (next.queryY !== undefined) params.set("queryY", String(next.queryY));
  if (next.knnK !== undefined) params.set("knnK", String(next.knnK));
  if (next.knnMetric !== undefined) params.set("knnMetric", next.knnMetric);
  if (next.knnScaled !== undefined) params.set("knnScaled", next.knnScaled ? "1" : "0");
  if (next.treeMaxDepth !== undefined) params.set("treeMaxDepth", String(next.treeMaxDepth));
  if (next.treeMinSamplesSplit !== undefined)
    params.set("treeMinSamplesSplit", String(next.treeMinSamplesSplit));

  return `?${params.toString()}`;
}
