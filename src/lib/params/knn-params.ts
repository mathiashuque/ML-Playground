/**
 * Reproducible-URL parameters for the KNN demo.
 *
 * Schema version 1. Every field a visitor can change — dataset generation,
 * `k`, the distance metric, scaling, and the query point — is shareable via
 * the URL, following the same pattern as
 * `src/lib/params/regression-params.ts` (see
 * `docs/decisions/0001-reproducible-url-state.md`). Unlike regression, KNN
 * has no session-only manual dataset editing to exclude: the training set is
 * fully determined by `seed`, `preset`, `pointsPerGroup`, `spread`, and
 * `xScale`, so the whole experiment reproduces from the URL alone.
 *
 * `preset: "iris"` is the odd one out: it loads a fixed real dataset (see
 * `src/lib/ml/iris-dataset.ts`) instead of generating one, so `seed`,
 * `pointsPerGroup`, `spread` and `xScale` are parsed and kept in the URL as
 * usual but have no effect on the training set while it's active — the UI
 * disables those controls to make that visible rather than leaving them
 * silently inert. This still satisfies ADR 0001: `preset=iris` alone is
 * enough to reproduce the exact same training set from a shared URL.
 *
 * `k` is clamped here to a fixed range, not to the generated dataset size —
 * dataset size depends on `preset` and `pointsPerGroup`, which this module
 * has no reason to compute. `classify`/`prepareClassifier` in
 * `src/lib/ml/knn.ts` already fall back to using every training point when
 * `k` exceeds the dataset size, and the playground surfaces that as the
 * "effective k" so it's never a silent mismatch.
 */
import { clamp, strictParseFloat, strictParseInt } from "@/lib/strict-number";
import type { DistanceMetric } from "@/lib/ml/point";

export const SCHEMA_VERSION = 1;

export type DatasetPreset = "blobs" | "circles" | "iris";

const DATASET_PRESETS: readonly DatasetPreset[] = ["blobs", "circles", "iris"];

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

export const X_SCALE_MIN = 1;
export const X_SCALE_MAX = 8;
export const DEFAULT_X_SCALE = 1;

export const K_MIN = 1;
export const K_MAX = 25;
export const DEFAULT_K = 5;

export const DEFAULT_METRIC: DistanceMetric = "euclidean";
export const DEFAULT_SCALED = false;

export const QUERY_MIN = -40;
export const QUERY_MAX = 40;
export const DEFAULT_QUERY_X = 0;
export const DEFAULT_QUERY_Y = 0;

export interface KnnParams {
  seed: number;
  preset: DatasetPreset;
  pointsPerGroup: number;
  spread: number;
  xScale: number;
  k: number;
  metric: DistanceMetric;
  scaled: boolean;
  queryX: number;
  queryY: number;
}

export function parseSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_SEED), SEED_MIN, SEED_MAX);
}

export function parsePreset(raw: string | null | undefined): DatasetPreset {
  return DATASET_PRESETS.includes(raw as DatasetPreset) ? (raw as DatasetPreset) : DEFAULT_PRESET;
}

export function parsePointsPerGroup(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_POINTS_PER_GROUP), POINTS_PER_GROUP_MIN, POINTS_PER_GROUP_MAX);
}

export function parseSpread(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_SPREAD), SPREAD_MIN, SPREAD_MAX);
}

export function parseXScale(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_X_SCALE), X_SCALE_MIN, X_SCALE_MAX);
}

export function parseK(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_K), K_MIN, K_MAX);
}

export function parseMetric(raw: string | null | undefined): DistanceMetric {
  return raw === "manhattan" ? "manhattan" : DEFAULT_METRIC;
}

export function parseScaled(raw: string | null | undefined): boolean {
  return raw === "1";
}

export function parseQueryX(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_QUERY_X), QUERY_MIN, QUERY_MAX);
}

export function parseQueryY(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_QUERY_Y), QUERY_MIN, QUERY_MAX);
}

export function parseKnnParams(searchParams: URLSearchParams): KnnParams {
  return {
    seed: parseSeed(searchParams.get("seed")),
    preset: parsePreset(searchParams.get("preset")),
    pointsPerGroup: parsePointsPerGroup(searchParams.get("pointsPerGroup")),
    spread: parseSpread(searchParams.get("spread")),
    xScale: parseXScale(searchParams.get("xScale")),
    k: parseK(searchParams.get("k")),
    metric: parseMetric(searchParams.get("metric")),
    scaled: parseScaled(searchParams.get("scaled")),
    queryX: parseQueryX(searchParams.get("queryX")),
    queryY: parseQueryY(searchParams.get("queryY")),
  };
}

export function serializeKnnParams(
  current: URLSearchParams,
  next: Partial<KnnParams>,
): string {
  const params = new URLSearchParams(current.toString());

  if (next.seed !== undefined) params.set("seed", String(next.seed));
  if (next.preset !== undefined) params.set("preset", next.preset);
  if (next.pointsPerGroup !== undefined) params.set("pointsPerGroup", String(next.pointsPerGroup));
  if (next.spread !== undefined) params.set("spread", String(next.spread));
  if (next.xScale !== undefined) params.set("xScale", String(next.xScale));
  if (next.k !== undefined) params.set("k", String(next.k));
  if (next.metric !== undefined) params.set("metric", next.metric);
  if (next.scaled !== undefined) params.set("scaled", next.scaled ? "1" : "0");
  if (next.queryX !== undefined) params.set("queryX", String(next.queryX));
  if (next.queryY !== undefined) params.set("queryY", String(next.queryY));

  return `?${params.toString()}`;
}
