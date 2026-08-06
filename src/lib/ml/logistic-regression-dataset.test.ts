import { describe, expect, it } from "vitest";
import {
  CLASS_COUNT,
  buildLogisticRegressionDataset,
  quantizeLogisticRegressionCoordinate,
} from "./logistic-regression-dataset";
import { parseLogisticRegressionParams } from "@/lib/params/logistic-regression-params";

function params(query: string) {
  return parseLogisticRegressionParams(new URLSearchParams(query));
}

describe("quantizeLogisticRegressionCoordinate", () => {
  it("rounds to two decimals", () => {
    expect(quantizeLogisticRegressionCoordinate(1.23456)).toBe(1.23);
  });

  it("rejects non-finite values", () => {
    expect(() => quantizeLogisticRegressionCoordinate(Infinity)).toThrow(RangeError);
    expect(() => quantizeLogisticRegressionCoordinate(NaN)).toThrow(RangeError);
  });
});

describe("buildLogisticRegressionDataset", () => {
  it("is deterministic for a given seed", () => {
    const p = params("seed=5&pointsPerGroup=10");
    expect(buildLogisticRegressionDataset(p)).toEqual(buildLogisticRegressionDataset(p));
  });

  it("always produces exactly two classes (labels 0 and 1)", () => {
    const points = buildLogisticRegressionDataset(params("pointsPerGroup=8"));
    expect(CLASS_COUNT).toBe(2);
    expect(points).toHaveLength(2 * 8);
    expect(new Set(points.map((point) => point.label))).toEqual(new Set([0, 1]));
  });

  it("quantizes every coordinate to two decimals", () => {
    const points = buildLogisticRegressionDataset(params("pointsPerGroup=20"));
    for (const point of points) {
      expect(point.x).toBe(Number(point.x.toFixed(2)));
      expect(point.y).toBe(Number(point.y.toFixed(2)));
    }
  });

  it("different seeds produce different datasets", () => {
    const a = buildLogisticRegressionDataset(params("pointsPerGroup=10&seed=1"));
    const b = buildLogisticRegressionDataset(params("pointsPerGroup=10&seed=2"));
    expect(a).not.toEqual(b);
  });

  it("a low spread yields near-perfectly-separable classes (degenerate case: linearly separable)", () => {
    const points = buildLogisticRegressionDataset(params("pointsPerGroup=30&spread=0.3"));
    const meanX = (label: number) =>
      points.filter((p) => p.label === label).reduce((sum, p) => sum + p.x, 0) /
      points.filter((p) => p.label === label).length;
    // The two blob centers sit at x=-3 and x=3 (see BLOB_CENTERS in datasets.ts);
    // at minimal spread the classes' x-means should stay close to those centers.
    expect(meanX(0)).toBeLessThan(0);
    expect(meanX(1)).toBeGreaterThan(0);
  });

  it("a high spread still produces a valid, finite dataset (degenerate case: heavy overlap)", () => {
    const points = buildLogisticRegressionDataset(params("pointsPerGroup=30&spread=4"));
    expect(points).toHaveLength(60);
    for (const point of points) {
      expect(Number.isFinite(point.x)).toBe(true);
      expect(Number.isFinite(point.y)).toBe(true);
    }
  });
});
