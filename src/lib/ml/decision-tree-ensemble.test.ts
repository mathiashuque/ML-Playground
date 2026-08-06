import { describe, expect, it } from "vitest";
import {
  N_TREES_MAX,
  N_TREES_MIN,
  bootstrapSample,
  buildDecisionTreeEnsemble,
  computeEnsembleDecisionBoundaryGrid,
  evaluateEnsembleAccuracy,
  predictEnsemble,
  type DecisionTreeEnsemble,
} from "./decision-tree-ensemble";
import { createSeededRandom } from "./random";
import type { TreeNode } from "./decision-tree";
import type { LabeledPoint2D } from "./point";

const twoClusters: LabeledPoint2D[] = [
  { x: 0, y: 0, label: 0 },
  { x: 1, y: 0, label: 0 },
  { x: 0, y: 1, label: 0 },
  { x: 1, y: 1, label: 0 },
  { x: 10, y: 10, label: 1 },
  { x: 11, y: 10, label: 1 },
  { x: 10, y: 11, label: 1 },
  { x: 11, y: 11, label: 1 },
];

// A noisier dataset (some overlap near the boundary) so bootstrap resamples
// can plausibly produce structurally different trees.
const noisyMix: LabeledPoint2D[] = [
  { x: 0, y: 0, label: 0 },
  { x: 1, y: 0, label: 0 },
  { x: 0, y: 1, label: 0 },
  { x: 2, y: 2, label: 0 },
  { x: 3, y: 1, label: 1 },
  { x: 1, y: 3, label: 1 },
  { x: 4, y: 4, label: 1 },
  { x: 5, y: 5, label: 1 },
  { x: 2, y: 4, label: 0 },
  { x: 4, y: 1, label: 1 },
  { x: 3, y: 3, label: 0 },
  { x: 1, y: 5, label: 1 },
];

const options = { maxDepth: 4, minSamplesSplit: 2, nTrees: 9, seed: 7 };

describe("bootstrapSample", () => {
  it("returns a sample of the same length as the input", () => {
    const rng = createSeededRandom(1);
    const sample = bootstrapSample(twoClusters, rng);
    expect(sample.length).toBe(twoClusters.length);
  });

  it("returns [] for an empty input", () => {
    const rng = createSeededRandom(1);
    expect(bootstrapSample([], rng)).toEqual([]);
  });

  it("every sampled point is one of the original points (with replacement)", () => {
    const rng = createSeededRandom(3);
    const sample = bootstrapSample(twoClusters, rng);
    for (const point of sample) {
      expect(twoClusters).toContainEqual(point);
    }
  });

  it("a constant rng of 0 picks the first point every time", () => {
    const rng = () => 0;
    const sample = bootstrapSample(twoClusters, rng);
    expect(sample.every((p) => p === twoClusters[0])).toBe(true);
  });

  it("a constant rng just under 1 picks the last point every time", () => {
    const rng = () => 0.999999;
    const sample = bootstrapSample(twoClusters, rng);
    expect(sample.every((p) => p === twoClusters[twoClusters.length - 1])).toBe(true);
  });

  it("does not mutate the input array", () => {
    const copy = twoClusters.map((p) => ({ ...p }));
    const rng = createSeededRandom(5);
    bootstrapSample(twoClusters, rng);
    expect(twoClusters).toEqual(copy);
  });

  it("rejects an rng that returns values outside [0, 1)", () => {
    expect(() => bootstrapSample(twoClusters, () => 1)).toThrow(RangeError);
    expect(() => bootstrapSample(twoClusters, () => -0.1)).toThrow(RangeError);
    expect(() => bootstrapSample(twoClusters, () => NaN)).toThrow(RangeError);
  });

  it("all-one-class bootstrap sample degenerate case: sampling only from a single-class subset", () => {
    const oneClass: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 1, y: 1, label: 0 },
    ];
    const rng = createSeededRandom(2);
    const sample = bootstrapSample(oneClass, rng);
    expect(sample.every((p) => p.label === 0)).toBe(true);
    expect(sample.length).toBe(2);
  });
});

