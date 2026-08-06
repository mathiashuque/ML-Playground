import { describe, expect, it } from "vitest";
import { BLOBS_CLASS_COUNT, buildCompareDataset } from "./compare-dataset";
import { parseCompareParams } from "@/lib/params/compare-params";
import { buildKnnDataset } from "./knn-dataset";
import { buildDecisionTreeDataset } from "./decision-tree-dataset";
import { parseKnnParams } from "@/lib/params/knn-params";
import { parseDecisionTreeParams } from "@/lib/params/decision-tree-params";

function compareParams(query: string) {
  return parseCompareParams(new URLSearchParams(query));
}

describe("buildCompareDataset", () => {
  it("is deterministic for a given seed", () => {
    const p = compareParams("seed=5&preset=blobs&pointsPerGroup=10");
    expect(buildCompareDataset(p)).toEqual(buildCompareDataset(p));
  });

  it("produces classCount * pointsPerGroup points with labels 0..classCount-1 for blobs", () => {
    const p = compareParams("preset=blobs&pointsPerGroup=8");
    const points = buildCompareDataset(p);
    expect(points).toHaveLength(BLOBS_CLASS_COUNT * 8);
    expect(new Set(points.map((point) => point.label))).toEqual(new Set([0, 1, 2]));
  });

  it("produces 2 * pointsPerGroup points with labels 0 and 1 for circles", () => {
    const p = compareParams("preset=circles&pointsPerGroup=15");
    const points = buildCompareDataset(p);
    expect(points).toHaveLength(30);
    expect(new Set(points.map((point) => point.label))).toEqual(new Set([0, 1]));
  });

  it("matches what buildKnnDataset produces from the same seed/preset/pointsPerGroup/spread", () => {
    const query = "seed=11&preset=blobs&pointsPerGroup=20&spread=1.7";
    const compare = buildCompareDataset(compareParams(query));
    const knn = buildKnnDataset(parseKnnParams(new URLSearchParams(query)));
    expect(compare).toEqual(knn);
  });

  it("matches what buildDecisionTreeDataset produces from the same seed/preset/pointsPerGroup/spread", () => {
    const query = "seed=11&preset=circles&pointsPerGroup=20&spread=0.8";
    const compare = buildCompareDataset(compareParams(query));
    const tree = buildDecisionTreeDataset(parseDecisionTreeParams(new URLSearchParams(query)));
    expect(compare).toEqual(tree);
  });
});
