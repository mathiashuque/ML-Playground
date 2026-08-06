/**
 * Reproducible-URL parameters for the fundamentos demo (module 1: data
 * splitting, module 2: classification metrics, module 3: under/overfitting).
 *
 * Schema version 1. Only generation/config parameters are shareable: `seed`,
 * the three split percentages, the confusion-matrix preset id, whether the
 * positive class is inverted, and the polynomial degree. Manual edits to the
 * confusion matrix counts are session-only, following the same reasoning as
 * regression's manual point edits (ADR 0004) and TF-IDF's document edits
 * (ADR 0005) — documented in ADR 0006.
 */
import { clamp, strictParseInt } from "@/lib/strict-number";
import { CONFUSION_PRESETS, DEFAULT_CONFUSION_PRESET_ID } from "@/lib/ml/classification-metrics";
import { MAX_POLYNOMIAL_DEGREE, MIN_POLYNOMIAL_DEGREE } from "@/lib/ml/polynomial-fit";

export const SCHEMA_VERSION = 1;

export const SEED_MIN = 0;
export const SEED_MAX = 9999;
export const DEFAULT_SEED = 7;

export const SPLIT_PERCENT_MIN = 0;
export const SPLIT_PERCENT_MAX = 100;
export const DEFAULT_TRAIN_PERCENT = 70;
export const DEFAULT_VALIDATION_PERCENT = 15;
export const DEFAULT_TEST_PERCENT = 15;

export const DEGREE_MIN = MIN_POLYNOMIAL_DEGREE;
export const DEGREE_MAX = MAX_POLYNOMIAL_DEGREE;
export const DEFAULT_DEGREE = 3;

export const DEFAULT_POSITIVE_INVERTED = false;

export interface FundamentalsParams {
  seed: number;
  trainPercent: number;
  validationPercent: number;
  testPercent: number;
  confusionPreset: string;
  positiveInverted: boolean;
  degree: number;
}

export function parseSeed(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_SEED), SEED_MIN, SEED_MAX);
}

function parsePercent(raw: string | null | undefined, fallback: number): number {
  return clamp(strictParseInt(raw, fallback), SPLIT_PERCENT_MIN, SPLIT_PERCENT_MAX);
}

export function parseTrainPercent(raw: string | null | undefined): number {
  return parsePercent(raw, DEFAULT_TRAIN_PERCENT);
}

export function parseValidationPercent(raw: string | null | undefined): number {
  return parsePercent(raw, DEFAULT_VALIDATION_PERCENT);
}

export function parseTestPercent(raw: string | null | undefined): number {
  return parsePercent(raw, DEFAULT_TEST_PERCENT);
}

export function parseConfusionPreset(raw: string | null | undefined): string {
  if (raw && CONFUSION_PRESETS.some((preset) => preset.id === raw)) {
    return raw;
  }
  return DEFAULT_CONFUSION_PRESET_ID;
}

export function parsePositiveInverted(raw: string | null | undefined): boolean {
  return raw === "1";
}

export function parseDegree(raw: string | null | undefined): number {
  return clamp(strictParseInt(raw, DEFAULT_DEGREE), DEGREE_MIN, DEGREE_MAX);
}

/**
 * Split percentages are parsed independently and clamped, but they will not
 * always sum to 100 (e.g. a hand-edited URL). Callers that need a valid
 * split must check `splitPercentagesSumTo100` themselves and fall back to
 * the defaults — this module only guarantees each field is in range.
 */
export function splitPercentagesSumTo100(params: {
  trainPercent: number;
  validationPercent: number;
  testPercent: number;
}): boolean {
  return params.trainPercent + params.validationPercent + params.testPercent === 100;
}

export function parseFundamentalsParams(searchParams: URLSearchParams): FundamentalsParams {
  const trainPercent = parseTrainPercent(searchParams.get("trainPercent"));
  const validationPercent = parseValidationPercent(searchParams.get("validationPercent"));
  const testPercent = parseTestPercent(searchParams.get("testPercent"));

  const validSplit = splitPercentagesSumTo100({ trainPercent, validationPercent, testPercent });

  return {
    seed: parseSeed(searchParams.get("seed")),
    trainPercent: validSplit ? trainPercent : DEFAULT_TRAIN_PERCENT,
    validationPercent: validSplit ? validationPercent : DEFAULT_VALIDATION_PERCENT,
    testPercent: validSplit ? testPercent : DEFAULT_TEST_PERCENT,
    confusionPreset: parseConfusionPreset(searchParams.get("confusionPreset")),
    positiveInverted: parsePositiveInverted(searchParams.get("positiveInverted")),
    degree: parseDegree(searchParams.get("degree")),
  };
}

export function serializeFundamentalsParams(
  current: URLSearchParams,
  next: Partial<FundamentalsParams>,
): string {
  const params = new URLSearchParams(current.toString());

  if (next.seed !== undefined) params.set("seed", String(next.seed));
  if (next.trainPercent !== undefined) params.set("trainPercent", String(next.trainPercent));
  if (next.validationPercent !== undefined) params.set("validationPercent", String(next.validationPercent));
  if (next.testPercent !== undefined) params.set("testPercent", String(next.testPercent));
  if (next.confusionPreset !== undefined) params.set("confusionPreset", next.confusionPreset);
  if (next.positiveInverted !== undefined) {
    params.set("positiveInverted", next.positiveInverted ? "1" : "0");
  }
  if (next.degree !== undefined) params.set("degree", String(next.degree));

  return `?${params.toString()}`;
}
