/**
 * Strict numeric parsing for query-string input.
 *
 * `Number.parseInt`/`Number.parseFloat` silently accept partially numeric
 * strings ("42abc" -> 42, "0.1oops" -> 0.1), which turns typos into quiet
 * data corruption for state that round-trips through a shareable URL. These
 * helpers instead validate the *entire* trimmed string against an explicit
 * pattern and reject anything that doesn't fully match — a caller-supplied
 * default is used for both absent and invalid input.
 *
 * Documented behavior for the edge cases called out in review:
 * - Surrounding whitespace is trimmed ("  7  " is valid); internal
 *   whitespace ("4 2") is not.
 * - `strictParseInt` rejects decimals ("3.5") and exponential notation
 *   ("1e3") — an integer id like a seed has no unambiguous rounding
 *   convention, so it falls back to the default instead of guessing.
 * - `strictParseFloat` accepts decimals and exponential notation ("1e-3"),
 *   since that's standard notation for values like a learning rate.
 * - `NaN`, `Infinity` and `-Infinity` never match either pattern, so they
 *   always fall back to the default rather than propagating a non-finite
 *   number into calculations.
 */

const INTEGER_PATTERN = /^[+-]?\d+$/;
const FLOAT_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

export function strictParseInt(
  raw: string | null | undefined,
  fallback: number,
): number {
  if (raw === null || raw === undefined) {
    return fallback;
  }

  const trimmed = raw.trim();
  if (trimmed === "" || !INTEGER_PATTERN.test(trimmed)) {
    return fallback;
  }

  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function strictParseFloat(
  raw: string | null | undefined,
  fallback: number,
): number {
  if (raw === null || raw === undefined) {
    return fallback;
  }

  const trimmed = raw.trim();
  if (trimmed === "" || !FLOAT_PATTERN.test(trimmed)) {
    return fallback;
  }

  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function clamp(value: number, min: number, max: number): number {
  if (
    !Number.isFinite(value) ||
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min > max
  ) {
    throw new RangeError("clamp expects finite values with min <= max");
  }
  return Math.min(Math.max(value, min), max);
}
