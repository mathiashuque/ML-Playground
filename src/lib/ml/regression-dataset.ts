import { generateLinearDataset, generateOutliers } from "./datasets";
import type { Point2D } from "./point";
import type { RegressionParams } from "@/lib/params/regression-params";

export const REGRESSION_OUTLIER_COUNT = 4;
export const REGRESSION_COORDINATE_DECIMALS = 2;

export function quantizeRegressionCoordinate(value: number): number {
  if (!Number.isFinite(value)) {
    throw new RangeError("regression coordinates must be finite");
  }
  return Number(value.toFixed(REGRESSION_COORDINATE_DECIMALS));
}

function quantizePoint(point: Point2D): Point2D {
  return {
    x: quantizeRegressionCoordinate(point.x),
    y: quantizeRegressionCoordinate(point.y),
  };
}

export interface RegressionDataset {
  points: Point2D[];
  outlierFlags: boolean[];
}

/**
 * Builds the regression demo's dataset from its URL-shareable generation
 * parameters. Kept in a plain module (no "use client") so the server page
 * can call it during the initial render and pass the *exact same* points
 * down as props — computing it independently inside the client component's
 * `useState` initializer would run this same seeded-but-transcendental-math
 * generator a second time during hydration, and `Math.cos`/`Math.log` are
 * not guaranteed bit-identical across the server's and browser's JS engines,
 * which caused a real hydration mismatch during manual testing.
 */
export function buildRegressionDataset(params: RegressionParams): RegressionDataset {
  const base = generateLinearDataset(params.seed, params.pointCount, params.noise);
  const outliers = params.outliers ? generateOutliers(params.seed, REGRESSION_OUTLIER_COUNT) : [];
  const points = [...base, ...outliers].map(quantizePoint);
  return { points, outlierFlags: points.map((_, i) => i >= base.length) };
}
