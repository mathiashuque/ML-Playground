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

/**
 * Classifies `query` against `training` using k-nearest-neighbors.
 *
 * Tie-break policy (deterministic, documented in the demo's copy): if two or
 * more labels receive the same (maximum) number of votes among the k
 * neighbors, the tie goes to whichever of those labels has the *closest*
 * single neighbor — i.e., the tied label whose nearest supporting point sits
 * first in the distance-sorted neighbor list wins. This never depends on
 * object/array iteration order, only on distance.
 */
export function classify(
  query: Point2D,
  training: readonly LabeledPoint2D[],
  k: number,
  metric: DistanceMetric,
  useScaling: boolean,
): KnnResult {
  const scaler = useScaling ? fitStandardScaler(training) : null;
  const scaledQuery = scaler ? applyStandardScaler(query, scaler) : query;
  const scaledTraining = scaler
    ? training.map((p) => applyStandardScaler(p, scaler))
    : training;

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
}

export interface DecisionBoundaryCell {
  x: number;
  y: number;
  label: number;
}

/**
 * Samples a bounded grid (never more than `resolution * resolution` cells)
 * and classifies each cell center — used to paint the decision-region
 * background. Resolution is capped by the caller so this stays a bounded,
 * synchronous computation instead of a source of UI jank.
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
  const cells: DecisionBoundaryCell[] = [];
  const stepX = (domainX[1] - domainX[0]) / resolution;
  const stepY = (domainY[1] - domainY[0]) / resolution;

  for (let i = 0; i < resolution; i++) {
    for (let j = 0; j < resolution; j++) {
      const x = domainX[0] + stepX * (i + 0.5);
      const y = domainY[0] + stepY * (j + 0.5);
      const { predictedLabel } = classify({ x, y }, training, k, metric, useScaling);
      cells.push({ x, y, label: predictedLabel });
    }
  }

  return cells;
}
