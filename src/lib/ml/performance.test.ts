import { describe, expect, it } from "vitest";
import { MAX_BOUNDARY_RESOLUTION, computeDecisionBoundaryGrid } from "./knn";
import { MAX_TREE_DEPTH, buildDecisionTree } from "./decision-tree";
import { MAX_ITERATIONS, computeElbowCurve, runKMeans, runKMeansMultiStart } from "./k-means";
import { GRADIENT_DESCENT_MAX_ITERATIONS, runGradientDescent } from "./linear-regression";
import { buildCorpus, rankDocuments } from "./tfidf";
import {
  decisionTreeFixture,
  kMeansFixture,
  kMeansMultiStartFixture,
  knnFixture,
  regressionFixture,
  tfidfFixture,
} from "./performance-fixtures";

/**
 * Performance regression gate. `/engineering` records the numbers this is
 * based on, measured with `performance.now()` on the same "max config"
 * inputs (see `performance-fixtures.ts`), on an Intel Core i5-13600KF dev
 * machine:
 *
 *   - KNN decision boundary (360 pts, 80x80 grid): ≈275 ms
 *   - Decision tree build (360 pts, max depth 10): ≈8 ms
 *   - K-means full run (360 pts, k=6, ≤100 iters):  ≈2 ms
 *   - K-means n_init=10 (360 pts, k=6, ≤100 iters each): ≈9 ms
 *   - K-means elbow curve (360 pts, k=1..6, n_init=10):   ≈28 ms
 *   - Gradient descent (60 pts, 500 iters):         <1 ms
 *   - TF-IDF corpus + ranking (6 docs, 240 chars):  ≈5 ms
 *
 * Thresholds below are ~5-10x those numbers, not a tight bound: CI runners
 * are frequently slower than a dev machine and single-sample wall-clock
 * timing is noisy. The goal is catching an accidental O(n) -> O(n^2) change
 * or similar, not policing normal fluctuation — see
 * docs/plan-de-mejoras.md, sección 1. Runs on every PR via `npm test`
 * (already required today) since each case finishes in well under a
 * second, unlike Playwright's `test:e2e`, which is the E2E job instead.
 */

describe("performance thresholds (max-config inputs, see /engineering)", () => {
  it("knn decision boundary stays within an order of magnitude of ~275ms", () => {
    const start = performance.now();
    computeDecisionBoundaryGrid(
      knnFixture.training,
      knnFixture.k,
      "euclidean",
      false,
      knnFixture.domainX,
      knnFixture.domainY,
      MAX_BOUNDARY_RESOLUTION,
    );
    expect(performance.now() - start).toBeLessThan(2000);
  });

  it("decision tree build stays within an order of magnitude of ~8ms", () => {
    const start = performance.now();
    buildDecisionTree(decisionTreeFixture.training, { maxDepth: MAX_TREE_DEPTH, minSamplesSplit: 2 });
    expect(performance.now() - start).toBeLessThan(200);
  });

  it("k-means full run stays within an order of magnitude of ~2ms", () => {
    const start = performance.now();
    runKMeans(kMeansFixture.points, kMeansFixture.initialCentroids, kMeansFixture.params.k, MAX_ITERATIONS);
    expect(performance.now() - start).toBeLessThan(100);
  });

  it("k-means n_init=10 stays within an order of magnitude of ~9ms", () => {
    const start = performance.now();
    runKMeansMultiStart(
      kMeansMultiStartFixture.points,
      kMeansMultiStartFixture.params.k,
      kMeansMultiStartFixture.params.seed,
      kMeansMultiStartFixture.params.init,
      kMeansMultiStartFixture.params.nInit,
      MAX_ITERATIONS,
    );
    expect(performance.now() - start).toBeLessThan(500);
  });

  it("k-means elbow curve (k=1..6, n_init=10) stays within an order of magnitude of ~28ms", () => {
    const start = performance.now();
    computeElbowCurve(
      kMeansMultiStartFixture.points,
      kMeansMultiStartFixture.kValues,
      kMeansMultiStartFixture.params.seed,
      kMeansMultiStartFixture.params.init,
      kMeansMultiStartFixture.params.nInit,
      MAX_ITERATIONS,
    );
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it("regression gradient descent stays within an order of magnitude of <1ms", () => {
    const start = performance.now();
    runGradientDescent(
      regressionFixture.dataset.points,
      { slope: 0, intercept: 0 },
      regressionFixture.params.learningRate,
      GRADIENT_DESCENT_MAX_ITERATIONS,
    );
    expect(performance.now() - start).toBeLessThan(50);
  });

  it("tf-idf corpus + ranking stays within an order of magnitude of ~5ms", () => {
    const start = performance.now();
    const corpus = buildCorpus(tfidfFixture.documents);
    rankDocuments(tfidfFixture.query, corpus);
    expect(performance.now() - start).toBeLessThan(200);
  });
});
