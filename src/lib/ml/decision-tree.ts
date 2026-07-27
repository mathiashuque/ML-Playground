import type { LabeledPoint2D, Point2D } from "./point";

/**
 * Small, readable CART classifier restricted to axis-aligned binary splits
 * on the two features every demo dataset already has (`x`, `y`). Not a
 * general-purpose tree: no pruning, no categorical features, no regression
 * targets — see `docs/decisions/0002-educational-ml-implementations.md`.
 */
export type SplitFeature = "x" | "y";

export const FEATURES: readonly SplitFeature[] = ["x", "y"];

/** Depth is 0 at the root; a leaf's `depth` is how many splits separate it from the root. */
export interface LeafNode {
  type: "leaf";
  depth: number;
  samples: LabeledPoint2D[];
  classCounts: Map<number, number>;
  predictedLabel: number;
  gini: number;
}

export interface SplitNode {
  type: "split";
  depth: number;
  feature: SplitFeature;
  threshold: number;
  gini: number;
  sampleCount: number;
  gain: number;
  left: TreeNode;
  right: TreeNode;
}

export type TreeNode = LeafNode | SplitNode;

export interface DecisionTreeOptions {
  maxDepth: number;
  minSamplesSplit: number;
}

/**
 * Cap on `maxDepth`. This implementation re-sorts each node's own subset of
 * points per candidate feature (see `findBestSplit`), so building costs
 * roughly `O(maxDepth * n log n)`; a tree can also never have more leaves
 * than training points, so depth alone doesn't runaway node count. The cap
 * exists mainly so the tree diagram (rendered as nested, indented markup)
 * stays legible rather than for a performance emergency.
 */
export const MAX_TREE_DEPTH = 10;

function assertOptions(options: DecisionTreeOptions): void {
  if (!Number.isSafeInteger(options.maxDepth) || options.maxDepth < 1 || options.maxDepth > MAX_TREE_DEPTH) {
    throw new RangeError(`maxDepth must be a safe integer between 1 and ${MAX_TREE_DEPTH}`);
  }
  if (!Number.isSafeInteger(options.minSamplesSplit) || options.minSamplesSplit < 2) {
    throw new RangeError("minSamplesSplit must be a safe integer >= 2");
  }
}

/** Gini impurity of a set of points. An empty set is defined as perfectly pure (0). */
export function giniImpurity(points: readonly LabeledPoint2D[]): number {
  if (points.length === 0) return 0;

  const counts = new Map<number, number>();
  for (const point of points) {
    counts.set(point.label, (counts.get(point.label) ?? 0) + 1);
  }

  let sumOfSquares = 0;
  for (const count of counts.values()) {
    const proportion = count / points.length;
    sumOfSquares += proportion * proportion;
  }
  return 1 - sumOfSquares;
}

function classCounts(points: readonly LabeledPoint2D[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const point of points) {
    counts.set(point.label, (counts.get(point.label) ?? 0) + 1);
  }
  return counts;
}

/** Ties go to the smallest label — ascending iteration plus a strict `>` comparison. */
function majorityLabel(counts: Map<number, number>): number {
  const labels = [...counts.keys()].sort((a, b) => a - b);
  if (labels.length === 0) return 0;

  let bestLabel = labels[0];
  let bestCount = counts.get(bestLabel) ?? 0;
  for (const label of labels.slice(1)) {
    const count = counts.get(label) ?? 0;
    if (count > bestCount) {
      bestCount = count;
      bestLabel = label;
    }
  }
  return bestLabel;
}

function makeLeaf(points: readonly LabeledPoint2D[], depth: number): LeafNode {
  const counts = classCounts(points);
  return {
    type: "leaf",
    depth,
    samples: points.slice(),
    classCounts: counts,
    predictedLabel: majorityLabel(counts),
    gini: giniImpurity(points),
  };
}

/**
 * A split whose weighted-Gini gain is this small is treated as "no gain" —
 * floating point sums over the same finite inputs can land a hair off exact
 * zero without it being a meaningful improvement.
 */
const MIN_GAIN = 1e-9;

export interface SplitCandidate {
  feature: SplitFeature;
  threshold: number;
  gain: number;
  left: LabeledPoint2D[];
  right: LabeledPoint2D[];
}

/**
 * Finds the best axis-aligned binary split by weighted Gini gain among
 * midpoint thresholds between consecutive distinct values of each feature.
 * Returns `null` when fewer than `minSamplesSplit` points are available, or
 * when no candidate improves on the parent's impurity (constant features and
 * fully duplicated samples naturally fall into this case, since they produce
 * no candidate thresholds at all).
 *
 * Deterministic tie-break: features are tried in the fixed order `FEATURES`
 * (`x` then `y`), thresholds ascending within a feature, and a candidate only
 * replaces the current best on a *strictly greater* gain — so among
 * equal-gain candidates, the first one encountered in that fixed order wins
 * (earlier feature, then smaller threshold). This never depends on object or
 * Map iteration order.
 */
