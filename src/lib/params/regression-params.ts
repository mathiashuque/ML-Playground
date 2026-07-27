/**
 * Reproducible-URL parameters for the linear regression demo.
 *
 * Schema version 1. Only the dataset *generation* parameters are shareable
 * (`seed`, `pointCount`, `noise`, `outliers`, `learningRate`) — points added
 * or edited by hand through the table are session-only and are not encoded
 * in the URL. This is a deliberate scope decision, documented in
 * `docs/decisions/0004-dataset-serialization.md`: reloading a shared link
 * reproduces the generated dataset for that seed, not a specific manual
 * edit. The page is explicit about this in the UI copy so it never reads as
 * a bug.
 */
import { clamp, strictParseFloat, strictParseInt } from "@/lib/strict-number";

export const SCHEMA_VERSION = 1;

export const SEED_MIN = 0;
export const SEED_MAX = 9999;
export const DEFAULT_SEED = 42;

export const LEARNING_RATE_MIN = 0.001;
export const LEARNING_RATE_MAX = 1;
export const DEFAULT_LEARNING_RATE = 0.02;

export const POINT_COUNT_MIN = 8;
export const POINT_COUNT_MAX = 60;
export const DEFAULT_POINT_COUNT = 24;

export const NOISE_MIN = 0;
export const NOISE_MAX = 6;
export const DEFAULT_NOISE = 1.5;

export const DEFAULT_OUTLIERS = false;

export interface RegressionParams {
  seed: number;
  learningRate: number;
  pointCount: number;
  noise: number;
  outliers: boolean;
}

export function parseSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_SEED), SEED_MIN, SEED_MAX);
}

export function parseLearningRate(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_LEARNING_RATE), LEARNING_RATE_MIN, LEARNING_RATE_MAX);
}

export function parsePointCount(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_POINT_COUNT), POINT_COUNT_MIN, POINT_COUNT_MAX);
}

export function parseNoise(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_NOISE), NOISE_MIN, NOISE_MAX);
}

export function parseOutliers(raw: string | null | undefined): boolean {
  return raw === "1";
}

export function parseRegressionParams(searchParams: URLSearchParams): RegressionParams {
  return {
    seed: parseSeed(searchParams.get("seed")),
    learningRate: parseLearningRate(searchParams.get("learningRate")),
    pointCount: parsePointCount(searchParams.get("pointCount")),
    noise: parseNoise(searchParams.get("noise")),
    outliers: parseOutliers(searchParams.get("outliers")),
  };
}

export function serializeRegressionParams(
  current: URLSearchParams,
  next: Partial<RegressionParams>,
): string {
  const params = new URLSearchParams(current.toString());

  if (next.seed !== undefined) params.set("seed", String(next.seed));
  if (next.learningRate !== undefined) params.set("learningRate", String(next.learningRate));
  if (next.pointCount !== undefined) params.set("pointCount", String(next.pointCount));
  if (next.noise !== undefined) params.set("noise", String(next.noise));
  if (next.outliers !== undefined) params.set("outliers", next.outliers ? "1" : "0");

  return `?${params.toString()}`;
}
