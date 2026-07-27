import { describe, expect, it } from "vitest";
import { createSeededRandom } from "./random";
import { splitDataset } from "./split";

describe("splitDataset", () => {
  const items = Array.from({ length: 100 }, (_, i) => i);

  it("is deterministic for the same seed", () => {
    const a = splitDataset(items, { train: 70, validation: 15, test: 15 }, createSeededRandom(1));
    const b = splitDataset(items, { train: 70, validation: 15, test: 15 }, createSeededRandom(1));
    expect(a).toEqual(b);
  });

  it("partitions add back up to the full dataset with no loss or duplication", () => {
    const result = splitDataset(items, { train: 60, validation: 20, test: 20 }, createSeededRandom(2));
    const total = result.train.length + result.validation.length + result.test.length;
    expect(total).toBe(items.length);

    const merged = [...result.train, ...result.validation, ...result.test].sort((a, b) => a - b);
    expect(merged).toEqual(items);
  });

  it("produces roughly proportional partition sizes", () => {
    const result = splitDataset(items, { train: 70, validation: 15, test: 15 }, createSeededRandom(3));
    expect(result.train.length).toBe(70);
    expect(result.validation.length).toBe(15);
    expect(result.test.length).toBe(15);
  });

  it("normalizes ratios that don't sum to 1", () => {
    const result = splitDataset(items, { train: 7, validation: 2, test: 1 }, createSeededRandom(4));
    expect(result.train.length).toBe(70);
    expect(result.validation.length).toBe(20);
    expect(result.test.length).toBe(10);
  });

  it("handles an empty dataset", () => {
    const result = splitDataset([], { train: 70, validation: 15, test: 15 }, createSeededRandom(5));
    expect(result).toEqual({ train: [], validation: [], test: [] });
  });

  it("rejects all-zero, negative, and non-finite ratios explicitly", () => {
    expect(() =>
      splitDataset(items, { train: 0, validation: 0, test: 0 }, createSeededRandom(6)),
    ).toThrow(RangeError);
    expect(() =>
      splitDataset(items, { train: -1, validation: 1, test: 1 }, createSeededRandom(6)),
    ).toThrow(RangeError);
    expect(() =>
      splitDataset(items, { train: Infinity, validation: 1, test: 1 }, createSeededRandom(6)),
    ).toThrow(RangeError);
  });

  it("assigns the rounding remainder without loss on a tiny dataset", () => {
    const result = splitDataset(
      [0, 1],
      { train: 1, validation: 1, test: 1 },
      createSeededRandom(7),
    );
    expect(result.train).toHaveLength(1);
    expect(result.validation).toHaveLength(1);
    expect(result.test).toHaveLength(0);
    expect([...result.train, ...result.validation, ...result.test].sort()).toEqual([0, 1]);
  });
});
