import { describe, expect, it } from "vitest";
import {
  MAX_TREE_DEPTH,
  buildDecisionTree,
  computeLeafRegions,
  countLeaves,
  evaluateAccuracy,
  findBestSplit,
  giniImpurity,
  predict,
  treeDepth,
  type LeafNode,
} from "./decision-tree";
import type { LabeledPoint2D } from "./point";

const twoClusters: LabeledPoint2D[] = [
  { x: 0, y: 0, label: 0 },
  { x: 1, y: 0, label: 0 },
  { x: 0, y: 1, label: 0 },
  { x: 10, y: 10, label: 1 },
  { x: 11, y: 10, label: 1 },
  { x: 10, y: 11, label: 1 },
];

describe("giniImpurity", () => {
  it("is 0 for a pure set", () => {
    expect(giniImpurity([{ x: 0, y: 0, label: 0 }, { x: 1, y: 1, label: 0 }])).toBe(0);
  });

  it("is 0.5 for an even two-class split", () => {
    const points: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 1, y: 0, label: 1 },
    ];
    expect(giniImpurity(points)).toBeCloseTo(0.5, 10);
  });

  it("matches the known formula for an uneven distribution", () => {
    // 3 of label 0, 1 of label 1 -> 1 - (0.75^2 + 0.25^2) = 0.375
    const points: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 1, y: 0, label: 0 },
      { x: 2, y: 0, label: 0 },
      { x: 3, y: 0, label: 1 },
    ];
    expect(giniImpurity(points)).toBeCloseTo(0.375, 10);
  });

  it("is 0 for an empty set by convention", () => {
    expect(giniImpurity([])).toBe(0);
  });
});

describe("findBestSplit", () => {
  it("finds the perfect split between two well-separated clusters", () => {
    const split = findBestSplit(twoClusters, 2);
    expect(split).not.toBeNull();
    expect(split?.gain).toBeCloseTo(giniImpurity(twoClusters), 10);
    expect(split?.left.every((p) => p.label === 0)).toBe(true);
    expect(split?.right.every((p) => p.label === 1)).toBe(true);
  });

  it("computes the expected gain for a known split", () => {
    // x: 0,1,2,3 labels: 0,1,1,0 — threshold 0.5 gives gain 0.1667 (worked by hand).
    const points: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 1, y: 0, label: 1 },
      { x: 2, y: 0, label: 1 },
      { x: 3, y: 0, label: 0 },
    ];
    // parent gini = 0.5; split at 0.5: left {label 0} gini 0, right {1,1,0} gini 0.4444
    // weighted = 0.75 * 0.4444 = 0.3333; gain = 0.1667
    const split = findBestSplit(points, 2);
    expect(split?.threshold).toBe(0.5);
    expect(split?.gain).toBeCloseTo(1 / 6, 4);
  });

  it("returns null when there are fewer points than minSamplesSplit", () => {
    expect(findBestSplit(twoClusters.slice(0, 1), 2)).toBeNull();
  });

  it("returns null when no candidate improves on the parent (duplicated, tied points)", () => {
    const points: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 0, y: 0, label: 1 },
      { x: 1, y: 0, label: 0 },
      { x: 1, y: 0, label: 1 },
    ];
    expect(findBestSplit(points, 2)).toBeNull();
  });

  it("returns null for constant features (both x and y identical)", () => {
    const points: LabeledPoint2D[] = [
      { x: 5, y: 5, label: 0 },
      { x: 5, y: 5, label: 1 },
      { x: 5, y: 5, label: 0 },
    ];
    expect(findBestSplit(points, 2)).toBeNull();
  });

  it("breaks equal-gain ties deterministically: earlier feature, then smaller threshold", () => {
    // A cross symmetric under swapping x and y: splitting on x at -0.5 or 0.5
    // ties, and splitting on y ties the same way — x wins (tried first), and
    // within x, the smaller threshold (-0.5) is encountered first.
    const points: LabeledPoint2D[] = [
      { x: -1, y: 0, label: 0 },
      { x: 1, y: 0, label: 1 },
      { x: 0, y: -1, label: 0 },
      { x: 0, y: 1, label: 1 },
    ];
    const split = findBestSplit(points, 2);
    expect(split?.feature).toBe("x");
    expect(split?.threshold).toBe(-0.5);
  });

  it("never mutates the input array", () => {
    const original = twoClusters.map((p) => ({ ...p }));
    findBestSplit(twoClusters, 2);
    expect(twoClusters).toEqual(original);
  });
});