export function findBestSplit(
  points: readonly LabeledPoint2D[],
  minSamplesSplit: number,
): SplitCandidate | null {
  if (points.length < minSamplesSplit) return null;

  const parentGini = giniImpurity(points);
  let best: SplitCandidate | null = null;

  for (const feature of FEATURES) {
    const sorted = points.slice().sort((a, b) => a[feature] - b[feature]);

    for (let i = 0; i < sorted.length - 1; i++) {
      const currentValue = sorted[i][feature];
      const nextValue = sorted[i + 1][feature];
      if (currentValue === nextValue) continue;

      const threshold = (currentValue + nextValue) / 2;
      const left = sorted.slice(0, i + 1);
      const right = sorted.slice(i + 1);
      const weightedGini =
        (left.length / sorted.length) * giniImpurity(left) +
        (right.length / sorted.length) * giniImpurity(right);
      const gain = parentGini - weightedGini;

      if (gain > (best?.gain ?? -Infinity)) {
        best = { feature, threshold, gain, left, right };
      }
    }
  }

  return best && best.gain > MIN_GAIN ? best : null;
}

function buildNode(points: LabeledPoint2D[], depth: number, options: DecisionTreeOptions): TreeNode {
  if (points.length === 0) {
    return makeLeaf(points, depth);
  }

  const counts = classCounts(points);
  const isPure = counts.size <= 1;
  if (isPure || depth >= options.maxDepth || points.length < options.minSamplesSplit) {
    return makeLeaf(points, depth);
  }

  const split = findBestSplit(points, options.minSamplesSplit);
  if (!split) {
    return makeLeaf(points, depth);
  }

  return {
    type: "split",
    depth,
    feature: split.feature,
    threshold: split.threshold,
    gini: giniImpurity(points),
    sampleCount: points.length,
    gain: split.gain,
    left: buildNode(split.left, depth + 1, options),
    right: buildNode(split.right, depth + 1, options),
  };
}

/** Builds a CART classification tree. Never mutates `points`. */
export function buildDecisionTree(points: readonly LabeledPoint2D[], options: DecisionTreeOptions): TreeNode {
  assertOptions(options);
  return buildNode(points.slice(), 0, options);
}

export interface PredictionResult {
  /** Root-to-leaf path, inclusive of both ends. */
  path: TreeNode[];
  leaf: LeafNode;
  predictedLabel: number;
}

/** Classifies `point` by walking the tree; `<= threshold` goes left, per `buildDecisionTree`'s split convention. */
export function predict(tree: TreeNode, point: Point2D): PredictionResult {
  const path: TreeNode[] = [];
  let current = tree;
  while (current.type === "split") {
    path.push(current);
    current = point[current.feature] <= current.threshold ? current.left : current.right;
  }
  path.push(current);
  return { path, leaf: current, predictedLabel: current.predictedLabel };
}

/** Fraction of `points` the tree classifies correctly. Not a generalization estimate — it's the same data the tree was built from. */
export function evaluateAccuracy(tree: TreeNode, points: readonly LabeledPoint2D[]): number {
  if (points.length === 0) return 0;
  let correct = 0;
  for (const point of points) {
    if (predict(tree, point).predictedLabel === point.label) correct++;
  }
  return correct / points.length;
}

export function countLeaves(node: TreeNode): number {
  return node.type === "leaf" ? 1 : countLeaves(node.left) + countLeaves(node.right);
}

export function treeDepth(node: TreeNode): number {
  return node.type === "leaf" ? node.depth : Math.max(treeDepth(node.left), treeDepth(node.right));
}

export interface LeafRegion {
  bounds: { x0: number; x1: number; y0: number; y1: number };
  leaf: LeafNode;
}

/**
 * Partitions a bounding box into the tree's leaf regions by walking splits
 * and narrowing the box on each branch — the exact rectangles CART carves
 * out, not a sampled approximation like KNN's decision-boundary grid
 * (`computeDecisionBoundaryGrid` in `knn.ts`), since a tree's regions
 * already *are* axis-aligned rectangles.
 */
export function computeLeafRegions(
  tree: TreeNode,
  domainX: readonly [number, number],
  domainY: readonly [number, number],
): LeafRegion[] {
  const regions: LeafRegion[] = [];

  function walk(node: TreeNode, x0: number, x1: number, y0: number, y1: number): void {
    if (node.type === "leaf") {
      regions.push({ bounds: { x0, x1, y0, y1 }, leaf: node });
      return;
    }
    if (node.feature === "x") {
      walk(node.left, x0, node.threshold, y0, y1);
      walk(node.right, node.threshold, x1, y0, y1);
    } else {
      walk(node.left, x0, x1, y0, node.threshold);
      walk(node.right, x0, x1, node.threshold, y1);
    }
  }

  walk(tree, domainX[0], domainX[1], domainY[0], domainY[1]);
  return regions;
}
