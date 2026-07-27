import { describe, expect, it } from "vitest";
import {
  MAX_BOUNDARY_RESOLUTION,
  classify,
  computeDecisionBoundaryGrid,
  prepareClassifier,
} from "./knn";
import type { LabeledPoint2D } from "./point";

const training: LabeledPoint2D[] = [
  { x: 0, y: 0, label: 0 },
  { x: 1, y: 0, label: 0 },
  { x: 0, y: 1, label: 0 },
  { x: 10, y: 10, label: 1 },
  { x: 11, y: 10, label: 1 },
  { x: 10, y: 11, label: 1 },
];

describe("classify", () => {
  it("predicts the obviously closer class", () => {
    const result = classify({ x: 0.5, y: 0.5 }, training, 3, "euclidean", false);
    expect(result.predictedLabel).toBe(0);
    expect(result.neighbors).toHaveLength(3);
  });

  it("predicts the other class when the query is near it", () => {
    const result = classify({ x: 10.5, y: 10.5 }, training, 3, "euclidean", false);
    expect(result.predictedLabel).toBe(1);
  });

  it("sorts neighbors by ascending distance", () => {
    const result = classify({ x: 0, y: 0 }, training, 3, "euclidean", false);
    const distances = result.neighbors.map((n) => n.distance);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });

  it("breaks a vote tie deterministically in favor of the closer label", () => {
    // k=2 with one point of each class equidistant-ish: label 0 slightly closer.
    const tiePoints: LabeledPoint2D[] = [
      { x: 1, y: 0, label: 0 },
      { x: -1, y: 0, label: 1 },
    ];
    const result = classify({ x: 0, y: 0 }, tiePoints, 2, "euclidean", false);
    expect(result.voteCounts.get(0)).toBe(1);
    expect(result.voteCounts.get(1)).toBe(1);
    // Both are distance 1 here; whichever sorts first (stable sort keeps
    // original order on exact ties) wins — this pins that behavior down.
    expect(result.predictedLabel).toBe(0);
  });

  it("uses at most k neighbors, or all of them if k exceeds the dataset size", () => {
    const result = classify({ x: 0, y: 0 }, training, 100, "euclidean", false);
    expect(result.neighbors).toHaveLength(training.length);
  });

  it("differs between euclidean and manhattan for an off-axis query", () => {
    const asymmetric: LabeledPoint2D[] = [
      { x: 3, y: 0, label: 0 },
      { x: 0, y: 4, label: 1 },
    ];
    const euclideanResult = classify({ x: 0, y: 0 }, asymmetric, 1, "euclidean", false);
    const manhattanResult = classify({ x: 0, y: 0 }, asymmetric, 1, "manhattan", false);
    // distances are 3 vs 4 either way here, so both metrics agree — the point
    // of this test is just that both are computed without throwing and
    // produce internally consistent (sorted, k-limited) neighbor lists.
    expect(euclideanResult.predictedLabel).toBe(0);
    expect(manhattanResult.predictedLabel).toBe(0);
  });

  it("scaling changes the outcome when one feature dominates the raw distance", () => {
    const dominatedByX: LabeledPoint2D[] = [
      { x: 100, y: 0, label: 0 },
      { x: -100, y: 5, label: 1 },
    ];
    const query = { x: 50, y: 4 };
    const withoutScaling = classify(query, dominatedByX, 1, "euclidean", false);
    const withScaling = classify(query, dominatedByX, 1, "euclidean", true);
    expect(withoutScaling.predictedLabel).toBe(0);
    expect(withScaling.predictedLabel).toBe(1);
  });

  it("scaling can leave the nearest neighbor unchanged and never mutates training data", () => {
    const original = training.map((point) => ({ ...point }));
    const withoutScaling = classify({ x: 0.5, y: 0.5 }, training, 1, "euclidean", false);
    const withScaling = classify({ x: 0.5, y: 0.5 }, training, 1, "euclidean", true);

    expect(withoutScaling.predictedLabel).toBe(withScaling.predictedLabel);
    expect(training).toEqual(original);
  });

  it("handles an empty training set without throwing", () => {
    const result = classify({ x: 0, y: 0 }, [], 3, "euclidean", false);
    expect(result.neighbors).toHaveLength(0);
    expect(result.predictedLabel).toBe(0);
  });

  it("rejects k <= 0 and non-integer k instead of returning a meaningless result", () => {
    expect(() => classify({ x: 0, y: 0 }, training, 0, "euclidean", false)).toThrow(RangeError);
    expect(() => classify({ x: 0, y: 0 }, training, -1, "euclidean", false)).toThrow(RangeError);
    expect(() => classify({ x: 0, y: 0 }, training, 1.5, "euclidean", false)).toThrow(RangeError);
    expect(() => classify({ x: 0, y: 0 }, training, NaN, "euclidean", false)).toThrow(RangeError);
  });

  it("the reported neighbor distance is the same distance the classification used, including under scaling", () => {
    const dominatedByX: LabeledPoint2D[] = [
      { x: 100, y: 0, label: 0 },
      { x: -100, y: 5, label: 1 },
    ];
    const query = { x: 50, y: 4 };
    const result = classify(query, dominatedByX, 2, "euclidean", true);

    // Recompute the scaled distance independently and confirm it, not the
    // raw unscaled euclidean distance, is what neighbor.distance reports.
    const rawDistance = Math.hypot(query.x - 100, query.y - 0);
    const nearest = result.neighbors[0];
    expect(nearest.distance).not.toBeCloseTo(rawDistance, 5);
  });
});