describe("buildDecisionTree", () => {
  it("builds the expected small tree for two well-separated clusters", () => {
    const tree = buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });
    expect(tree.type).toBe("split");
    if (tree.type !== "split") throw new Error("unreachable");
    expect(tree.left.type).toBe("leaf");
    expect(tree.right.type).toBe("leaf");
    const left = tree.left as LeafNode;
    const right = tree.right as LeafNode;
    expect(new Set([left.predictedLabel, right.predictedLabel])).toEqual(new Set([0, 1]));
    expect(left.gini).toBe(0);
    expect(right.gini).toBe(0);
  });

  it("handles an empty dataset without throwing", () => {
    const tree = buildDecisionTree([], { maxDepth: 3, minSamplesSplit: 2 });
    expect(tree.type).toBe("leaf");
    expect((tree as LeafNode).predictedLabel).toBe(0);
    expect((tree as LeafNode).samples).toHaveLength(0);
  });

  it("returns a single pure leaf for a single-class dataset", () => {
    const points: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 3 },
      { x: 5, y: 5, label: 3 },
    ];
    const tree = buildDecisionTree(points, { maxDepth: 5, minSamplesSplit: 2 });
    expect(tree).toMatchObject({ type: "leaf", predictedLabel: 3, gini: 0 });
  });

  it("returns an impure leaf when features are constant", () => {
    const points: LabeledPoint2D[] = [
      { x: 1, y: 1, label: 0 },
      { x: 1, y: 1, label: 1 },
    ];
    const tree = buildDecisionTree(points, { maxDepth: 5, minSamplesSplit: 2 });
    expect(tree.type).toBe("leaf");
    expect((tree as LeafNode).gini).toBeCloseTo(0.5, 10);
  });

  it("returns an impure leaf for fully duplicated, differently-labeled samples", () => {
    const points: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 0, y: 0, label: 1 },
    ];
    const tree = buildDecisionTree(points, { maxDepth: 5, minSamplesSplit: 2 });
    expect(tree.type).toBe("leaf");
  });

  it("stops at maxDepth even when nodes are still impure", () => {
    // Three well-separated clusters need depth 2 to fully separate.
    const threeClusters: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 1, y: 0, label: 0 },
      { x: 10, y: 0, label: 1 },
      { x: 11, y: 0, label: 1 },
      { x: 20, y: 0, label: 2 },
      { x: 21, y: 0, label: 2 },
    ];
    const shallow = buildDecisionTree(threeClusters, { maxDepth: 1, minSamplesSplit: 2 });
    expect(treeDepth(shallow)).toBeLessThanOrEqual(1);
    expect(shallow.type).toBe("split");
    if (shallow.type === "split") {
      expect(shallow.left.type).toBe("leaf");
      expect(shallow.right.type).toBe("leaf");
    }

    const deep = buildDecisionTree(threeClusters, { maxDepth: 3, minSamplesSplit: 2 });
    expect(evaluateAccuracy(deep, threeClusters)).toBe(1);
  });

  it("stops splitting once minSamplesSplit exceeds the node size, even if impure and depth allows more", () => {
    const points: LabeledPoint2D[] = [
      { x: 0, y: 0, label: 0 },
      { x: 10, y: 0, label: 1 },
    ];
    const tree = buildDecisionTree(points, { maxDepth: 5, minSamplesSplit: 3 });
    expect(tree.type).toBe("leaf");
    expect((tree as LeafNode).gini).toBeCloseTo(0.5, 10);
  });

  it("never mutates the input dataset", () => {
    const original = twoClusters.map((p) => ({ ...p }));
    buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });
    expect(twoClusters).toEqual(original);
  });

  it("rejects invalid options", () => {
    expect(() => buildDecisionTree(twoClusters, { maxDepth: 0, minSamplesSplit: 2 })).toThrow(RangeError);
    expect(() =>
      buildDecisionTree(twoClusters, { maxDepth: MAX_TREE_DEPTH + 1, minSamplesSplit: 2 }),
    ).toThrow(RangeError);
    expect(() => buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 1 })).toThrow(RangeError);
    expect(() => buildDecisionTree(twoClusters, { maxDepth: 1.5, minSamplesSplit: 2 })).toThrow(RangeError);
  });
});

