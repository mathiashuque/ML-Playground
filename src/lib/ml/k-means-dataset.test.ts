import { describe, expect, it } from "vitest";
import {
  BLOBS_GROUP_COUNT,
  OUTLIER_COUNT,
  buildKMeansDataset,
  quantizeKMeansCoordinate,
} from "./k-means-dataset";
import { parseKMeansParams } from "@/lib/params/k-means-params";

function params(query: string) {
  return parseKMeansParams(new URLSearchParams(query));
}

describe("quantizeKMeansCoordinate", () => {
  it("rounds to two decimals", () => {
    expect(quantizeKMeansCoordinate(1.23456)).toBe(1.23);
  });

  it("rejects non-finite values", () => {
    expect(() => quantizeKMeansCoordinate(Infinity)).toThrow(RangeError);
    expect(() => quantizeKMeansCoordinate(NaN)).toThrow(RangeError);
  });
});

describe("buildKMeansDataset", () => {
  it("is deterministic for a given seed", () => {
    const p = params("seed=5&preset=blobs&pointsPerGroup=10");
    expect(buildKMeansDataset(p)).toEqual(buildKMeansDataset(p));
  });

  it("produces groupCount * pointsPerGroup points for blobs, with no label field", () => {
    const points = buildKMeansDataset(params("preset=blobs&pointsPerGroup=8"));
    expect(points).toHaveLength(BLOBS_GROUP_COUNT * 8);
    for (const point of points) {
      expect(Object.keys(point).sort()).toEqual(["x", "y"]);
    }
  });

  it("produces 2 * pointsPerGroup points for circles", () => {
    const points = buildKMeansDataset(params("preset=circles&pointsPerGroup=15"));
    expect(points).toHaveLength(30);
    for (const point of points) {
      expect(Object.keys(point).sort()).toEqual(["x", "y"]);
    }
  });

  it("adds OUTLIER_COUNT extra points on top of the blobs for the outliers preset", () => {
    const blobs = buildKMeansDataset(params("preset=blobs&pointsPerGroup=8"));
    const withOutliers = buildKMeansDataset(params("preset=outliers&pointsPerGroup=8"));
    expect(withOutliers).toHaveLength(blobs.length + OUTLIER_COUNT);
  });

  it("quantizes every coordinate to two decimals", () => {
    const points = buildKMeansDataset(params("preset=outliers&pointsPerGroup=20"));
    for (const point of points) {
      expect(point.x).toBe(Number(point.x.toFixed(2)));
      expect(point.y).toBe(Number(point.y.toFixed(2)));
    }
  });

  it("falls back to blobs for an unknown preset value", () => {
    const fallback = buildKMeansDataset(params("preset=unknown&pointsPerGroup=8"));
    const blobs = buildKMeansDataset(params("preset=blobs&pointsPerGroup=8"));
    expect(fallback).toEqual(blobs);
  });
});