describe("buildDecisionTreeEnsemble", () => {
  it("builds exactly nTrees trees", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, options);
    expect(ensemble.trees.length).toBe(options.nTrees);
  });

  it("is deterministic: same seed and inputs produce structurally identical ensembles", () => {
    const a = buildDecisionTreeEnsemble(noisyMix, options);
    const b = buildDecisionTreeEnsemble(noisyMix, options);
    expect(JSON.stringify(a.trees, mapReplacer)).toBe(JSON.stringify(b.trees, mapReplacer));
  });

  it("different seeds produce different bootstrap samples and, in general, different trees", () => {
    const a = buildDecisionTreeEnsemble(noisyMix, { ...options, seed: 1 });
    const b = buildDecisionTreeEnsemble(noisyMix, { ...options, seed: 2 });
    expect(JSON.stringify(a.trees, mapReplacer)).not.toBe(JSON.stringify(b.trees, mapReplacer));
  });

  it("trees within a single ensemble are not all identical to each other (bagging actually varies the data)", () => {
    const ensemble = buildDecisionTreeEnsemble(noisyMix, { ...options, nTrees: 9, seed: 11 });
    const serialized = ensemble.trees.map((tree) => JSON.stringify(tree, mapReplacer));
    const distinct = new Set(serialized);
    // Not every tree needs to differ, but a bagged ensemble over a nontrivial,
    // noisy dataset should not silently collapse into N identical trees.
    expect(distinct.size).toBeGreaterThan(1);
  });

  it("degenerate case: a tiny dataset (2 points) builds without throwing", () => {
    const tiny: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 1, y: 1, label: 1 },
    ];
    const ensemble = buildDecisionTreeEnsemble(tiny, { maxDepth: 2, minSamplesSplit: 2, nTrees: 5, seed: 1 });
    expect(ensemble.trees.length).toBe(5);
  });

  it("degenerate case: an empty dataset builds leaf-only trees without throwing", () => {
    const ensemble = buildDecisionTreeEnsemble([], { maxDepth: 2, minSamplesSplit: 2, nTrees: 3, seed: 1 });
    expect(ensemble.trees.length).toBe(3);
    expect(ensemble.trees.every((tree) => tree.type === "leaf")).toBe(true);
  });

  it("accepts the minimum nTrees (1)", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, { ...options, nTrees: N_TREES_MIN });
    expect(ensemble.trees.length).toBe(N_TREES_MIN);
  });

  it("accepts the maximum nTrees", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, { ...options, nTrees: N_TREES_MAX });
    expect(ensemble.trees.length).toBe(N_TREES_MAX);
  });

  it("rejects nTrees below the minimum, above the maximum, or non-integer", () => {
    expect(() => buildDecisionTreeEnsemble(twoClusters, { ...options, nTrees: 0 })).toThrow(RangeError);
    expect(() => buildDecisionTreeEnsemble(twoClusters, { ...options, nTrees: N_TREES_MAX + 1 })).toThrow(
      RangeError,
    );
    expect(() => buildDecisionTreeEnsemble(twoClusters, { ...options, nTrees: 2.5 })).toThrow(RangeError);
  });

  it("rejects a non-integer seed", () => {
    expect(() => buildDecisionTreeEnsemble(twoClusters, { ...options, seed: 1.5 })).toThrow(RangeError);
  });

  it("never mutates the input points", () => {
    const copy = twoClusters.map((p) => ({ ...p }));
    buildDecisionTreeEnsemble(twoClusters, options);
    expect(twoClusters).toEqual(copy);
  });
});

// Map fields (classCounts) don't serialize meaningfully via JSON.stringify by
// default; this replacer makes tree comparisons in tests exact instead of
// silently ignoring classCounts differences.
function mapReplacer(_key: string, value: unknown) {
  if (value instanceof Map) {
    return { __map: [...value.entries()].sort((a, b) => a[0] - b[0]) };
  }
  return value;
}

function leaf(predictedLabel: number): TreeNode {
  return {
    type: "leaf",
    depth: 0,
    samples: [],
    classCounts: new Map([[predictedLabel, 1]]),
    predictedLabel,
    gini: 0,
  };
}

