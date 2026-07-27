import { generateBlobs, generateConcentricCircles } from "./datasets";
import type { LabeledPoint2D } from "./point";
import type { DecisionTreeParams } from "@/lib/params/decision-tree-params";

export const DECISION_TREE_COORDINATE_DECIMALS = 2;

/** Fixed class count for the blobs preset — matches `BLOB_CENTERS` in `datasets.ts`. */
export const BLOBS_CLASS_COUNT = 3;

export function quantizeDecisionTreeCoordinate(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("decision tree coordinates must be finite");
  }
  return Number(value.toFixed(DECISION_TREE_COORDINATE_DECIMALS));
}

function quantizePoint(point: LabeledPoint2D): LabeledPoint2D {
  return {
    x: quantizeDecisionTreeCoordinate(point.x),
    y: quantizeDecisionTreeCoordinate(point.y),
    label: point.label,
  };
}

/**
 * Builds the decision tree demo's training set from its URL-shareable
 * parameters. Kept in a plain module (no "use client") so the server page
 * can call it during the initial render and pass the exact same points down
 * as props — see `buildKnnDataset` in `knn-dataset.ts` for why computing it
 * again inside the client component would risk a hydration mismatch.
 */
export function buildDecisionTreeDataset(params: DecisionTreeParams): LabeledPoint2D[] {
  const raw =
    params.preset === "circles"
      ? generateConcentricCircles(params.seed, params.pointsPerGroup, params.spread)
      : generateBlobs(params.seed, {
          classCount: BLOBS_CLASS_COUNT,
          pointsPerClass: params.pointsPerGroup,
          spread: params.spread,
        });

  return raw.map(quantizePoint);
}
