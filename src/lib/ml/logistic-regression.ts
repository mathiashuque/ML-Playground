import type { ConfusionCounts } from "./classification-metrics";
import type { LabeledPoint2D, Point2D, StandardScaler } from "./point";

/**
 * Pure implementation of binary logistic regression with two features
 * (`x`, `y`) trained by batch gradient descent on log-loss (binary
 * cross-entropy).
 *
 * Sharing decision vs. `linear-regression.ts`: the *shape* of the training
 * loop (step → evaluate convergence/divergence → run until either) is
 * identical, and both expose the same
 * `GRADIENT_DESCENT_MAX_ITERATIONS`/`GRADIENT_DESCENT_CONVERGENCE_EPSILON`/
 * `evaluateGradientDescentStep`/`runGradientDescent` names on purpose, so the
 * two modules read as the same pattern applied twice. They are **not**
 * merged into one generic driver:
 * - The gradient itself differs in a way that matters pedagogically: linear
 *   regression's gradient uses the raw residual `predict(x) - y` (an
 *   unbounded real), while logistic regression's uses the *probability*
 *   residual `sigmoid(w·x+b) - y` (bounded in [-1, 1]). That squashing is
 *   the whole point of the demo — genericizing it would hide exactly the
 *   thing being taught.
 * - The loss functions are not interchangeable (MSE vs. binary
 *   cross-entropy), so a shared driver would need a loss+gradient callback
 *   pair, which is essentially what these two files already are, just typed
 *   per-domain instead of behind an indirection with no other caller.
 * - `linear-regression.ts` is read and relied on by the regression demo's
 *   own tests/UI; changing its shape to accommodate a second consumer would
 *   add merge risk to unrelated work for a savings of ~15 lines.
 * See `docs/decisions/0002-educational-ml-implementations.md`: this project
 * deliberately does not build a shared class hierarchy across algorithms
 * because their states and results differ.
 */

export interface LogisticModel {
  weightX: number;
  weightY: number;
  bias: number;
}

function hasFiniteModel(model: LogisticModel): boolean {
  return (
    Number.isFinite(model.weightX) &&
    Number.isFinite(model.weightY) &&
    Number.isFinite(model.bias)
  );
}

/**
 * Logistic sigmoid, mapping any real number to the open interval (0, 1).
 * `Math.exp(-z)` overflows to `Infinity` for very negative `z`, but
 * `1 / (1 + Infinity)` is exactly `0` in IEEE 754 — the correct limit — so no
 * extra clamping is needed to keep the *output* finite. `z` itself must
 * already be finite (checked so a non-finite model produces an explicit
 * `NaN`, not a silently "valid-looking" 0 or 1).
 */
export function sigmoid(z: number): number {
  if (!Number.isFinite(z)) {
    if (z === Infinity) return 1;
    if (z === -Infinity) return 0;
    return NaN;
  }
  return 1 / (1 + Math.exp(-z));
}

export function predictProbability(model: LogisticModel, point: Point2D): number {
  return sigmoid(model.weightX * point.x + model.weightY * point.y + model.bias);
}

export const DEFAULT_DECISION_THRESHOLD = 0.5;

export function predictLabel(
  model: LogisticModel,
  point: Point2D,
  threshold = DEFAULT_DECISION_THRESHOLD,
): number {
  return predictProbability(model, point) >= threshold ? 1 : 0;
}

/**
 * Clipping bound for predicted probabilities before taking a log. Sigmoid
 * can produce values that round to exactly 0 or 1 in floating point for
 * large `|z|` (e.g. perfectly separable data after enough training) — taking
 * `log(0)` would be `-Infinity` and poison the average loss even though the
 * model itself is still perfectly finite. Clipping keeps `logLoss` finite in
 * that case; `evaluateGradientDescentStep` still flags true divergence
 * (non-finite weights) separately.
 */
const LOG_LOSS_EPSILON = 1e-15;

/** Binary cross-entropy averaged over all points. `NaN` for an empty dataset — there is nothing to average. */
export function logLoss(points: readonly LabeledPoint2D[], model: LogisticModel): number {
  if (points.length === 0) return NaN;

  let sum = 0;
  for (const point of points) {
    const probability = predictProbability(model, point);
    const clipped = Math.min(Math.max(probability, LOG_LOSS_EPSILON), 1 - LOG_LOSS_EPSILON);
    sum += point.label === 1 ? -Math.log(clipped) : -Math.log(1 - clipped);
  }
  return sum / points.length;
}

/** Fraction of points whose predicted label (at `threshold`) matches their true label. `NaN` for an empty dataset. */
export function accuracyOf(
  points: readonly LabeledPoint2D[],
  model: LogisticModel,
  threshold = DEFAULT_DECISION_THRESHOLD,
): number {
  if (points.length === 0) return NaN;
  const correct = points.filter((point) => predictLabel(model, point, threshold) === point.label).length;
  return correct / points.length;
}

/**
 * Confusion matrix (class `1` is "positive") for `points` at `threshold`.
 * Returns the `ConfusionCounts` shape from `classification-metrics.ts` so
 * this demo can reuse `accuracy`/`precision`/`recall`/`f1Score` from that
 * module instead of redefining them.
 */
export function confusionCountsOf(
  points: readonly LabeledPoint2D[],
  model: LogisticModel,
  threshold = DEFAULT_DECISION_THRESHOLD,
): ConfusionCounts {
  let truePositive = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  let trueNegative = 0;

  for (const point of points) {
    const predicted = predictLabel(model, point, threshold);
    if (point.label === 1 && predicted === 1) truePositive++;
    else if (point.label === 1 && predicted === 0) falseNegative++;
    else if (point.label === 0 && predicted === 1) falsePositive++;
    else trueNegative++;
  }

  return { truePositive, falsePositive, falseNegative, trueNegative };
}

