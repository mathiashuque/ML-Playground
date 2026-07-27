/**
 * Reproducible-URL parameters for the linear regression sample playground.
 *
 * `seed` and `learningRate` are the shareable source of truth for the demo
 * state: parsing always falls back to a safe default instead of throwing,
 * because the values come from user-editable query strings.
 */
export const SEED_MIN = 0;
export const SEED_MAX = 9999;
export const DEFAULT_SEED = 42;

export const LEARNING_RATE_MIN = 0.001;
export const LEARNING_RATE_MAX = 1;
export const DEFAULT_LEARNING_RATE = 0.1;

export interface PlaygroundParams {
  seed: number;
  learningRate: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function parseSeed(raw: string | null | undefined): number {
  if (raw === null || raw === undefined || raw === "") {
    return DEFAULT_SEED;
  }

  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) {
    return DEFAULT_SEED;
  }

  return clamp(parsed, SEED_MIN, SEED_MAX);
}

export function parseLearningRate(raw: string | null | undefined): number {
  if (raw === null || raw === undefined || raw === "") {
    return DEFAULT_LEARNING_RATE;
  }

  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed)) {
    return DEFAULT_LEARNING_RATE;
  }

  return clamp(parsed, LEARNING_RATE_MIN, LEARNING_RATE_MAX);
}

export function parsePlaygroundParams(
  searchParams: URLSearchParams,
): PlaygroundParams {
  return {
    seed: parseSeed(searchParams.get("seed")),
    learningRate: parseLearningRate(searchParams.get("learningRate")),
  };
}

export function serializePlaygroundParams(
  current: URLSearchParams,
  next: Partial<PlaygroundParams>,
): string {
  const params = new URLSearchParams(current.toString());

  if (next.seed !== undefined) {
    params.set("seed", String(next.seed));
  }

  if (next.learningRate !== undefined) {
    params.set("learningRate", String(next.learningRate));
  }

  return `?${params.toString()}`;
}
