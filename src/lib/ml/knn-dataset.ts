import { generateBlobs, generateConcentricCircles } from "./datasets";
import { IRIS_PETAL_DATASET } from "./iris-dataset";
import type { LabeledPoint2D } from "./point";
import type { KnnParams } from "@/lib/params/knn-params";

export const KNN_COORDINATE_DECIMALS = 2;

/** Fixed class count for the blobs preset — matches `BLOB_CENTERS` in `datasets.ts`. */
export const BLOBS_CLASS_COUNT = 3;

export function quantizeKnnCoordinate(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("KNN coordinates must be finite");
  }
  return Number(value.toFixed(KNN_COORDINATE_DECIMALS));
}

function quantizePoint(point: LabeledPoint2D): LabeledPoint2D {
  return {
    x: quantizeKnnCoordinate(point.x),
    y: quantizeKnnCoordinate(point.y),
    label: point.label,
  };
}

/**
 * Stretches x by `xScale`, simulating a feature measured on a different
 * scale from y (e.g. meters vs. millimeters) — the classic case for why
 * standardization matters to a distance-based classifier. `xScale === 1`
 * (the default) leaves the dataset undistorted; skipping the map entirely in
 * that case avoids new object identity churn for the common case.
 */
function applyXScale(points: LabeledPoint2D[], xScale: number): LabeledPoint2D[] {
  if (xScale === 1) return points;
  return points.map((point) => ({ ...point, x: point.x * xScale }));
}

/**
 * Builds the KNN demo's training set from its URL-shareable parameters. Kept
 * in a plain module (no "use client") so the server page can call it during
 * the initial render and pass the exact same points down as props —
 * computing it independently inside the client component's `useState`
 * initializer would run this same seeded generator a second time during
 * hydration, and its Gaussian sampling (`Math.cos`/`Math.log`, see
 * `random.ts`) is not guaranteed bit-identical across the server's and
 * browser's JS engines. `buildRegressionDataset` documents the same
 * constraint and the hydration mismatch it caused during manual testing.
 */
export function buildKnnDataset(params: KnnParams): LabeledPoint2D[] {
  // The real dataset ignores seed/pointsPerGroup/spread/xScale entirely —
  // it's fixed data, not something to regenerate or distort.
  if (params.preset === "iris") return IRIS_PETAL_DATASET;

  const raw =
    params.preset === "circles"
      ? generateConcentricCircles(params.seed, params.pointsPerGroup, params.spread)
      : generateBlobs(params.seed, {
          classCount: BLOBS_CLASS_COUNT,
          pointsPerClass: params.pointsPerGroup,
          spread: params.spread,
        });

  return applyXScale(raw, params.xScale).map(quantizePoint);
}
