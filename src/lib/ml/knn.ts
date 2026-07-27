import {
  applyStandardScaler,
  distanceByMetric,
  fitStandardScaler,
  type DistanceMetric,
} from "./point";
import type { LabeledPoint2D, Point2D } from "./point";

export interface Neighbor {
  point: LabeledPoint2D;
  distance: number;
}

export interface KnnResult {
  neighbors: Neighbor[];
  voteCounts: Map<number, number>;
  predictedLabel: number;
}

function assertValidK(k: number): void {
  if (!Number.isSafeInteger(k) || k <= 0) {
    throw new RangeError("k must be a positive safe integer");
  }
}

export interface PreparedClassifier {
  /** Classifies `query` against the training set this classifier was prepared for. */
  classify(query: Point2D): KnnResult;
}

/**
 * Fits the scaler (if any) and pre-scales the training set once, returning a
 * classifier that can be called repeatedly against different query points
 * without repeating that setup work. `classify` below is a thin wrapper
 * around this for the single-query case; `computeDecisionBoundaryGrid` uses
 * it directly so a grid of hundreds of cells fits the scaler exactly once
 * instead of once per cell.
 *
 * Tie-break policy (deterministic, documented in the demo's copy): if two or
 * more labels receive the same (maximum) number of votes among the k
 * neighbors, the tie goes to whichever of those labels has the *closest*
 * single neighbor — i.e., the tied label whose nearest supporting point sits
 * first in the distance-sorted neighbor list wins. This never depends on
 * object/array iteration order, only on distance (JS's `Array#sort` has been
 * stable since ES2019, so exact-distance ties preserve training order too).
 */
export function prepareClassifier(
  training: readonly LabeledPoint2D[],
  k: number,
  metric: DistanceMetric,
  useScaling: boolean,
): PreparedClassifier {
  assertValidK(k);

  const scaler = useScaling ? fitStandardScaler(training) : null;
  const scaledTraining = scaler
    ? training.map((p) => applyStandardScaler(p, scaler))
    : training;

  return {
    classify(query: Point2D): KnnResult {
      const scaledQuery = scaler ? applyStandardScaler(query, scaler) : query;

      const neighbors = scaledTraining
        .map((point, index) => ({
          point: training[index],
          distance: distanceByMetric(scaledQuery, point, metric),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, Math.min(k, training.length));

      const voteCounts = new Map<number, number>();
      for (const neighbor of neighbors) {
        voteCounts.set(neighbor.point.label, (voteCounts.get(neighbor.point.label) ?? 0) + 1);
      }

      const maxVotes = Math.max(0, ...voteCounts.values());
      const tiedLabels = new Set(
        [...voteCounts.entries()].filter(([, count]) => count === maxVotes).map(([label]) => label),
      );

      const predictedLabel =
        neighbors.find((n) => tiedLabels.has(n.point.label))?.point.label ??
        neighbors[0]?.point.label ??
        0;

      return { neighbors, voteCounts, predictedLabel };
    },
  };
}

/** Classifies a single `query` against `training`. See `prepareClassifier` for the tie-break policy and for batch use. */
export function classify(
  query: Point2D,
  training: readonly LabeledPoint2D[],
  k: number,
  metric: DistanceMetric,
  useScaling: boolean,
): KnnResult {
  return prepareClassifier(training, k, metric, useScaling).classify(query);
}

export interface DecisionBoundaryCell {
  x: number;
  y: number;
  label: number;
}

/**
 * Cap on `resolution` (the grid is `resolution * resolution` cells, each one
 * a full classification). Measured on a mulberry32-generated 300-point blob
 * training set: at resolution 60 a prepared classifier paints the grid in
 * ~90ms and at 120 in ~360ms — the demo's dataset is bounded well under 300
 * points, but this cap keeps the *function* safe for any caller, not just
 * the current UI.
 */
export const MAX_BOUNDARY_RESOLUTION = 80;

/**
 * Samples a bounded grid (never more than `resolution * resolution` cells)
 * and classifies each cell center — used to paint the decision-region
 * background. The scaler and scaled training set are prepared once via
 * `prepareClassifier`, not per cell.
 */
export function computeDecisionBoundaryGrid(
  training: readonly LabeledPoint2D[],
  k: number,
  metric: DistanceMetric,
  useScaling: boolean,
  domainX: [number, number],
  domainY: [number, number],
  resolution: number,
): DecisionBoundaryCell[] {
  if (!Number.isSafeInteger(resolution) || resolution <= 0 || resolution > MAX_BOUNDARY_RESOLUTION) {
    throw new RangeError(`resolution must be a safe integer between 1 and ${MAX_BOUNDARY_RESOLUTION}`);
  }

  const classifier = prepareClassifier(training, k, metric, useScaling);
  const cells: DecisionBoundaryCell[] = [];
  const stepX = (domainX[1] - domainX[0]) / resolution;
  const stepY = (domainY[1] - domainY[0]) / resolution;

  for (let i = 0; i < resolution; i++) {
    for (let j = 0; j < resolution; j++) {
      const x = domainX[0] + stepX * (i + 0.5);
      const y = domainY[0] + stepY * (j + 0.5);
      const { predictedLabel } = classifier.classify({ x, y });
      cells.push({ x, y, label: predictedLabel });
    }
  }

  return cells;
}
