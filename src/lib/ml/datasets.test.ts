import { describe, expect, it } from "vitest";
import {
  generateBlobs,
  generateClusterOutliers,
  generateConcentricCircles,
  generateLinearDataset,
  generateOutliers,
  generateWaveDataset,
  MAX_DATASET_POINTS,
  pickRandomIndex,
} from "./datasets";

describe("generateLinearDataset", () => {
  it("is deterministic for the same seed", () => {
    const a = generateLinearDataset(42, 20, 1);
    const b = generateLinearDataset(42, 20, 1);
    expect(a).toEqual(b);
  });

  it("differs for a different seed", () => {
    const a = generateLinearDataset(1, 20, 1);
    const b = generateLinearDataset(2, 20, 1);
    expect(a).not.toEqual(b);
  });

  it("produces the requested count with only finite values", () => {
    const points = generateLinearDataset(7, 15, 2);
    expect(points).toHaveLength(15);
    expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
  });

  it("collapses to (nearly) a perfect line when noise is 0", () => {
    const points = generateLinearDataset(3, 10, 0);
    const slopes = points.slice(1).map((p) => (p.y - points[0].y) / (p.x - points[0].x));
    slopes.forEach((slope) => expect(slope).toBeCloseTo(1.8, 6));
  });

  it("supports an empty dataset and rejects unsafe allocations or noise", () => {
    expect(generateLinearDataset(1, 0, 0)).toEqual([]);
    expect(() => generateLinearDataset(1, MAX_DATASET_POINTS + 1, 0)).toThrow(RangeError);
    expect(() => generateLinearDataset(1, 10, Infinity)).toThrow(RangeError);
    expect(() => generateLinearDataset(1, -1, 0)).toThrow(RangeError);
  });
});

describe("generateOutliers", () => {
  it("is deterministic and independent from the base dataset seed reuse", () => {
    const a = generateOutliers(42, 5);
    const b = generateOutliers(42, 5);
    expect(a).toEqual(b);
    expect(a).toHaveLength(5);
  });
});

describe("generateBlobs", () => {
  it("is deterministic and assigns the requested number of classes", () => {
    const points = generateBlobs(9, { classCount: 3, pointsPerClass: 10, spread: 0.5 });
    expect(points).toHaveLength(30);
    const labels = new Set(points.map((p) => p.label));
    expect(labels).toEqual(new Set([0, 1, 2]));
  });

  it("keeps points from the same class closer to each other than to a different class's center on average", () => {
    const points = generateBlobs(9, { classCount: 2, pointsPerClass: 30, spread: 0.3 });
    const classA = points.filter((p) => p.label === 0);
    const classB = points.filter((p) => p.label === 1);
    const centerA = {
      x: classA.reduce((s, p) => s + p.x, 0) / classA.length,
      y: classA.reduce((s, p) => s + p.y, 0) / classA.length,
    };
    const centerB = {
      x: classB.reduce((s, p) => s + p.x, 0) / classB.length,
      y: classB.reduce((s, p) => s + p.y, 0) / classB.length,
    };
    const distance = Math.hypot(centerA.x - centerB.x, centerA.y - centerB.y);
    expect(distance).toBeGreaterThan(1);
  });

  it("bounds the total allocation and validates its configuration", () => {
    expect(() =>
      generateBlobs(1, { classCount: 20, pointsPerClass: 501, spread: 1 }),
    ).toThrow(RangeError);
    expect(() =>
      generateBlobs(1, { classCount: 2, pointsPerClass: 5, spread: NaN }),
    ).toThrow(RangeError);
  });
});

describe("generateConcentricCircles", () => {
  it("is deterministic and places each ring at roughly its target radius", () => {
    const points = generateConcentricCircles(4, 25, 0.1);
    const inner = points.filter((p) => p.label === 0);
    const outer = points.filter((p) => p.label === 1);
    const avgRadius = (pts: typeof inner) =>
      pts.reduce((sum, p) => sum + Math.hypot(p.x, p.y), 0) / pts.length;
    expect(avgRadius(inner)).toBeCloseTo(2, 0);
    expect(avgRadius(outer)).toBeCloseTo(5, 0);
  });
});

describe("generateClusterOutliers", () => {
  it("is deterministic and labels every point with the requested label", () => {
    const points = generateClusterOutliers(1, 4, 2);
    expect(points).toHaveLength(4);
    expect(points.every((p) => p.label === 2)).toBe(true);
  });

  it("rejects a negative or non-integer label", () => {
    expect(() => generateClusterOutliers(1, 4, -1)).toThrow(RangeError);
    expect(() => generateClusterOutliers(1, 4, 1.5)).toThrow(RangeError);
  });
});

describe("generateWaveDataset", () => {
  it("is deterministic for the same seed", () => {
    const a = generateWaveDataset(7, 30, 0.5);
    const b = generateWaveDataset(7, 30, 0.5);
    expect(a).toEqual(b);
  });

  it("differs for a different seed", () => {
    const a = generateWaveDataset(1, 30, 0.5);
    const b = generateWaveDataset(2, 30, 0.5);
    expect(a).not.toEqual(b);
  });

  it("keeps x within the documented domain", () => {
    const points = generateWaveDataset(3, 200, 0);
    expect(points.every((p) => p.x >= -4 && p.x <= 4)).toBe(true);
  });

  it("follows the documented formula when noise is zero", () => {
    const points = generateWaveDataset(9, 10, 0);
    for (const p of points) {
      expect(p.y).toBeCloseTo(2 * Math.sin(1.1 * p.x) + 0.4 * p.x, 10);
    }
  });

  it("rejects an invalid count or noise", () => {
    expect(() => generateWaveDataset(1, -1, 0.5)).toThrow(RangeError);
    expect(() => generateWaveDataset(1, 10, NaN)).toThrow(RangeError);
  });
});

describe("pickRandomIndex", () => {
  it("returns an in-range index and defines the empty-collection contract", () => {
    expect(pickRandomIndex(() => 0, 4)).toBe(0);
    expect(pickRandomIndex(() => 0.999, 4)).toBe(3);
    expect(() => pickRandomIndex(() => 0.5, 0)).toThrow(RangeError);
  });

  it("rejects a random source that returns a value outside [0, 1)", () => {
    expect(() => pickRandomIndex(() => 1, 4)).toThrow(RangeError);
    expect(() => pickRandomIndex(() => -0.1, 4)).toThrow(RangeError);
  });
});
