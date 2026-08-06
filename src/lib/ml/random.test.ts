import { describe, expect, it } from "vitest";
import { createSeededRandom, randomGaussian, randomInRange, shuffle } from "./random";

describe("createSeededRandom", () => {
  it("is deterministic for the same seed", () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    const sequenceA = Array.from({ length: 10 }, () => a());
    const sequenceB = Array.from({ length: 10 }, () => b());
    expect(sequenceA).toEqual(sequenceB);
  });

  it("produces different sequences for different seeds", () => {
    const a = createSeededRandom(1);
    const b = createSeededRandom(2);
    expect(a()).not.toBe(b());
  });

  it("always returns values in [0, 1)", () => {
    const rng = createSeededRandom(7);
    for (let i = 0; i < 1000; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("treats seed 0 the same as any other seed (no all-zero state)", () => {
    const rng = createSeededRandom(0);
    const values = Array.from({ length: 5 }, () => rng());
    expect(new Set(values).size).toBeGreaterThan(1);
  });

  it("rejects non-finite or fractional seeds", () => {
    expect(() => createSeededRandom(Infinity)).toThrow(RangeError);
    expect(() => createSeededRandom(NaN)).toThrow(RangeError);
    expect(() => createSeededRandom(1.5)).toThrow(RangeError);
  });
});

describe("randomInRange", () => {
  it("stays within [min, max)", () => {
    const rng = createSeededRandom(3);
    for (let i = 0; i < 200; i++) {
      const value = randomInRange(rng, -5, 5);
      expect(value).toBeGreaterThanOrEqual(-5);
      expect(value).toBeLessThan(5);
    }
  });

  it("accepts a constant range and rejects invalid bounds or sources", () => {
    expect(randomInRange(() => 0.5, 3, 3)).toBe(3);
    expect(() => randomInRange(() => 0.5, 4, 3)).toThrow(RangeError);
    expect(() => randomInRange(() => 1, 0, 1)).toThrow(RangeError);
  });

  it("rejects a finite range so large the sampled value overflows to Infinity", () => {
    expect(() =>
      randomInRange(() => 0.9999999, -Number.MAX_VALUE, Number.MAX_VALUE),
    ).toThrow(RangeError);
  });
});

describe("randomGaussian", () => {
  it("is deterministic for the same seed", () => {
    const rngA = createSeededRandom(9);
    const rngB = createSeededRandom(9);
    expect(randomGaussian(rngA, 0, 1)).toBe(randomGaussian(rngB, 0, 1));
  });

  it("never produces NaN even at the rng() === 0 edge", () => {
    const constantZero = () => 0;
    expect(Number.isNaN(randomGaussian(constantZero))).toBe(false);
  });

  it("rejects negative or non-finite distribution parameters", () => {
    expect(() => randomGaussian(() => 0.5, 0, -1)).toThrow(RangeError);
    expect(() => randomGaussian(() => 0.5, Infinity, 1)).toThrow(RangeError);
  });

  it("rejects a source whose second sample (u2) is out of [0, 1)", () => {
    let call = 0;
    const source = () => (call++ === 0 ? 0.5 : 1);
    expect(() => randomGaussian(source)).toThrow(RangeError);
  });

  it("rejects finite mean/std so large the sampled value overflows to Infinity", () => {
    expect(() => randomGaussian(() => 0.5, 0, Number.MAX_VALUE)).toThrow(RangeError);
  });
});

describe("shuffle", () => {
  it("is deterministic for the same seed", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = shuffle(items, createSeededRandom(11));
    const b = shuffle(items, createSeededRandom(11));
    expect(a).toEqual(b);
  });

  it("preserves the original array (no mutation) and all elements", () => {
    const items = [1, 2, 3, 4, 5];
    const result = shuffle(items, createSeededRandom(5));
    expect(items).toEqual([1, 2, 3, 4, 5]);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("rejects a source that returns a value outside [0, 1) mid-shuffle", () => {
    expect(() => shuffle([1, 2, 3], () => 1)).toThrow(RangeError);
  });

  it("returns a new empty array without consuming the random source", () => {
    let calls = 0;
    const source = () => {
      calls++;
      return 0.5;
    };
    const result = shuffle([], source);
    expect(result).toEqual([]);
    expect(calls).toBe(0);
  });
});
