import { describe, expect, it } from "vitest";
import {
  CONVERGENCE_THRESHOLD,
  MAX_ITERATIONS,
  assignPoints,
  computeInertia,
  initializeCentroids,
  maxCentroidShift,
  runKMeans,
  updateCentroids,
} from "./k-means";
import type { Point2D } from "./point";

describe("assignPoints", () => {
  it("assigns each point to its nearest centroid", () => {
    const centroids: Point2D[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
    ];
    const points: Point2D[] = [
      { x: 1, y: 0 },
      { x: -1, y: 1 },
      { x: 9, y: 10 },
      { x: 11, y: 9 },
    ];
    expect(assignPoints(points, centroids)).toEqual([0, 0, 1, 1]);
  });

  it("breaks an exact-distance tie in favor of the lower centroid index", () => {
    const centroids: Point2D[] = [
      { x: -1, y: 0 },
      { x: 1, y: 0 },
    ];
    expect(assignPoints([{ x: 0, y: 0 }], centroids)).toEqual([0]);
  });

  it("handles an empty point set", () => {
    expect(assignPoints([], [{ x: 0, y: 0 }])).toEqual([]);
  });
});

describe("computeInertia", () => {
  it("sums squared distance from each point to its assigned centroid", () => {
    const points: Point2D[] = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 10, y: 10 },
      { x: 12, y: 10 },
    ];
    const centroids: Point2D[] = [
      { x: 1, y: 0 },
      { x: 11, y: 10 },
    ];
    const assignments = [0, 0, 1, 1];
    expect(computeInertia(points, centroids, assignments)).toBeCloseTo(4, 10);
  });

  it("is zero when every point sits exactly on its centroid", () => {
    const points: Point2D[] = [{ x: 3, y: 3 }];
    expect(computeInertia(points, [{ x: 3, y: 3 }], [0])).toBe(0);
  });
});

describe("updateCentroids", () => {
  it("moves each centroid to the mean of its assigned points", () => {
    const points: Point2D[] = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 10, y: 10 },
      { x: 12, y: 10 },
    ];
    const assignments = [0, 0, 1, 1];
    const previous: Point2D[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
    ];
    const result = updateCentroids(points, assignments, previous, 2);
    expect(result.centroids[0]).toEqual({ x: 1, y: 0 });
    expect(result.centroids[1]).toEqual({ x: 11, y: 10 });
    expect(result.resolvedEmptyClusters).toEqual([]);
  });

  it("never mutates its inputs", () => {
    const points: Point2D[] = [{ x: 0, y: 0 }, { x: 2, y: 0 }];
    const pointsCopy = points.map((p) => ({ ...p }));
    const previous: Point2D[] = [{ x: 0, y: 0 }];
    const previousCopy = previous.map((p) => ({ ...p }));
    updateCentroids(points, [0, 0], previous, 1);
    expect(points).toEqual(pointsCopy);
    expect(previous).toEqual(previousCopy);
  });

  it("reseeds an empty cluster with the worst-represented point, breaking ties by array order", () => {
    // Cluster 2's centroid (50, 50) is far from every point, so it starts empty.
    const points: Point2D[] = [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 10, y: 10 },
      { x: 10, y: 11 },
    ];
    const previous: Point2D[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 50, y: 50 },
    ];
    const assignments = assignPoints(points, previous);
    expect(assignments).toEqual([0, 0, 1, 1]);

    const result = updateCentroids(points, assignments, previous, 3);
    expect(result.resolvedEmptyClusters).toEqual([2]);
    // Points at index 1 and 3 are tied at distance 1 from their assigned
    // centroid; index 1 comes first in the array, so it wins the reseed.
    expect(result.centroids[2]).toEqual({ x: 0, y: 1 });
    expect(result.centroids[0]).toEqual({ x: 0, y: 0.5 });
    expect(result.centroids[1]).toEqual({ x: 10, y: 10.5 });
  });

  it("keeps a centroid's previous position when there are more empty clusters than points to reseed with", () => {
    const points: Point2D[] = [{ x: 0, y: 0 }];
    const previous: Point2D[] = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 9, y: 9 },
    ];
    const assignments = assignPoints(points, previous);
    const result = updateCentroids(points, assignments, previous, 3);
    expect(result.resolvedEmptyClusters.sort()).toEqual([1, 2]);
    // Only one point exists to reseed with; it resolves the first empty
    // cluster in ascending index order, the other keeps its previous spot.
    expect(result.centroids[1]).toEqual({ x: 0, y: 0 });
    expect(result.centroids[2]).toEqual({ x: 9, y: 9 });
  });

  it("rejects a non-positive or non-integer k", () => {
    expect(() => updateCentroids([{ x: 0, y: 0 }], [0], [{ x: 0, y: 0 }], 0)).toThrow(RangeError);
    expect(() => updateCentroids([{ x: 0, y: 0 }], [0], [{ x: 0, y: 0 }], 1.5)).toThrow(RangeError);
  });
});