/**
 * One batch-gradient-descent step for log-loss. Mirrors
 * `linear-regression.ts`'s `gradientDescentStep` shape, but the per-point
 * error is `sigmoid(w·point + b) - label` (the log-loss gradient reduces to
 * this exact form thanks to the sigmoid/cross-entropy pairing) instead of the
 * raw linear residual.
 */
export function gradientDescentStep(
  points: readonly LabeledPoint2D[],
  model: LogisticModel,
  learningRate: number,
): LogisticModel {
  if (points.length === 0) return model;

  const n = points.length;
  let gradWeightX = 0;
  let gradWeightY = 0;
  let gradBias = 0;

  for (const point of points) {
    const error = predictProbability(model, point) - point.label;
    gradWeightX += error * point.x;
    gradWeightY += error * point.y;
    gradBias += error;
  }

  gradWeightX /= n;
  gradWeightY /= n;
  gradBias /= n;

  return {
    weightX: model.weightX - learningRate * gradWeightX,
    weightY: model.weightY - learningRate * gradWeightY,
    bias: model.bias - learningRate * gradBias,
  };
}

export const GRADIENT_DESCENT_MAX_ITERATIONS = 500;
export const GRADIENT_DESCENT_CONVERGENCE_EPSILON = 1e-7;

export interface GradientDescentStepResult {
  model: LogisticModel;
  loss: number;
  converged: boolean;
  diverged: boolean;
}

/**
 * Evaluates one complete training transition, shared by the interactive
 * step/play/run-to-convergence state machine so all three paths agree on
 * convergence and divergence. `diverged` covers both a non-finite model
 * (weights overflowed to `±Infinity`, the classic outcome of running
 * unregularized logistic regression too long on linearly separable data —
 * see module docs) and a non-finite loss.
 */
export function evaluateGradientDescentStep(
  points: readonly LabeledPoint2D[],
  model: LogisticModel,
  previousLoss: number,
  learningRate: number,
): GradientDescentStepResult {
  if (!Number.isFinite(learningRate) || learningRate < 0) {
    throw new RangeError("learningRate must be finite and non-negative");
  }

  const nextModel = gradientDescentStep(points, model, learningRate);
  const loss = logLoss(points, nextModel);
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
  model: LogisticModel;
  lossHistory: number[];
  iterations: number;
  converged: boolean;
  diverged: boolean;
}

/**
 * Runs gradient descent from `initialModel` until log-loss improvement drops
 * below the convergence epsilon or `maxIterations` is reached, whichever
 * comes first — so a bad learning rate (or perfectly separable data driving
 * weights toward infinity) can never spin the browser forever.
 */
export function runGradientDescent(
  points: readonly LabeledPoint2D[],
  initialModel: LogisticModel,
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
  const lossHistory: number[] = [logLoss(points, model)];
  let converged = false;
  let diverged =
    points.length > 0 && (!hasFiniteModel(initialModel) || !Number.isFinite(lossHistory[0]));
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

/**
 * Converts a model trained on standardized features
 * (`z = (x - mean) / std`, see `fitStandardScaler`/`applyStandardScaler` in
 * `point.ts`) back into an equivalent model over the original, unscaled
 * coordinates — so the decision boundary and predictions can be shown
 * against the raw training points without re-scaling every query point.
 *
 * Substituting `zx = (x - meanX) / stdX` and `zy = (y - meanY) / stdY` into
 * `weightX*zx + weightY*zy + bias` and collecting terms in `x` and `y` gives
 * the returned weights and bias; the two models agree on every prediction.
 */
export function toOriginalSpaceModel(model: LogisticModel, scaler: StandardScaler): LogisticModel {
  const weightX = model.weightX / scaler.stdX;
  const weightY = model.weightY / scaler.stdY;
  const bias =
    model.bias -
    (model.weightX * scaler.meanX) / scaler.stdX -
    (model.weightY * scaler.meanY) / scaler.stdY;
  return { weightX, weightY, bias };
}

export interface BoundaryLineSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const BOUNDARY_WEIGHT_EPSILON = 1e-9;

/**
 * The decision boundary of a 2-feature logistic model is the line where
 * `weightX*x + weightY*y + bias = 0`. Returns the segment of that line
 * clipped to `domainX`/`domainY` so the chart can draw it directly.
 *
 * - When `weightY` is (numerically) non-zero, the line is parameterized as a
 *   function of `x` across `domainX` (the common case).
 * - When `weightY` is ~0 but `weightX` isn't, the boundary is vertical
 *   (`x = -bias/weightX`), drawn across the full `domainY`.
 * - When both weights are ~0, the model predicts the same class everywhere
 *   — there is no boundary — so this returns `null` rather than drawing a
 *   meaningless line through the origin.
 */
export function decisionBoundarySegment(
  model: LogisticModel,
  domainX: readonly [number, number],
  domainY: readonly [number, number],
): BoundaryLineSegment | null {
  if (!hasFiniteModel(model)) return null;
  const { weightX, weightY, bias } = model;

  if (Math.abs(weightY) > BOUNDARY_WEIGHT_EPSILON) {
    const y1 = -(weightX * domainX[0] + bias) / weightY;
    const y2 = -(weightX * domainX[1] + bias) / weightY;
    if (!Number.isFinite(y1) || !Number.isFinite(y2)) return null;
    return { x1: domainX[0], y1, x2: domainX[1], y2 };
  }

  if (Math.abs(weightX) > BOUNDARY_WEIGHT_EPSILON) {
    const x = -bias / weightX;
    if (!Number.isFinite(x)) return null;
    return { x1: x, y1: domainY[0], x2: x, y2: domainY[1] };
  }

  return null;
}