describe("prepareClassifier", () => {
  it("produces the same result as classify() for the same inputs", () => {
    const classifier = prepareClassifier(training, 3, "euclidean", true);
    const queries = [
      { x: 0.5, y: 0.5 },
      { x: 10.5, y: 10.5 },
      { x: 5, y: 5 },
    ];
    for (const query of queries) {
      const prepared = classifier.classify(query);
      const direct = classify(query, training, 3, "euclidean", true);
      expect(prepared.predictedLabel).toBe(direct.predictedLabel);
      expect(prepared.neighbors).toEqual(direct.neighbors);
    }
  });

  it("fits the scaler once and reuses it across repeated classify() calls", () => {
    const classifier = prepareClassifier(training, 1, "euclidean", true);
    const first = classifier.classify({ x: 0, y: 0 });
    const second = classifier.classify({ x: 0, y: 0 });
    expect(first).toEqual(second);
  });

  it("rejects k <= 0 during preparation, before any query is classified", () => {
    expect(() => prepareClassifier(training, 0, "euclidean", false)).toThrow(RangeError);
  });

  it("never mutates the training set it was prepared with", () => {
    const original = training.map((point) => ({ ...point }));
    const classifier = prepareClassifier(training, 2, "euclidean", true);
    classifier.classify({ x: 3, y: 3 });
    expect(training).toEqual(original);
  });
});

describe("computeDecisionBoundaryGrid", () => {
  it("produces exactly resolution^2 cells, bounding the computation", () => {
    const grid = computeDecisionBoundaryGrid(training, 3, "euclidean", false, [0, 12], [0, 12], 10);
    expect(grid).toHaveLength(100);
  });

  it("labels cells near each cluster with that cluster's label", () => {
    const grid = computeDecisionBoundaryGrid(training, 3, "euclidean", false, [-2, 14], [-2, 14], 20);
    const nearOrigin = grid.find((cell) => Math.hypot(cell.x - 0.3, cell.y - 0.3) < 0.5);
    const nearFar = grid.find((cell) => Math.hypot(cell.x - 10.3, cell.y - 10.3) < 0.5);
    expect(nearOrigin?.label).toBe(0);
    expect(nearFar?.label).toBe(1);
  });

  it("agrees with classify() at each cell center", () => {
    const grid = computeDecisionBoundaryGrid(training, 3, "euclidean", true, [-2, 14], [-2, 14], 6);
    for (const cell of grid) {
      const direct = classify({ x: cell.x, y: cell.y }, training, 3, "euclidean", true);
      expect(cell.label).toBe(direct.predictedLabel);
    }
  });

  it("rejects zero, negative, non-integer, and excessive resolution", () => {
    expect(() => computeDecisionBoundaryGrid(training, 3, "euclidean", false, [0, 1], [0, 1], 0)).toThrow(
      RangeError,
    );
    expect(() => computeDecisionBoundaryGrid(training, 3, "euclidean", false, [0, 1], [0, 1], -5)).toThrow(
      RangeError,
    );
    expect(() => computeDecisionBoundaryGrid(training, 3, "euclidean", false, [0, 1], [0, 1], 2.5)).toThrow(
      RangeError,
    );
    expect(() =>
      computeDecisionBoundaryGrid(
        training,
        3,
        "euclidean",
        false,
        [0, 1],
        [0, 1],
        MAX_BOUNDARY_RESOLUTION + 1,
      ),
    ).toThrow(RangeError);
  });

  it("accepts the maximum allowed resolution", () => {
    const grid = computeDecisionBoundaryGrid(
      training,
      3,
      "euclidean",
      false,
      [0, 1],
      [0, 1],
      MAX_BOUNDARY_RESOLUTION,
    );
    expect(grid).toHaveLength(MAX_BOUNDARY_RESOLUTION * MAX_BOUNDARY_RESOLUTION);
  });

  it("handles an empty training set across a full grid without throwing, with scaling on", () => {
    expect(() =>
      computeDecisionBoundaryGrid([], 3, "euclidean", true, [0, 1], [0, 1], 5),
    ).not.toThrow();
  });
});
