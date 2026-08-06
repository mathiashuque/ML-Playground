import { generateBlobs, generateConcentricCircles } from "./datasets";
import type { LabeledPoint2D } from "./point";
import type { CompareParams } from "@/lib/params/compare-params";

export const COMPARE_COORDINATE_DECIMALS = 2;

/** Fixed class count for the blobs preset — matches `BLOB_CENTERS` in `datasets.ts`. */
export const BLOBS_CLASS_COUNT = 3;

function quantizePoint(point: LabeledPoint2D): LabeledPoint2D {
  return {
    x: Number(point.x.toFixed(COMPARE_COORDINATE_DECIMALS)),
    y: Number(point.y.toFixed(COMPARE_COORDINATE_DECIMALS)),
    label: point.label,
  };
}

/**
 * Builds the one training set that both algorithms classify in comparison
 * mode, from the shared dataset params only (never from either algorithm's
 * own hyperparameters) — same generators, same seed and quantization as
 * `buildKnnDataset`/`buildDecisionTreeDataset`, so this is bit-identical to
 * what either single demo would generate from the same `seed`/`preset`/
 * `pointsPerGroup`/`spread`, just computed once and fed to both.
 */
export function buildCompareDataset(params: CompareParams): LabeledPoint2D[] {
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
