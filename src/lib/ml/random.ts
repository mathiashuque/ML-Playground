/**
 * Deterministic pseudo-randomness shared by every demo dataset generator.
 *
 * All demos accept a `seed` and must reproduce identical data/results for
 * the same seed, in the browser only (no `Math.random`). `createSeededRandom`
 * uses the mulberry32 algorithm: small, fast, and good enough for
 * visualization-scale datasets — not cryptographically secure, which is
 * irrelevant here.
 */
export type RandomSource = () => number;

export function createSeededRandom(seed: number): RandomSource {
  if (!Number.isSafeInteger(seed)) {
    throw new RangeError("seed must be a safe integer");
  }

  let state = (seed >>> 0) || 1;

  return function mulberry32() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomInRange(rng: RandomSource, min: number, max: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) {
    throw new RangeError("range bounds must be finite and max must be >= min");
  }

  const sample = rng();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError("random source must return values in [0, 1)");
  }

  const value = min + sample * (max - min);
  if (!Number.isFinite(value)) {
    throw new RangeError("range magnitude is too large to sample safely");
  }
  return value;
}

/** Standard normal sample via the Box–Muller transform. */
export function randomGaussian(rng: RandomSource, mean = 0, std = 1): number {
  if (!Number.isFinite(mean) || !Number.isFinite(std) || std < 0) {
    throw new RangeError("mean and standard deviation must be finite; std must be >= 0");
  }

  const firstSample = rng();
  const u2 = rng();
  if (
    !Number.isFinite(firstSample) ||
    firstSample < 0 ||
    firstSample >= 1 ||
    !Number.isFinite(u2) ||
    u2 < 0 ||
    u2 >= 1
  ) {
    throw new RangeError("random source must return values in [0, 1)");
  }

  const u1 = Math.max(firstSample, Number.EPSILON);
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const value = mean + z0 * std;
  if (!Number.isFinite(value)) {
    throw new RangeError("distribution parameters are too large to sample safely");
  }
  return value;
}

/** Fisher–Yates shuffle, deterministic for a given `rng`. Does not mutate `items`. */
export function shuffle<T>(items: readonly T[], rng: RandomSource): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const sample = rng();
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
      throw new RangeError("random source must return values in [0, 1)");
    }
    const j = Math.floor(sample * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
