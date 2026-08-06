import { describe, expect, it } from "vitest";
import { computeDomain, computeTicks, createLinearScale, MAX_TICK_COUNT } from "./scale";

describe("computeDomain", () => {
  it("pads a normal range of values", () => {
    const domain = computeDomain([0, 10], 0.1);
    expect(domain.min).toBeCloseTo(-1, 10);
    expect(domain.max).toBeCloseTo(11, 10);
  });

  it("falls back to [0, 1] for an empty input", () => {
    expect(computeDomain([])).toEqual({ min: 0, max: 1 });
  });

  it("widens a zero-width domain instead of collapsing to one point", () => {
    const domain = computeDomain([5, 5, 5]);
    expect(domain.max).toBeGreaterThan(domain.min);
  });

  it("ignores non-finite values", () => {
    const domain = computeDomain([1, NaN, Infinity, 3]);
    expect(domain.min).toBeLessThanOrEqual(1);
    expect(domain.max).toBeGreaterThanOrEqual(3);
  });

  it("keeps extreme finite values finite and rejects invalid padding", () => {
    const domain = computeDomain([-Number.MAX_VALUE, Number.MAX_VALUE]);
    expect(Number.isFinite(domain.min)).toBe(true);
    expect(Number.isFinite(domain.max)).toBe(true);
    expect(() => computeDomain([1, 2], -1)).toThrow(RangeError);
  });
});

describe("createLinearScale", () => {
  it("maps domain endpoints to range endpoints", () => {
    const scale = createLinearScale({ min: 0, max: 10 }, [0, 100]);
    expect(scale(0)).toBe(0);
    expect(scale(10)).toBe(100);
    expect(scale(5)).toBe(50);
  });

  it("falls back to the range midpoint for a zero-width domain", () => {
    const scale = createLinearScale({ min: 5, max: 5 }, [0, 100]);
    expect(scale(5)).toBe(50);
  });

  it("never returns a non-finite coordinate for extreme or non-finite input", () => {
    const scale = createLinearScale(
      { min: -Number.MAX_VALUE, max: Number.MAX_VALUE },
      [0, 100],
    );
    expect(scale(-Number.MAX_VALUE)).toBe(0);
    expect(scale(Number.MAX_VALUE)).toBe(100);
    expect(scale(Infinity)).toBe(50);
  });

  it("rejects a non-finite domain or range", () => {
    expect(() => createLinearScale({ min: Infinity, max: 10 }, [0, 100])).toThrow(RangeError);
    expect(() => createLinearScale({ min: 0, max: 10 }, [0, Infinity])).toThrow(RangeError);
  });
});

describe("computeTicks", () => {
  it("produces evenly spaced ticks including both endpoints", () => {
    const ticks = computeTicks({ min: 0, max: 100 }, 5);
    expect(ticks).toEqual([0, 25, 50, 75, 100]);
  });

  it("handles a degenerate domain", () => {
    expect(computeTicks({ min: 5, max: 5 })).toEqual([5, 5]);
  });

  it("returns finite ticks for an extreme domain and rejects invalid counts", () => {
    const ticks = computeTicks({ min: -Number.MAX_VALUE, max: Number.MAX_VALUE }, 5);
    expect(ticks.every(Number.isFinite)).toBe(true);
    expect(() => computeTicks({ min: 0, max: 1 }, 0)).toThrow(RangeError);
    expect(() => computeTicks({ min: 0, max: 1 }, MAX_TICK_COUNT + 1)).toThrow(
      RangeError,
    );
  });

  it("rejects a non-finite domain", () => {
    expect(() => computeTicks({ min: -Infinity, max: 1 })).toThrow(RangeError);
  });
});
