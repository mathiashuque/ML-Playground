import { parseKnnParams } from "@/lib/params/knn-params";
import { buildKnnDataset } from "./knn-dataset";
import { parseDecisionTreeParams } from "@/lib/params/decision-tree-params";
import { buildDecisionTreeDataset } from "./decision-tree-dataset";
import { K_MAX, K_MIN, parseKMeansParams } from "@/lib/params/k-means-params";
import { buildKMeansDataset } from "./k-means-dataset";
import { initializeCentroids } from "./k-means";
import { parseRegressionParams } from "@/lib/params/regression-params";
import { buildRegressionDataset } from "./regression-dataset";
import { MAX_DOCUMENTS, MAX_DOCUMENT_LENGTH, buildCorpus, vectorizeQuery } from "./tfidf";

/**
 * Shared "max config reachable from the UI" fixtures — the same worst-case
 * inputs the minifase 2.8 ad hoc benchmark used (see `/engineering`,
 * sección "Rendimiento"). Both `performance.bench.ts` (informational,
 * `npx vitest bench`) and `performance.test.ts` (the actual CI threshold
 * gate) build their inputs from here so the two never silently drift apart.
 */

export const knnFixture = {
  training: buildKnnDataset(parseKnnParams(new URLSearchParams("preset=blobs&pointsPerGroup=120"))),
  domainX: [-10, 10] as [number, number],
  domainY: [-10, 10] as [number, number],
  k: 5,
};

export const decisionTreeFixture = {
  training: buildDecisionTreeDataset(parseDecisionTreeParams(new URLSearchParams("preset=blobs&pointsPerGroup=120"))),
};

export const kMeansFixture = (() => {
  const params = parseKMeansParams(new URLSearchParams("preset=blobs&pointsPerGroup=120&k=6"));
  const points = buildKMeansDataset(params);
  const initialCentroids = initializeCentroids(points, params.k, params.seed, params.init);
  return { params, points, initialCentroids };
})();

/**
 * Max-config inputs for `runKMeansMultiStart` (`n_init`) and
 * `computeElbowCurve` (the elbow method sweep): same 360-point dataset as
 * `kMeansFixture`, `n_init` at its cap (`MAX_N_INIT`), and the elbow curve
 * swept over `K_MIN..K_MAX` (1..6 today) — the actual range the playground
 * computes, bounded by `MAX_ELBOW_K_COUNT`.
 */
export const kMeansMultiStartFixture = (() => {
  const params = parseKMeansParams(new URLSearchParams("preset=blobs&pointsPerGroup=120&k=6&nInit=10"));
  const points = buildKMeansDataset(params);
  const kValues = Array.from({ length: K_MAX - K_MIN + 1 }, (_, i) => K_MIN + i);
  return { params, points, kValues };
})();

export const regressionFixture = (() => {
  const params = parseRegressionParams(new URLSearchParams("pointCount=60"));
  const dataset = buildRegressionDataset(params);
  return { params, dataset };
})();

export const tfidfFixture = (() => {
  const documents = Array.from({ length: MAX_DOCUMENTS }, (_, i) =>
    `documento de referencia número ${i} `.repeat(Math.ceil(MAX_DOCUMENT_LENGTH / 30)).slice(0, MAX_DOCUMENT_LENGTH),
  );
  const corpus = buildCorpus(documents);
  const query = vectorizeQuery("documento de referencia", corpus);
  return { documents, corpus, query };
})();
