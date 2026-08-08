import type { Point2D } from "./point";

export interface LineModel {
  slope: number;
  intercept: number;
}

function hasFiniteModel(model: LineModel): boolean {
  return Number.isFinite(model.slope) && Number.isFinite(model.intercept);
}

/**
 * Ordinary least squares closed-form solution for simple linear regression.
 * When every point shares the same `x` (zero variance), the slope has no
 * well-defined least-squares solution — dividing by zero would produce
 * `NaN`. Instead the line falls back to the horizontal mean of `y`
 * (`slope: 0`), and `definedSlope: false` tells the caller to show that
 * explicitly rather than silently plotting a meaningless line.
 */
export function fitOls(points: readonly Point2D[]): LineModel & { definedSlope: boolean } {
  if (points.length === 0) {
    return { slope: 0, intercept: 0, definedSlope: false };
  }

  const n = points.length;
  const meanX = points.reduce((sum, p) => sum + p.x, 0) / n;
  const meanY = points.reduce((sum, p) => sum + p.y, 0) / n;

  let covariance = 0;
  let varianceX = 0;
  for (const p of points) {
    covariance += (p.x - meanX) * (p.y - meanY);
    varianceX += (p.x - meanX) ** 2;
  }

  if (varianceX === 0) {
    return { slope: 0, intercept: meanY, definedSlope: false };
  }

  const slope = covariance / varianceX;
  const intercept = meanY - slope * meanX;
  if (!Number.isFinite(slope) || !Number.isFinite(intercept)) {
    return {
      slope: 0,
      intercept: Number.isFinite(meanY) ? meanY : 0,
      definedSlope: false,
    };
  }
  return { slope, intercept, definedSlope: true };
}

export function predict(model: LineModel, x: number): number {
  return model.slope * x + model.intercept;
}

export function meanSquaredError(points: readonly Point2D[], model: LineModel): number {
  if (points.length === 0) {
    return NaN;
  }
  const sumSquaredError = points.reduce(
    (sum, p) => sum + (p.y - predict(model, p.x)) ** 2,
    0,
  );
  return sumSquaredError / points.length;
}

/**
 * Coefficient of determination. Undefined (returns `NaN`) when every point
 * shares the same `y` — total variance is zero, so the ratio has no
 * meaningful denominator — rather than reporting a misleading 0 or 1.
 */
export function rSquared(points: readonly Point2D[], model: LineModel): number {
  if (points.length === 0) {
    return NaN;
  }

  const meanY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
  const totalSumSquares = points.reduce((sum, p) => sum + (p.y - meanY) ** 2, 0);

  if (totalSumSquares === 0) {
    return NaN;
  }

  const residualSumSquares = points.reduce(
    (sum, p) => sum + (p.y - predict(model, p.x)) ** 2,
    0,
  );
  return 1 - residualSumSquares / totalSumSquares;
}

/**
 * One batch-gradient-descent step for MSE loss on simple linear regression.
 * Safe even when x has zero variance: the gradients just stay proportional
 * to the (constant) x, so the line does not move sideways — it never
 * divides by anything.
 */
export function gradientDescentStep(
  points: readonly Point2D[],
  model: LineModel,
  learningRate: number,
): LineModel {
  if (points.length === 0) {
    return model;
  }

  const n = points.length;
  let gradSlope = 0;
  let gradIntercept = 0;

  for (const p of points) {
    const error = predict(model, p.x) - p.y;
    gradSlope += error * p.x;
    gradIntercept += error;
  }

  gradSlope = (2 / n) * gradSlope;
  gradIntercept = (2 / n) * gradIntercept;

  return {
    slope: model.slope - learningRate * gradSlope,
    intercept: model.intercept - learningRate * gradIntercept,
  };
}

export const GRADIENT_DESCENT_MAX_ITERATIONS = 100;
export const GRADIENT_DESCENT_CONVERGENCE_EPSILON = 1e-4;

export interface GradientDescentStepResult {
  model: LineModel;
  loss: number;
  converged: boolean;
  diverged: boolean;
}

/**
 * Evaluates one complete training transition. Both the batch runner and the
 * interactive state machine use this function so they share convergence and
 * divergence semantics.
 */
export function evaluateGradientDescentStep(
  points: readonly Point2D[],
  model: LineModel,
  previousLoss: number,
  learningRate: number,
): GradientDescentStepResult {
  if (!Number.isFinite(learningRate) || learningRate < 0) {
    throw new RangeError("learningRate must be finite and non-negative");
  }

  const nextModel = gradientDescentStep(points, model, learningRate);
  const loss = meanSquaredError(points, nextModel);
  const diverged = !hasFiniteModel(nextModel) || !Number.isFinite(loss);
  const improvement = previousLoss - loss;
  const converged =
    !diverged &&
    Number.isFinite(previousLoss) &&
    improvement >= 0 &&
    improvement < GRADIENT_DESCENT_CONVERGENCE_EPSILON;

  return { model: nextModel, loss, converged, diverged };
}

export interface GradientDescentRunResult {
  model: LineModel;
  lossHistory: number[];
  iterations: number;
  converged: boolean;
  diverged: boolean;
}

/**
 * Runs gradient descent from `initialModel` until the MSE improvement
 * between consecutive iterations drops below the convergence epsilon, a
 * result becomes non-finite, or `maxIterations` is reached — whichever comes
 * first. A finite increase in loss is kept visible so the demo can show the
 * oscillation produced by an overly large learning rate.
 */
export function runGradientDescent(
  points: readonly Point2D[],
  initialModel: LineModel,
  learningRate: number,
  maxIterations = GRADIENT_DESCENT_MAX_ITERATIONS,
): GradientDescentRunResult {
  if (
    !Number.isSafeInteger(maxIterations) ||
    maxIterations < 0 ||
    maxIterations > GRADIENT_DESCENT_MAX_ITERATIONS
  ) {
    throw new RangeError(
      `maxIterations must be an integer between 0 and ${GRADIENT_DESCENT_MAX_ITERATIONS}`,
    );
  }
  if (!Number.isFinite(learningRate) || learningRate < 0) {
    throw new RangeError("learningRate must be finite and non-negative");
  }

  let model = initialModel;
  const lossHistory: number[] = [meanSquaredError(points, model)];
  let converged = false;
  let diverged =
    points.length > 0 &&
    (!hasFiniteModel(initialModel) || !Number.isFinite(lossHistory[0]));
  let iterations = 0;

  if (points.length === 0) {
    return { model, lossHistory, iterations, converged, diverged };
  }

  for (let i = 0; i < maxIterations && !converged && !diverged; i++) {
    const step = evaluateGradientDescentStep(
      points,
      model,
      lossHistory[lossHistory.length - 1],
      learningRate,
    );
    model = step.model;
    lossHistory.push(step.loss);
    iterations++;
    converged = step.converged;
    diverged = step.diverged;
  }

  return { model, lossHistory, iterations, converged, diverged };
}
