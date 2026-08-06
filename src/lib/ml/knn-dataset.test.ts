import { describe, expect, it } from "vitest";
import { BLOBS_CLASS_COUNT, buildKnnDataset, quantizeKnnCoordinate } from "./knn-dataset";
import { parseKnnParams } from "@/lib/params/knn-params";

function params(query: string) {
  return parseKnnParams(new URLSearchParams(query));
}

describe("quantizeKnnCoordinate", () => {
  it("rounds to two decimals", () => {
    expect(quantizeKnnCoordinate(1.23456)).toBe(1.23);
  });

  it("rejects non-finite values", () => {
    expect(() => quantizeKnnCoordinate(Infinity)).toThrow(RangeError);
    expect(() => quantizeKnnCoordinate(NaN)).toThrow(RangeError);
  });
});

describe("buildKnnDataset", () => {
  it("is deterministic for a given seed", () => {
    const p = params("seed=5&preset=blobs&pointsPerGroup=10");
    expect(buildKnnDataset(p)).toEqual(buildKnnDataset(p));
  });

  it("produces classCount * pointsPerGroup points with labels 0..classCount-1 for blobs", () => {
    const p = params("preset=blobs&pointsPerGroup=8");
    const points = buildKnnDataset(p);
    expect(points).toHaveLength(BLOBS_CLASS_COUNT * 8);
    const labels = new Set(points.map((point) => point.label));
    expect(labels).toEqual(new Set([0, 1, 2]));
  });

  it("produces 2 * pointsPerGroup points with labels 0 and 1 for circles", () => {
    const p = params("preset=circles&pointsPerGroup=15");
    const points = buildKnnDataset(p);
    expect(points).toHaveLength(30);
    const labels = new Set(points.map((point) => point.label));
    expect(labels).toEqual(new Set([0, 1]));
  });

  it("quantizes every coordinate to two decimals", () => {
    const points = buildKnnDataset(params("preset=blobs&pointsPerGroup=20"));
    for (const point of points) {
      expect(point.x).toBe(Number(point.x.toFixed(2)));
      expect(point.y).toBe(Number(point.y.toFixed(2)));
    }
  });

  it("xScale=1 leaves the dataset unscaled", () => {
    const unscaled = buildKnnDataset(params("preset=blobs&pointsPerGroup=10&xScale=1"));
    const explicit = buildKnnDataset(params("preset=blobs&pointsPerGroup=10"));
    expect(unscaled).toEqual(explicit);
  });

  it("xScale stretches only the x coordinate, never y", () => {
    const base = buildKnnDataset(params("preset=blobs&pointsPerGroup=10&seed=3"));
    const scaled = buildKnnDataset(params("preset=blobs&pointsPerGroup=10&seed=3&xScale=4"));

    expect(scaled.map((p) => p.y)).toEqual(base.map((p) => p.y));
    scaled.forEach((point, index) => {
      expect(point.x).toBeCloseTo(base[index].x * 4, 1);
    });
  });

  it("preset=iris returns the fixed real dataset: 150 points, 50 per class", () => {
    const points = buildKnnDataset(params("preset=iris"));
    expect(points).toHaveLength(150);
    for (const label of [0, 1, 2]) {
      expect(points.filter((p) => p.label === label)).toHaveLength(50);
    }
  });

  it("preset=iris ignores seed, pointsPerGroup, spread, and xScale", () => {
    const a = buildKnnDataset(params("preset=iris&seed=1&pointsPerGroup=5&spread=0.5&xScale=3"));
    const b = buildKnnDataset(params("preset=iris&seed=999&pointsPerGroup=100&spread=3&xScale=8"));
    expect(a).toEqual(b);
  });

  it("preset=iris values fall within the species' documented petal ranges", () => {
    const points = buildKnnDataset(params("preset=iris"));
    for (const point of points) {
      expect(point.x).toBeGreaterThan(0);
      expect(point.x).toBeLessThan(7);
      expect(point.y).toBeGreaterThan(0);
      expect(point.y).toBeLessThan(3);
    }
  });
});
