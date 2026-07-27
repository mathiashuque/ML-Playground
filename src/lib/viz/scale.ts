export interface Domain {
  min: number;
  max: number;
}

export const MAX_TICK_COUNT = 1_000;

/**
 * Computes a padded domain for an axis from a set of values. Guards the two
 * degenerate cases that would otherwise make a chart unreadable or divide by
 * zero downstream: no values (falls back to `[0, 1]`) and a zero-width
 * domain — every value identical — which is widened by 1 unit on each side
 * instead of collapsing every point onto the same pixel.
 */
export function computeDomain(values: readonly number[], padding = 0.1): Domain {
  if (!Number.isFinite(padding) || padding < 0) {
    throw new RangeError("padding must be finite and non-negative");
  }

  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }

  if (min === Infinity) {
    return { min: 0, max: 1 };
  }

  if (min === max) {
    const delta = Math.max(1, Math.abs(min) * 0.1);
    const lower = min - delta;
    const upper = max + delta;
    min = Number.isFinite(lower) ? lower : -Number.MAX_VALUE;
    max = Number.isFinite(upper) ? upper : Number.MAX_VALUE;
  }

  const span = max - min;
  const paddingAmount = span * padding;
  const paddedMin = min - paddingAmount;
  const paddedMax = max + paddingAmount;
  return {
    min: Number.isFinite(paddedMin) ? paddedMin : min,
    max: Number.isFinite(paddedMax) ? paddedMax : max,
  };
}

export type Scale = (value: number) => number;

/** Maps a domain to a pixel range. A zero-width domain falls back to the range midpoint. */
export function createLinearScale(domain: Domain, range: readonly [number, number]): Scale {
  if (
    !Number.isFinite(domain.min) ||
    !Number.isFinite(domain.max) ||
    !Number.isFinite(range[0]) ||
    !Number.isFinite(range[1])
  ) {
    throw new RangeError("scale domain and range must be finite");
  }

  const rangeMidpoint = (range[0] + range[1]) / 2;
  if (domain.max === domain.min) {
    return () => rangeMidpoint;
  }

  const magnitude = Math.max(Math.abs(domain.min), Math.abs(domain.max), 1);
  const normalizedMin = domain.min / magnitude;
  const normalizedSpan = domain.max / magnitude - normalizedMin;

  return (value: number) => {
    if (!Number.isFinite(value)) return rangeMidpoint;
    const ratio = (value / magnitude - normalizedMin) / normalizedSpan;
    const scaled = range[0] + ratio * (range[1] - range[0]);
    return Number.isFinite(scaled) ? scaled : rangeMidpoint;
  };
}

/** "Nice" tick values spanning a domain, for axis labels. */
export function computeTicks(domain: Domain, count = 5): number[] {
  if (!Number.isFinite(domain.min) || !Number.isFinite(domain.max)) {
    throw new RangeError("tick domain must be finite");
  }
  if (!Number.isSafeInteger(count) || count < 1 || count > MAX_TICK_COUNT) {
    throw new RangeError(`tick count must be an integer between 1 and ${MAX_TICK_COUNT}`);
  }
  if (domain.max <= domain.min || count === 1) {
    return [domain.min, domain.max];
  }
  return Array.from({ length: count }, (_, i) => {
    const ratio = i / (count - 1);
    return domain.min * (1 - ratio) + domain.max * ratio;
  });
}