function ensembleOf(labels: number[], seed = 0): DecisionTreeEnsemble {
  return { trees: labels.map((label) => leaf(label)), nTrees: labels.length, seed };
}

describe("predictEnsemble", () => {
  it("picks the label with the most votes", () => {
    const ensemble = ensembleOf([0, 0, 0, 1, 1]);
    const result = predictEnsemble(ensemble, { x: 0, y: 0 });
    expect(result.predictedLabel).toBe(0);
    expect(result.votes.get(0)).toBe(3);
    expect(result.votes.get(1)).toBe(2);
    expect(result.treePredictions).toEqual([0, 0, 0, 1, 1]);
  });

  it("breaks a tie in favor of the smallest label", () => {
    const ensemble = ensembleOf([0, 1, 0, 1]);
    const result = predictEnsemble(ensemble, { x: 0, y: 0 });
    expect(result.predictedLabel).toBe(0);
    expect(result.votes.get(0)).toBe(2);
    expect(result.votes.get(1)).toBe(2);
  });

  it("breaks a tie in favor of the smallest label even when the larger label appears first", () => {
    const ensemble = ensembleOf([2, 2, 1, 1]);
    const result = predictEnsemble(ensemble, { x: 0, y: 0 });
    expect(result.predictedLabel).toBe(1);
  });

  it("a single-tree ensemble just returns that tree's prediction", () => {
    const ensemble = ensembleOf([3]);
    const result = predictEnsemble(ensemble, { x: 0, y: 0 });
    expect(result.predictedLabel).toBe(3);
  });

  it("an ensemble with zero trees predicts label 0 (safe default, not reachable via buildDecisionTreeEnsemble)", () => {
    const ensemble = ensembleOf([]);
    const result = predictEnsemble(ensemble, { x: 0, y: 0 });
    expect(result.predictedLabel).toBe(0);
    expect(result.treePredictions).toEqual([]);
  });
});

describe("evaluateEnsembleAccuracy", () => {
  it("is 1 for a well-separated dataset with enough trees and depth", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, { maxDepth: 4, minSamplesSplit: 2, nTrees: 11, seed: 4 });
    expect(evaluateEnsembleAccuracy(ensemble, twoClusters)).toBe(1);
  });

  it("is 0 for an empty evaluation set", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, options);
    expect(evaluateEnsembleAccuracy(ensemble, [])).toBe(0);
  });
});

describe("computeEnsembleDecisionBoundaryGrid", () => {
  it("produces exactly resolution^2 cells", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, options);
    const grid = computeEnsembleDecisionBoundaryGrid(ensemble, [0, 12], [0, 12], 8);
    expect(grid.length).toBe(64);
  });

  it("labels cells near each cluster with that cluster's majority label", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, { maxDepth: 4, minSamplesSplit: 2, nTrees: 11, seed: 9 });
    const grid = computeEnsembleDecisionBoundaryGrid(ensemble, [-2, 14], [-2, 14], 20);
    const nearFirstCluster = grid.filter((cell) => cell.x < 4 && cell.y < 4);
    const nearSecondCluster = grid.filter((cell) => cell.x > 8 && cell.y > 8);
    expect(nearFirstCluster.every((cell) => cell.label === 0)).toBe(true);
    expect(nearSecondCluster.every((cell) => cell.label === 1)).toBe(true);
  });

  it("rejects zero, negative, non-integer, and excessive resolution", () => {
    const ensemble = buildDecisionTreeEnsemble(twoClusters, options);
    expect(() => computeEnsembleDecisionBoundaryGrid(ensemble, [0, 1], [0, 1], 0)).toThrow(RangeError);
    expect(() => computeEnsembleDecisionBoundaryGrid(ensemble, [0, 1], [0, 1], -5)).toThrow(RangeError);
    expect(() => computeEnsembleDecisionBoundaryGrid(ensemble, [0, 1], [0, 1], 2.5)).toThrow(RangeError);
    expect(() => computeEnsembleDecisionBoundaryGrid(ensemble, [0, 1], [0, 1], 1000)).toThrow(RangeError);
  });
});