describe("maxCentroidShift", () => {
  it("reports the largest single-centroid movement", () => {
    const previous: Point2D[] = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ];
    const next: Point2D[] = [
      { x: 0, y: 1 },
      { x: 14, y: 0 },
    ];
    expect(maxCentroidShift(previous, next)).toBeCloseTo(4, 10);
  });

  it("is zero for identical centroid sets", () => {
    const centroids: Point2D[] = [{ x: 1, y: 1 }];
    expect(maxCentroidShift(centroids, centroids)).toBe(0);
  });
});

describe("initializeCentroids", () => {
  const points: Point2D[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 20, y: 20 },
    { x: 21, y: 20 },
  ];

  it("random init is reproducible for the same seed and picks existing points", () => {
    const first = initializeCentroids(points, 3, 7, "random");
    const second = initializeCentroids(points, 3, 7, "random");
    expect(second).toEqual(first);
    for (const centroid of first) {
      expect(points).toContainEqual(centroid);
    }
  });

  it("kmeans++ init is reproducible for the same seed and picks existing points", () => {
    const first = initializeCentroids(points, 3, 7, "kmeans++");
    const second = initializeCentroids(points, 3, 7, "kmeans++");
    expect(second).toEqual(first);
    for (const centroid of first) {
      expect(points).toContainEqual(centroid);
    }
  });

  it("kmeans++ falls back to array order without NaN when every point coincides", () => {
    const identical: Point2D[] = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    const centroids = initializeCentroids(identical, 2, 1, "kmeans++");
    expect(centroids).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ]);
  });

  it("strips any extra fields (e.g. a label) from the source points", () => {
    const labeled = points.map((p) => ({ ...p, label: 0 }));
    const centroids = initializeCentroids(labeled, 2, 1, "random");
    for (const centroid of centroids) {
      expect(Object.keys(centroid).sort()).toEqual(["x", "y"]);
    }
  });

  it("rejects an empty point set and a non-positive k", () => {
    expect(() => initializeCentroids([], 1, 1, "random")).toThrow(RangeError);
    expect(() => initializeCentroids(points, 0, 1, "random")).toThrow(RangeError);
  });
});

describe("runKMeans", () => {
  // A,B start together, C is far away; with these initial centroids the
  // correct 2-cluster split only stabilizes on the 3rd Lloyd iteration —
  // see inline commentary for the by-hand derivation this pins down.
  const points: Point2D[] = [
    { x: 0, y: 0 }, // A
    { x: 1, y: 0 }, // B
    { x: 10, y: 0 }, // C
  ];
  const initialCentroids: Point2D[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];

  it("runs one full assign+update iteration when capped at 1", () => {
    const result = runKMeans(points, initialCentroids, 2, 1);
    expect(result.iterations).toBe(1);
    expect(result.converged).toBe(false);
    expect(result.centroids).toEqual([
      { x: 0, y: 0 },
      { x: 5.5, y: 0 },
    ]);
    expect(result.inertiaHistory).toHaveLength(2);
  });

  it("has not yet converged after 2 iterations", () => {
    const result = runKMeans(points, initialCentroids, 2, 2);
    expect(result.iterations).toBe(2);
    expect(result.converged).toBe(false);
    expect(result.centroids).toEqual([
      { x: 0.5, y: 0 },
      { x: 10, y: 0 },
    ]);
  });

  it("converges on the 3rd iteration and stops early", () => {
    const result = runKMeans(points, initialCentroids, 2, MAX_ITERATIONS);
    expect(result.converged).toBe(true);
    expect(result.iterations).toBe(3);
    expect(result.centroids).toEqual([
      { x: 0.5, y: 0 },
      { x: 10, y: 0 },
    ]);
    expect(result.assignments).toEqual([0, 0, 1]);
    expect(computeInertia(points, result.centroids, result.assignments)).toBeCloseTo(0.5, 10);
  });

  it("hits the iteration cap without converging when set to 0", () => {
    const result = runKMeans(points, initialCentroids, 2, 0);
    expect(result.iterations).toBe(0);
    expect(result.converged).toBe(false);
    expect(result.centroids).toEqual(initialCentroids);
    expect(result.inertiaHistory).toHaveLength(1);
  });

  it("rejects a maxIterations outside [0, MAX_ITERATIONS]", () => {
    expect(() => runKMeans(points, initialCentroids, 2, -1)).toThrow(RangeError);
    expect(() => runKMeans(points, initialCentroids, 2, MAX_ITERATIONS + 1)).toThrow(RangeError);
  });

  it("is deterministic: identical inputs produce identical output", () => {
    const first = runKMeans(points, initialCentroids, 2, MAX_ITERATIONS);
    const second = runKMeans(points, initialCentroids, 2, MAX_ITERATIONS);
    expect(second).toEqual(first);
  });

  it("never mutates the points or initial centroids it was given", () => {
    const pointsCopy = points.map((p) => ({ ...p }));
    const centroidsCopy = initialCentroids.map((p) => ({ ...p }));
    runKMeans(points, initialCentroids, 2, MAX_ITERATIONS);
    expect(points).toEqual(pointsCopy);
    expect(initialCentroids).toEqual(centroidsCopy);
  });
});

describe("CONVERGENCE_THRESHOLD", () => {
  it("is a small positive number", () => {
    expect(CONVERGENCE_THRESHOLD).toBeGreaterThan(0);
    expect(CONVERGENCE_THRESHOLD).toBeLessThan(0.01);
  });
});
