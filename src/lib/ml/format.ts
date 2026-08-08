/**
 * Shared number formatting so every demo shows non-finite results the same,
 * explicit way instead of leaking a raw `NaN` or `Infinity` into the UI.
 */
function assertDecimals(decimals: number): void {
  if (!Number.isSafeInteger(decimals) || decimals < 0 || decimals > 100) {
    throw new RangeError("decimals must be an integer between 0 and 100");
  }
}

export function formatNumber(value: number, decimals = 3): string {
  assertDecimals(decimals);
  if (Number.isNaN(value)) {
    return "indefinido";
  }
  if (!Number.isFinite(value)) {
    return value > 0 ? "∞" : "-∞";
  }
  return value.toFixed(decimals);
}

export function formatBoundedNumber(
  value: number,
  decimals = 2,
  maxAbsoluteValue = 1_000_000,
): string {
  if (Math.abs(value) >= maxAbsoluteValue) {
    return "fuera de escala";
  }
  return formatNumber(value, decimals);
}

export function formatMse(value: number): string {
  return formatBoundedNumber(value, 2);
}

export function formatPercent(value: number, decimals = 1): string {
  assertDecimals(decimals);
  if (Number.isNaN(value)) {
    return "indefinido";
  }
  if (!Number.isFinite(value)) {
    return value > 0 ? "∞" : "-∞";
  }
  return `${(value * 100).toFixed(decimals)}%`;
}
