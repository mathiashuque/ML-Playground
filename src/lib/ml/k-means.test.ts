import { describe, expect, it } from "vitest";
import {
  CONVERGENCE_THRESHOLD,
  MAX_ELBOW_K_COUNT,
  MAX_ITERATIONS,
  MAX_N_INIT,
  assignPoints,
  computeElbowCurve,
  computeInertia,
  deriveInitSeeds,
  initializeCentroids,
  maxCentroidShift,
  runKMeans,
  runKMeansMultiStart,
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

describe("deriveInitSeeds", () => {
  it("returns `count` seeds, offset 0 equal to the original seed", () => {
    expect(deriveInitSeeds(42, 4)).toEqual([42, 43, 44, 45]);
  });

  it("returns distinct seeds for distinct offsets", () => {
    const seeds = deriveInitSeeds(7, 5);
    expect(new Set(seeds).size).toBe(5);
  });

  it("returns exactly [seed] for count=1, matching the pre-existing single-run behavior", () => {
    expect(deriveInitSeeds(99, 1)).toEqual([99]);
  });
});

describe("runKMeansMultiStart", () => {
  // Four tight, far-apart 2-point clusters. With k=2 and Forgy ("random")
  // initialization, which pair of clusters gets picked as the two starting
  // centroids determines the final partition and its inertia: some seeds
  // draw two centroids from the *same* cluster pair (a much worse local
  // optimum after convergence) while others draw one from each side, so
  // this dataset is deliberately sensitive to the initial draw — the exact
  // failure mode `n_init` exists to mitigate.
  const points: Point2D[] = [
    { x: 0, y: 0 },
    { x: 0.1, y: 0 },
    { x: 0, y: 20 },
    { x: 0.1, y: 20 },
    { x: 20, y: 0 },
    { x: 20.1, y: 0 },
    { x: 20, y: 20 },
    { x: 20.1, y: 20 },
  ];
  const k = 2;
  const seed = 1;
  const nInit = 6;

  it("picks the run with strictly lowest final inertia among the n_init candidates", () => {
    const multiStart = runKMeansMultiStart(points, k, seed, "random", nInit, MAX_ITERATIONS);

    // Recompute every candidate independently via the already-tested
    // primitives (deriveInitSeeds + initializeCentroids + runKMeans) and
    // confirm multi-start's pick really is the minimum among them.
    const seeds = deriveInitSeeds(seed, nInit);
    const candidateFinalInertias = seeds.map((candidateSeed) => {
      const centroids = initializeCentroids(points, k, candidateSeed, "random");
      const result = runKMeans(points, centroids, k, MAX_ITERATIONS);
      return result.inertiaHistory[result.inertiaHistory.length - 1];
    });

    const expectedBestInertia = Math.min(...candidateFinalInertias);
    const actualFinalInertia = multiStart.inertiaHistory[multiStart.inertiaHistory.length - 1];

    expect(actualFinalInertia).toBeCloseTo(expectedBestInertia, 10);
    expect(multiStart.candidateFinalInertias).toEqual(candidateFinalInertias);
    // This dataset is constructed so not every seed converges to the same
    // optimum — otherwise the "picks the lowest" logic would be untested.
    expect(Math.max(...candidateFinalInertias)).toBeGreaterThan(expectedBestInertia + 1);
  });

  it("n_init=1 reproduces the pre-existing single-run result exactly", () => {
    const multiStart = runKMeansMultiStart(points, k, seed, "random", 1, MAX_ITERATIONS);
    const centroids = initializeCentroids(points, k, seed, "random");
    const single = runKMeans(points, centroids, k, MAX_ITERATIONS);

    expect(multiStart.centroids).toEqual(single.centroids);
    expect(multiStart.assignments).toEqual(single.assignments);
    expect(multiStart.seed).toBe(seed);
  });

  it("is deterministic: the same seed always picks the same winner", () => {
    const first = runKMeansMultiStart(points, k, seed, "random", nInit, MAX_ITERATIONS);
    const second = runKMeansMultiStart(points, k, seed, "random", nInit, MAX_ITERATIONS);
    expect(second).toEqual(first);
  });

  it("rejects nInit outside [1, MAX_N_INIT]", () => {
    expect(() => runKMeansMultiStart(points, k, seed, "random", 0, MAX_ITERATIONS)).toThrow(RangeError);
    expect(() => runKMeansMultiStart(points, k, seed, "random", MAX_N_INIT + 1, MAX_ITERATIONS)).toThrow(
      RangeError,
    );
  });
});

describe("computeElbowCurve", () => {
  // Three tight, far-apart clusters — a textbook case for the elbow method:
  // inertia should fall sharply from k=1 through k=3 (each new centroid
  // splits off a genuinely distinct group) and then flatten from k=3
  // onward (extra centroids can only subdivide already-tight clusters, a
  // much smaller inertia reduction).
  function makeCluster(cx: number, cy: number): Point2D[] {
    return [
      { x: cx, y: cy },
      { x: cx + 0.05, y: cy },
      { x: cx, y: cy + 0.05 },
      { x: cx - 0.05, y: cy },
    ];
  }
  const points: Point2D[] = [...makeCluster(0, 0), ...makeCluster(50, 0), ...makeCluster(25, 50)];

  it("is monotonically non-increasing and shows a sharp drop through k=3 then flattens", () => {
    const curve = computeElbowCurve(points, [1, 2, 3, 4, 5], 42, "kmeans++", 5, MAX_ITERATIONS);
    expect(curve.map((p) => p.k)).toEqual([1, 2, 3, 4, 5]);

    for (let i = 1; i < curve.length; i++) {
      expect(curve[i].inertia).toBeLessThanOrEqual(curve[i - 1].inertia + 1e-9);
    }

    const dropBeforeTrueK = curve[0].inertia - curve[2].inertia; // k=1 -> k=3
    const dropAfterTrueK = curve[2].inertia - curve[4].inertia; // k=3 -> k=5
    expect(dropAfterTrueK).toBeLessThan(dropBeforeTrueK * 0.05);
  });

  it("deduplicates and sorts k values regardless of input order", () => {
    const curve = computeElbowCurve(points, [3, 1, 3, 2], 42, "kmeans++", 3, MAX_ITERATIONS);
    expect(curve.map((p) => p.k)).toEqual([1, 2, 3]);
  });

  it("is deterministic for the same inputs", () => {
    const first = computeElbowCurve(points, [1, 2, 3], 42, "kmeans++", 4, MAX_ITERATIONS);
    const second = computeElbowCurve(points, [1, 2, 3], 42, "kmeans++", 4, MAX_ITERATIONS);
    expect(second).toEqual(first);
  });

  it("rejects an empty k list and more k values than MAX_ELBOW_K_COUNT", () => {
    expect(() => computeElbowCurve(points, [], 42, "kmeans++", 1, MAX_ITERATIONS)).toThrow(RangeError);
    const tooMany = Array.from({ length: MAX_ELBOW_K_COUNT + 1 }, (_, i) => i + 1);
    expect(() => computeElbowCurve(points, tooMany, 42, "kmeans++", 1, MAX_ITERATIONS)).toThrow(RangeError);
  });
});
