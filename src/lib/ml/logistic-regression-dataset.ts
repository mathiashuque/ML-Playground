import { generateBlobs } from "./datasets";
import type { LabeledPoint2D } from "./point";
import type { LogisticRegressionParams } from "@/lib/params/logistic-regression-params";

export const LOGISTIC_REGRESSION_COORDINATE_DECIMALS = 2;

/** Binary classification: always exactly two classes (label 0 and label 1). */
export const CLASS_COUNT = 2;

export function quantizeLogisticRegressionCoordinate(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("logistic regression coordinates must be finite");
  }
  return Number(value.toFixed(LOGISTIC_REGRESSION_COORDINATE_DECIMALS));
}

function quantizePoint(point: LabeledPoint2D): LabeledPoint2D {
  return {
    x: quantizeLogisticRegressionCoordinate(point.x),
    y: quantizeLogisticRegressionCoordinate(point.y),
    label: point.label,
  };
}

/**
 * Builds the logistic regression demo's binary training set: two Gaussian
 * blobs (label 0 and label 1) around the first two centers in
 * `BLOB_CENTERS` (`datasets.ts`) — the same generator KNN and the decision
 * tree demo use for their multi-class blobs, called here with
 * `classCount: 2`.
 *
 * `spread` alone spans the degenerate ends this demo needs to cover:
 * - Near `SPREAD_MIN` the two blobs barely overlap — effectively linearly
 *   separable, the exact case that can drive unregularized gradient
 *   descent's weights toward `±Infinity` (see `logistic-regression.ts`'s
 *   divergence guard, exercised by `logistic-regression.test.ts`).
 * - Near `SPREAD_MAX` the blobs interleave heavily, so no linear boundary
 *   classifies every point — log-loss settles at a nonzero floor instead of
 *   diverging, illustrating the "linear boundary" assumption's limits.
 *
 * Kept in a plain module (no `"use client"`) so the server page can call it
 * during the initial render and pass the exact same points down as props —
 * see `buildKnnDataset` in `knn-dataset.ts` for why recomputing it inside the
 * client component would risk a hydration mismatch (the seeded generator's
 * Gaussian sampling is not guaranteed bit-identical server vs. browser).
 */
export function buildLogisticRegressionDataset(
  params: LogisticRegressionParams,
): LabeledPoint2D[] {
  const raw = generateBlobs(params.seed, {
    classCount: CLASS_COUNT,
    pointsPerClass: params.pointsPerGroup,
    spread: params.spread,
  });

  return raw.map(quantizePoint);
}
