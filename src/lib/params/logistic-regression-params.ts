/**
 * URL query parameters for the logistic regression demo's initial state.
 * Schema version 1.
 */
import { clamp, strictParseFloat, strictParseInt } from "@/lib/strict-number";

export const SCHEMA_VERSION = 1;

export const SEED_MIN = 0;
export const SEED_MAX = 9999;
export const DEFAULT_SEED = 42;

export const POINTS_PER_GROUP_MIN = 5;
export const POINTS_PER_GROUP_MAX = 120;
export const DEFAULT_POINTS_PER_GROUP = 40;

export const SPREAD_MIN = 0.3;
export const SPREAD_MAX = 4;
export const DEFAULT_SPREAD = 1.4;

export const LEARNING_RATE_MIN = 0.001;
export const LEARNING_RATE_MAX = 1;
export const DEFAULT_LEARNING_RATE = 0.1;

export const DEFAULT_SCALED = false;

export interface LogisticRegressionParams {
  seed: number;
  pointsPerGroup: number;
  spread: number;
  learningRate: number;
  scaled: boolean;
}

export function parseSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_SEED), SEED_MIN, SEED_MAX);
}

export function parsePointsPerGroup(raw: string | null | undefined): number {
  return clamp(
    strictParseInt(raw, DEFAULT_POINTS_PER_GROUP),
    POINTS_PER_GROUP_MIN,
    POINTS_PER_GROUP_MAX,
  );
}

export function parseSpread(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_SPREAD), SPREAD_MIN, SPREAD_MAX);
}

export function parseLearningRate(raw: string | null | undefined): number {
  return clamp(strictParseFloat(raw, DEFAULT_LEARNING_RATE), LEARNING_RATE_MIN, LEARNING_RATE_MAX);
}

export function parseScaled(raw: string | null | undefined): boolean {
  return raw === "1";
}

export function parseLogisticRegressionParams(
  searchParams: URLSearchParams,
): LogisticRegressionParams {
  return {
    seed: parseSeed(searchParams.get("seed")),
    pointsPerGroup: parsePointsPerGroup(searchParams.get("pointsPerGroup")),
    spread: parseSpread(searchParams.get("spread")),
    learningRate: parseLearningRate(searchParams.get("learningRate")),
    scaled: parseScaled(searchParams.get("scaled")),
  };
}
