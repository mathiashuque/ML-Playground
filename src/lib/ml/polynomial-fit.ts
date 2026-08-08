import type { Point2D } from "./point";

/**
 * Least-squares polynomial regression via the normal equations, solved by
 * Gaussian elimination with partial pivoting. Educational, not a numerically
 * robust production solver (ADR 0002): the normal-equations approach
 * squares the condition number of the underlying Vandermonde system, which
 * is why the degree is capped and a near-singular system is reported as
 * "cannot be computed" instead of returned as a wildly unstable fit.
 */
export const MIN_POLYNOMIAL_DEGREE = 1;
export const MAX_POLYNOMIAL_DEGREE = 8;
const PIVOT_EPSILON = 1e-10;

function assertDegree(degree: number): void {
  if (
    !Number.isSafeInteger(degree) ||
    degree < MIN_POLYNOMIAL_DEGREE ||
    degree > MAX_POLYNOMIAL_DEGREE
  ) {
    throw new RangeError(
      `degree must be an integer between ${MIN_POLYNOMIAL_DEGREE} and ${MAX_POLYNOMIAL_DEGREE}`,
    );
  }
}

export interface PolynomialModel {
  /** `coefficients[i]` multiplies `x^i`. */
  coefficients: number[];
}

export type PolynomialFitResult =
  | { defined: true; model: PolynomialModel }
  | { defined: false; reason: "too-few-points"; requiredPoints: number; degree: number; pointCount: number }
  | { defined: false; reason: "non-finite-coordinates" }
  | { defined: false; reason: "numerically-unstable" };

function solveLinearSystem(matrix: number[][], vector: number[]): number[] | null {
  const n = vector.length;
  const augmented = matrix.map((row, i) => [...row, vector[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(augmented[row][col]) > Math.abs(augmented[pivotRow][col])) {
        pivotRow = row;
      }
    }
    if (Math.abs(augmented[pivotRow][col]) < PIVOT_EPSILON) {
      return null;
    }
    [augmented[col], augmented[pivotRow]] = [augmented[pivotRow], augmented[col]];

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = augmented[row][col] / augmented[col][col];
      for (let c = col; c <= n; c++) {
        augmented[row][c] -= factor * augmented[col][c];
      }
    }
  }

  return augmented.map((row, i) => row[n] / row[i]);
}

/**
 * Fits `y = c0 + c1·x + ... + cd·x^d` by minimizing squared error. Requires
 * at least `degree + 1` points — otherwise the system is underdetermined —
 * and reports `defined: false` (never a garbage fit) when the normal-
 * equations matrix is singular or the solution isn't finite.
 */
export function fitPolynomial(points: readonly Point2D[], degree: number): PolynomialFitResult {
  assertDegree(degree);
  const termCount = degree + 1;

  if (points.length < termCount) {
    return {
      defined: false,
      reason: "too-few-points",
      requiredPoints: termCount,
      degree,
      pointCount: points.length,
    };
  }

  const A = Array.from({ length: termCount }, () => new Array(termCount).fill(0));
  const b = new Array(termCount).fill(0);

  for (const point of points) {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      return { defined: false, reason: "non-finite-coordinates" };
    }
    const powers = new Array(termCount);
    powers[0] = 1;
    for (let i = 1; i < termCount; i++) powers[i] = powers[i - 1] * point.x;

    for (let i = 0; i < termCount; i++) {
      for (let j = 0; j < termCount; j++) {
        A[i][j] += powers[i] * powers[j];
      }
      b[i] += powers[i] * point.y;
    }
  }

  const coefficients = solveLinearSystem(A, b);
  if (coefficients === null || coefficients.some((c) => !Number.isFinite(c))) {
    return {
      defined: false,
      reason: "numerically-unstable",
    };
  }

  return { defined: true, model: { coefficients } };
}

export function predictPolynomial(model: PolynomialModel, x: number): number {
  if (!Number.isFinite(x)) {
    throw new RangeError("x must be finite");
  }
  let result = 0;
  let power = 1;
  for (const coefficient of model.coefficients) {
    result += coefficient * power;
    power *= x;
  }
  return result;
}

export function polynomialMse(points: readonly Point2D[], model: PolynomialModel): number {
  if (points.length === 0) return NaN;
  const sumSquaredError = points.reduce(
    (sum, p) => sum + (p.y - predictPolynomial(model, p.x)) ** 2,
    0,
  );
  return sumSquaredError / points.length;
}

/** Same convention as `rSquared` in `linear-regression.ts`: `NaN` when `y` has zero variance. */
export function polynomialRSquared(points: readonly Point2D[], model: PolynomialModel): number {
  if (points.length === 0) return NaN;
  const meanY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  const totalSumSquares = points.reduce((sum, p) => sum + (p.y - meanY) ** 2, 0);
  if (totalSumSquares === 0) return NaN;
  const residualSumSquares = points.reduce(
    (sum, p) => sum + (p.y - predictPolynomial(model, p.x)) ** 2,
    0,
  );
  return 1 - residualSumSquares / totalSumSquares;
}

export type FitDiagnosis = "underfitting" | "balanceado" | "overfitting" | "indeterminado";

/**
 * A model that can't explain even half of the *training* data's variance
 * is too simple for the underlying pattern.
 */
export const UNDERFIT_R_SQUARED_THRESHOLD = 0.5;

/**
 * A model whose training R² is well above its validation R² has memorized
 * training-specific noise rather than the general pattern. This is a
 * documented heuristic for a teaching demo, not a statistical test.
 */
export const OVERFIT_GAP_THRESHOLD = 0.25;

export function diagnoseFit(trainRSquared: number, validationRSquared: number): FitDiagnosis {
  if (Number.isNaN(trainRSquared) || Number.isNaN(validationRSquared)) {
    return "indeterminado";
  }
  if (trainRSquared < UNDERFIT_R_SQUARED_THRESHOLD) {
    return "underfitting";
  }
  if (trainRSquared - validationRSquared > OVERFIT_GAP_THRESHOLD) {
    return "overfitting";
  }
  return "balanceado";
}
