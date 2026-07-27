import { generateBlobs, generateClusterOutliers, generateConcentricCircles } from "./datasets";
import type { Point2D } from "./point";
import type { KMeansParams } from "@/lib/params/k-means-params";

export const KMEANS_COORDINATE_DECIMALS = 2;

/** Fixed class count for the blobs and outliers presets — matches `BLOB_CENTERS` in `datasets.ts`. */
export const BLOBS_GROUP_COUNT = 3;

/** Fixed outlier count for the "outliers" preset — enough to visibly pull a centroid, not so many they become their own legitimate cluster. */
export const OUTLIER_COUNT = 6;

export function quantizeKMeansCoordinate(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("k-means coordinates must be finite");
  }
  return Number(value.toFixed(KMEANS_COORDINATE_DECIMALS));
}

function quantizePoint(point: Point2D): Point2D {
  return {
    x: quantizeKMeansCoordinate(point.x),
    y: quantizeKMeansCoordinate(point.y),
  };
}

/**
 * Builds the K-Means demo's training set from its URL-shareable parameters.
 * Kept in a plain module (no "use client") so the server page can call it
 * during the initial render and pass the exact same points down as props —
 * see `buildKnnDataset` in `knn-dataset.ts` for why computing it again inside
 * the client component would risk a hydration mismatch.
 *
 * The shared generators return `LabeledPoint2D`, but K-Means is unsupervised:
 * this function strips `label` immediately so nothing downstream can
 * accidentally use it as ground truth. The original labels only ever existed
 * to keep each generated group visually separable *before* clustering; the
 * algorithm itself never sees them.
 */
export function buildKMeansDataset(params: KMeansParams): Point2D[] {
  let raw: Point2D[];
  switch (params.preset) {
    case "circles":
      raw = generateConcentricCircles(params.seed, params.pointsPerGroup, params.spread);
      break;
    case "outliers": {
      const base = generateBlobs(params.seed, {
        classCount: BLOBS_GROUP_COUNT,
        pointsPerClass: params.pointsPerGroup,
        spread: params.spread,
      });
      const outliers = generateClusterOutliers(params.seed, OUTLIER_COUNT, BLOBS_GROUP_COUNT);
      raw = [...base, ...outliers];
      break;
    }
    case "blobs":
    default:
      raw = generateBlobs(params.seed, {
        classCount: BLOBS_GROUP_COUNT,
        pointsPerClass: params.pointsPerGroup,
        spread: params.spread,
      });
  }

  return raw.map(quantizePoint);
}