describe("predict", () => {
  const tree = buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });

  it("predicts the correct class and returns a root-to-leaf path", () => {
    const result = predict(tree, { x: 0.5, y: 0.5 });
    expect(result.predictedLabel).toBe(0);
    expect(result.path[0]).toBe(tree);
    expect(result.path[result.path.length - 1]).toBe(result.leaf);
    expect(result.leaf.type).toBe("leaf");
  });

  it("predicts the other class for a query near the other cluster", () => {
    const result = predict(tree, { x: 10.5, y: 10.5 });
    expect(result.predictedLabel).toBe(1);
  });

  it("path length equals depth + 1", () => {
    const result = predict(tree, { x: 0.5, y: 0.5 });
    expect(result.path).toHaveLength(result.leaf.depth + 1);
  });
});

describe("evaluateAccuracy", () => {
  it("is 1 for a tree that perfectly separates its training data", () => {
    const tree = buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });
    expect(evaluateAccuracy(tree, twoClusters)).toBe(1);
  });

  it("is 0 for an empty evaluation set", () => {
    const tree = buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });
    expect(evaluateAccuracy(tree, [])).toBe(0);
  });
});

describe("countLeaves / treeDepth", () => {
  it("counts leaves and reports max depth for a known tree", () => {
    const tree = buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });
    expect(countLeaves(tree)).toBe(2);
    expect(treeDepth(tree)).toBe(1);
  });

  it("reports depth 0 and a single leaf for a dataset that never splits", () => {
    const tree = buildDecisionTree([{ x: 0, y: 0, label: 0 }], { maxDepth: 3, minSamplesSplit: 2 });
    expect(countLeaves(tree)).toBe(1);
    expect(treeDepth(tree)).toBe(0);
  });
});

describe("computeLeafRegions", () => {
  it("partitions the domain into exactly as many rectangles as there are leaves", () => {
    const tree = buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });
    const regions = computeLeafRegions(tree, [-5, 20], [-5, 20]);
    expect(regions).toHaveLength(countLeaves(tree));
  });

  it("gives each region the bounds implied by its split", () => {
    const tree = buildDecisionTree(twoClusters, { maxDepth: 3, minSamplesSplit: 2 });
    expect(tree.type).toBe("split");
    if (tree.type !== "split") throw new Error("unreachable");

    const regions = computeLeafRegions(tree, [-5, 20], [-5, 20]);
    const leftRegion = regions.find((r) => r.leaf === tree.left);
    const rightRegion = regions.find((r) => r.leaf === tree.right);
    expect(leftRegion).toBeDefined();
    expect(rightRegion).toBeDefined();

    if (tree.feature === "x") {
      expect(leftRegion?.bounds.x1).toBe(tree.threshold);
      expect(rightRegion?.bounds.x0).toBe(tree.threshold);
    } else {
      expect(leftRegion?.bounds.y1).toBe(tree.threshold);
      expect(rightRegion?.bounds.y0).toBe(tree.threshold);
    }
  });

  it("returns a single region spanning the whole domain for an unsplit tree", () => {
    const tree = buildDecisionTree([{ x: 0, y: 0, label: 0 }], { maxDepth: 3, minSamplesSplit: 2 });
    const regions = computeLeafRegions(tree, [-1, 1], [-2, 2]);
    expect(regions).toEqual([{ bounds: { x0: -1, x1: 1, y0: -2, y1: 2 }, leaf: tree }]);
  });
});
