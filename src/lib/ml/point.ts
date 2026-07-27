export interface Point2D {
  x: number;
  y: number;
}

export interface LabeledPoint2D extends Point2D {
  label: number;
}

function assertFinitePoint(name: string, point: Point2D): void {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new RangeError(`${name} coordinates must be finite`);
  }
}

export function euclideanDistance(a: Point2D, b: Point2D): number {
  assertFinitePoint("point a", a);
  assertFinitePoint("point b", b);
  const distance = Math.hypot(a.x - b.x, a.y - b.y);
  if (!Number.isFinite(distance)) {
    throw new RangeError("point distance is too large to represent safely");
  }
  return distance;
}

export function manhattanDistance(a: Point2D, b: Point2D): number {
  assertFinitePoint("point a", a);
  assertFinitePoint("point b", b);
  const distance = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  if (!Number.isFinite(distance)) {
    throw new RangeError("point distance is too large to represent safely");
  }
  return distance;
}

export type DistanceMetric = "euclidean" | "manhattan";

export function distanceByMetric(a: Point2D, b: Point2D, metric: DistanceMetric): number {
  return metric === "euclidean" ? euclideanDistance(a, b) : manhattanDistance(a, b);
}

export interface StandardScaler {
  meanX: number;
  meanY: number;
  stdX: number;
  stdY: number;
}

/**
 * Z-score scaler fit on a set of points. A feature with zero variance (every
 * point shares the same x or y) would divide by zero, so its std is treated
 * as 1 — the feature is left uncentered-but-unscaled instead of producing
 * `NaN`/`Infinity` for every point.
 */
export function fitStandardScaler(points: readonly Point2D[]): StandardScaler {
  if (points.length === 0) {
    return { meanX: 0, meanY: 0, stdX: 1, stdY: 1 };
  }

  points.forEach((point) => assertFinitePoint("training point", point));

  const meanX = points.reduce((sum, p) => sum + p.x, 0) / points.length;
  const meanY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  if (!Number.isFinite(meanX) || !Number.isFinite(meanY)) {
    throw new RangeError("training point magnitudes are too large to scale safely");
  }

  const varianceX =
    points.reduce((sum, p) => sum + (p.x - meanX) ** 2, 0) / points.length;
  const varianceY =
    points.reduce((sum, p) => sum + (p.y - meanY) ** 2, 0) / points.length;
  if (!Number.isFinite(varianceX) || !Number.isFinite(varianceY)) {
    throw new RangeError("training point variance is too large to scale safely");
  }

  return {
    meanX,
    meanY,
    stdX: varianceX > 0 ? Math.sqrt(varianceX) : 1,
    stdY: varianceY > 0 ? Math.sqrt(varianceY) : 1,
  };
}

export function applyStandardScaler<T extends Point2D>(
  point: T,
  scaler: StandardScaler,
): T {
  assertFinitePoint("point", point);
  if (
    !Number.isFinite(scaler.meanX) ||
    !Number.isFinite(scaler.meanY) ||
    !Number.isFinite(scaler.stdX) ||
    !Number.isFinite(scaler.stdY) ||
    scaler.stdX <= 0 ||
    scaler.stdY <= 0
  ) {
    throw new RangeError("scaler values must be finite and standard deviations positive");
  }

  return {
    ...point,
    x: (point.x - scaler.meanX) / scaler.stdX,
    y: (point.y - scaler.meanY) / scaler.stdY,
  };
}
