import { describe, expect, it } from "vitest";
import {
  BLOBS_CLASS_COUNT,
  buildDecisionTreeDataset,
  quantizeDecisionTreeCoordinate,
} from "./decision-tree-dataset";
import { parseDecisionTreeParams } from "@/lib/params/decision-tree-params";

function params(query: string) {
  return parseDecisionTreeParams(new URLSearchParams(query));
}

describe("quantizeDecisionTreeCoordinate", () => {
  it("rounds to two decimals", () => {
    expect(quantizeDecisionTreeCoordinate(1.23456)).toBe(1.23);
  });

  it("rejects non-finite values", () => {
    expect(() => quantizeDecisionTreeCoordinate(Infinity)).toThrow(RangeError);
    expect(() => quantizeDecisionTreeCoordinate(NaN)).toThrow(RangeError);
  });
});

describe("buildDecisionTreeDataset", () => {
  it("is deterministic for a given seed", () => {
    const p = params("seed=5&preset=blobs&pointsPerGroup=10");
    expect(buildDecisionTreeDataset(p)).toEqual(buildDecisionTreeDataset(p));
  });

  it("produces classCount * pointsPerGroup points with labels 0..classCount-1 for blobs", () => {
    const p = params("preset=blobs&pointsPerGroup=8");
    const points = buildDecisionTreeDataset(p);
    expect(points).toHaveLength(BLOBS_CLASS_COUNT * 8);
    const labels = new Set(points.map((point) => point.label));
    expect(labels).toEqual(new Set([0, 1, 2]));
  });

  it("produces 2 * pointsPerGroup points with labels 0 and 1 for circles", () => {
    const p = params("preset=circles&pointsPerGroup=15");
    const points = buildDecisionTreeDataset(p);
    expect(points).toHaveLength(30);
    const labels = new Set(points.map((point) => point.label));
    expect(labels).toEqual(new Set([0, 1]));
  });

  it("quantizes every coordinate to two decimals", () => {
    const points = buildDecisionTreeDataset(params("preset=blobs&pointsPerGroup=20"));
    for (const point of points) {
      expect(point.x).toBe(Number(point.x.toFixed(2)));
      expect(point.y).toBe(Number(point.y.toFixed(2)));
    }
  });

  it("different seeds produce different datasets", () => {
    const a = buildDecisionTreeDataset(params("preset=blobs&pointsPerGroup=10&seed=1"));
    const b = buildDecisionTreeDataset(params("preset=blobs&pointsPerGroup=10&seed=2"));
    expect(a).not.toEqual(b);
  });
});
