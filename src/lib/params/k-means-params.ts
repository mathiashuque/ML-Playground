/**
 * Reproducible-URL parameters for the K-Means demo. Schema version 1,
 * following the same pattern as `src/lib/params/knn-params.ts` (see
 * `docs/decisions/0001-reproducible-url-state.md`).
 *
 * Only the dataset and algorithm *configuration* is shareable: `seed`,
 * `preset`, `pointsPerGroup`, `spread`, `k`, and `init` (initialization
 * method). The run itself — current phase, iteration, and animation frame —
 * is deliberately excluded: it isn't an input, it's the deterministic output
 * of replaying the same configuration, so a shared link always opens at
 * "listo" and lets the visitor watch it converge rather than encoding one
 * arbitrary mid-run snapshot.
 *
 * `k` is clamped to `[K_MIN, CATEGORY_STYLE_COUNT]` — `CATEGORY_STYLE_COUNT`
 * (from `src/lib/ml/palette.ts`) is the number of distinct color+shape
 * combinations the shared palette can render, so this bound is the point
 * where the visual encoding itself would start repeating, not an arbitrary
 * algorithmic limit. It is not clamped against the generated dataset's point
 * count here (that depends on `preset` and `pointsPerGroup`, which this
 * module has no reason to compute) — `initializeCentroids` and
 * `updateCentroids` in `src/lib/ml/k-means.ts` stay well-defined even when
 * `k` exceeds the point count, and the playground surfaces that combination
 * as its "error recuperable" state instead of silently clamping it away.
 */
import { clamp, strictParseFloat, strictParseInt } from "@/lib/strict-number";
import { CATEGORY_STYLE_COUNT } from "@/lib/ml/palette";
import type { InitMethod } from "@/lib/ml/k-means";

export const SCHEMA_VERSION = 1;

export type DatasetPreset = "blobs" | "circles" | "outliers";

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

export const K_MIN = 1;
export const K_MAX = CATEGORY_STYLE_COUNT;
export const DEFAULT_K = 3;

export const DEFAULT_INIT: InitMethod = "random";

export interface KMeansParams {
  seed: number;
  preset: DatasetPreset;
  pointsPerGroup: number;
  spread: number;
  k: number;
  init: InitMethod;
}

export function parseSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_SEED), SEED_MIN, SEED_MAX);
}

export function parsePreset(raw: string | null | undefined): DatasetPreset {
  if (raw === "circles" || raw === "outliers") return raw;
  return DEFAULT_PRESET;
}

export function parsePointsPerGroup(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_POINTS_PER_GROUP), POINTS_PER_GROUP_MIN, POINTS_PER_GROUP_MAX);
}

export function parseSpread(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_SPREAD), SPREAD_MIN, SPREAD_MAX);
}

export function parseK(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_K), K_MIN, K_MAX);
}

export function parseInit(raw: string | null | undefined): InitMethod {
  return raw === "kmeans++" ? "kmeans++" : DEFAULT_INIT;
}

export function parseKMeansParams(searchParams: URLSearchParams): KMeansParams {
  return {
    seed: parseSeed(searchParams.get("seed")),
    preset: parsePreset(searchParams.get("preset")),
    pointsPerGroup: parsePointsPerGroup(searchParams.get("pointsPerGroup")),
    spread: parseSpread(searchParams.get("spread")),
    k: parseK(searchParams.get("k")),
    init: parseInit(searchParams.get("init")),
  };
}

export function serializeKMeansParams(
  current: URLSearchParams,
  next: Partial<KMeansParams>,
): string {
  const params = new URLSearchParams(current.toString());

  if (next.seed !== undefined) params.set("seed", String(next.seed));
  if (next.preset !== undefined) params.set("preset", next.preset);
  if (next.pointsPerGroup !== undefined) params.set("pointsPerGroup", String(next.pointsPerGroup));
  if (next.spread !== undefined) params.set("spread", String(next.spread));
  if (next.k !== undefined) params.set("k", String(next.k));
  if (next.init !== undefined) params.set("init", next.init);

  return `?${params.toString()}`;
}
