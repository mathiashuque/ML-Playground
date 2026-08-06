import { bench, describe } from "vitest";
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
 * Converts the ad hoc `performance.now()` benchmark from minifase 2.8 (see
 * `/engineering`, sección "Rendimiento") into a `vitest bench` suite, run
 * locally via `npx vitest bench` to track real numbers over time. Each case
 * reproduces the worst realistic input reachable from the UI — the same
 * "max config" the original measurements used (see `performance-fixtures.ts`).
 *
 * This file is NOT the CI gate: Vitest's `bench()` only ever reports timing
 * numbers, it has no pass/fail threshold of its own, and its results are
 * noisy by nature (shared runners, GC pauses, thermal throttling) — turning
 * that noise into a hard CI failure would be exactly the kind of flaky test
 * this testing minifase is trying to avoid elsewhere. The actual regression
 * gate is `performance.test.ts`, a plain Vitest test that runs these same
 * fixtures once through `performance.now()` and asserts against a
 * deliberately lax threshold. That test runs on every PR (`npm test` already
 * does); this bench file is opt-in and manual.
 */

describe("knn decision boundary (360 points, resolution 80x80)", () => {
  bench("computeDecisionBoundaryGrid", () => {
    computeDecisionBoundaryGrid(
      knnFixture.training,
      knnFixture.k,
      "euclidean",
      false,
      knnFixture.domainX,
      knnFixture.domainY,
      MAX_BOUNDARY_RESOLUTION,
    );
  });
});

describe("decision tree build (360 points, max depth)", () => {
  bench("buildDecisionTree", () => {
    buildDecisionTree(decisionTreeFixture.training, { maxDepth: MAX_TREE_DEPTH, minSamplesSplit: 2 });
  });
});

describe("k-means full run (360 points, k=6, up to 100 iterations)", () => {
  bench("runKMeans", () => {
    runKMeans(kMeansFixture.points, kMeansFixture.initialCentroids, kMeansFixture.params.k, MAX_ITERATIONS);
  });
});

describe("k-means n_init=10 (360 points, k=6, up to 100 iterations each)", () => {
  bench("runKMeansMultiStart", () => {
    runKMeansMultiStart(
      kMeansMultiStartFixture.points,
      kMeansMultiStartFixture.params.k,
      kMeansMultiStartFixture.params.seed,
      kMeansMultiStartFixture.params.init,
      kMeansMultiStartFixture.params.nInit,
      MAX_ITERATIONS,
    );
  });
});

describe("k-means elbow curve (360 points, k=1..6, n_init=10)", () => {
  bench("computeElbowCurve", () => {
    computeElbowCurve(
      kMeansMultiStartFixture.points,
      kMeansMultiStartFixture.kValues,
      kMeansMultiStartFixture.params.seed,
      kMeansMultiStartFixture.params.init,
      kMeansMultiStartFixture.params.nInit,
      MAX_ITERATIONS,
    );
  });
});

describe("regression gradient descent (60 points, 500 iterations)", () => {
  bench("runGradientDescent", () => {
    runGradientDescent(
      regressionFixture.dataset.points,
      { slope: 0, intercept: 0 },
      regressionFixture.params.learningRate,
      GRADIENT_DESCENT_MAX_ITERATIONS,
    );
  });
});

describe("tf-idf corpus + ranking (6 documents, 240 chars each)", () => {
  bench("buildCorpus + rankDocuments", () => {
    const corpus = buildCorpus(tfidfFixture.documents);
    rankDocuments(tfidfFixture.query, corpus);
  });
});
