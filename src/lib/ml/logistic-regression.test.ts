import { describe, expect, it } from "vitest";
import {
  DEFAULT_DECISION_THRESHOLD,
  GRADIENT_DESCENT_MAX_ITERATIONS,
  accuracyOf,
  confusionCountsOf,
  decisionBoundarySegment,
  evaluateGradientDescentStep,
  gradientDescentStep,
  logLoss,
  predictLabel,
  predictProbability,
  runGradientDescent,
  sigmoid,
  toOriginalSpaceModel,
} from "./logistic-regression";
import { applyStandardScaler, fitStandardScaler } from "./point";
import type { LabeledPoint2D } from "./point";

// Two well-separated blobs: label 0 around x=-3, label 1 around x=3.
const separablePoints: LabeledPoint2D[] = [
  { x: -3, y: 0, label: 0 },
  { x: -2.5, y: 0.5, label: 0 },
  { x: -3.5, y: -0.5, label: 0 },
  { x: 3, y: 0, label: 1 },
  { x: 2.5, y: 0.5, label: 1 },
  { x: 3.5, y: -0.5, label: 1 },
];

describe("sigmoid", () => {
  it("maps 0 to 0.5", () => {
    expect(sigmoid(0)).toBe(0.5);
  });

  it("approaches 1 for large positive input and 0 for large negative input", () => {
    expect(sigmoid(100)).toBeCloseTo(1, 10);
    expect(sigmoid(-100)).toBeCloseTo(0, 10);
  });

  it("returns the exact limit for infinite input instead of NaN", () => {
    expect(sigmoid(Infinity)).toBe(1);
    expect(sigmoid(-Infinity)).toBe(0);
  });

  it("returns NaN for a NaN input rather than a misleading number", () => {
    expect(Number.isNaN(sigmoid(NaN))).toBe(true);
  });

  it("is symmetric around 0.5", () => {
    expect(sigmoid(2) + sigmoid(-2)).toBeCloseTo(1, 10);
  });
});

describe("predictProbability / predictLabel", () => {
  it("predicts a probability near 1 for a point deep in the label-1 region with well-fit weights", () => {
    const model = { weightX: 1, weightY: 0, bias: 0 };
    expect(predictProbability(model, { x: 10, y: 0 })).toBeGreaterThan(0.99);
    expect(predictProbability(model, { x: -10, y: 0 })).toBeLessThan(0.01);
  });

  it("uses >= threshold as the decision rule", () => {
    const model = { weightX: 0, weightY: 0, bias: 0 }; // probability exactly 0.5 everywhere
    expect(predictLabel(model, { x: 0, y: 0 }, 0.5)).toBe(1);
    expect(predictLabel(model, { x: 0, y: 0 }, 0.500001)).toBe(0);
  });

  it("defaults to a 0.5 threshold", () => {
    expect(DEFAULT_DECISION_THRESHOLD).toBe(0.5);
  });
});

describe("logLoss", () => {
  it("is near zero for a model that confidently and correctly separates the data", () => {
    const model = { weightX: 5, weightY: 0, bias: 0 };
    expect(logLoss(separablePoints, model)).toBeCloseTo(0, 2);
  });

  it("is large for a model that confidently predicts the wrong class", () => {
    const model = { weightX: -5, weightY: 0, bias: 0 };
    expect(logLoss(separablePoints, model)).toBeGreaterThan(5);
  });

  it("stays finite even when sigmoid saturates to exactly 0 or 1", () => {
    const model = { weightX: 1000, weightY: 0, bias: 0 };
    expect(Number.isFinite(logLoss(separablePoints, model))).toBe(true);
  });

  it("uses NaN as the documented sentinel for an empty dataset", () => {
    expect(Number.isNaN(logLoss([], { weightX: 0, weightY: 0, bias: 0 }))).toBe(true);
  });
});

describe("accuracyOf / confusionCountsOf", () => {
  it("reports perfect accuracy and a clean confusion matrix for a well-fit separable model", () => {
    const model = { weightX: 5, weightY: 0, bias: 0 };
    expect(accuracyOf(separablePoints, model)).toBe(1);
    expect(confusionCountsOf(separablePoints, model)).toEqual({
      truePositive: 3,
      falsePositive: 0,
      falseNegative: 0,
      trueNegative: 3,
    });
  });

  it("returns NaN accuracy for an empty dataset", () => {
    expect(Number.isNaN(accuracyOf([], { weightX: 0, weightY: 0, bias: 0 }))).toBe(true);
  });

  it("counts every point as wrong for a model with the flipped sign", () => {
    const model = { weightX: -5, weightY: 0, bias: 0 };
    expect(accuracyOf(separablePoints, model)).toBe(0);
  });
});

describe("gradientDescentStep", () => {
  it("reduces log-loss after a step with a reasonable learning rate", () => {
    const initial = { weightX: 0, weightY: 0, bias: 0 };
    const before = logLoss(separablePoints, initial);
    const next = gradientDescentStep(separablePoints, initial, 0.5);
    const after = logLoss(separablePoints, next);
    expect(after).toBeLessThan(before);
  });

  it("returns the model unchanged for an empty dataset", () => {
    const model = { weightX: 1, weightY: 2, bias: 3 };
    expect(gradientDescentStep([], model, 0.1)).toBe(model);
  });

  it("never produces a non-finite model for one reasonable step", () => {
    const next = gradientDescentStep(separablePoints, { weightX: 0, weightY: 0, bias: 0 }, 0.1);
    expect(Number.isFinite(next.weightX)).toBe(true);
    expect(Number.isFinite(next.weightY)).toBe(true);
    expect(Number.isFinite(next.bias)).toBe(true);
  });
});

describe("runGradientDescent", () => {
  it("converges to a model that classifies well-separated data with very high accuracy", () => {
    const result = runGradientDescent(separablePoints, { weightX: 0, weightY: 0, bias: 0 }, 0.5);
    expect(result.diverged).toBe(false);
    expect(accuracyOf(separablePoints, result.model)).toBe(1);
  });

  it("stops within the iteration cap even with a poor learning rate", () => {
    const result = runGradientDescent(
      separablePoints,
      { weightX: 0, weightY: 0, bias: 0 },
      0.5,
      500,
    );
    expect(result.iterations).toBeLessThanOrEqual(500);
  });

  it("detects divergence from a non-finite model or loss instead of propagating NaN", () => {
    const initialLoss = logLoss(separablePoints, { weightX: 0, weightY: 0, bias: 0 });
    const step = evaluateGradientDescentStep(
      separablePoints,
      { weightX: 0, weightY: 0, bias: 0 },
      initialLoss,
      Number.MAX_VALUE,
    );
    expect(step.diverged).toBe(true);
    expect(Number.isFinite(step.loss) && Number.isFinite(step.model.weightX)).toBe(false);

    const result = runGradientDescent(
      separablePoints,
      { weightX: 0, weightY: 0, bias: 0 },
      Number.MAX_VALUE,
    );
    expect(result.diverged).toBe(true);
    expect(result.iterations).toBeLessThan(GRADIENT_DESCENT_MAX_ITERATIONS);
  });

  it("never lets perfectly separable data silently reach NaN/Infinity weights within the iteration cap at a sane learning rate", () => {
    // Linearly separable data is exactly the case that can drive unregularized
    // logistic regression's weights toward infinity as training continues —
    // this asserts the model stays finite (even as it grows increasingly
    // confident) rather than overflowing silently.
    const result = runGradientDescent(
      separablePoints,
      { weightX: 0, weightY: 0, bias: 0 },
      0.3,
      GRADIENT_DESCENT_MAX_ITERATIONS,
    );
    expect(Number.isFinite(result.model.weightX)).toBe(true);
    expect(Number.isFinite(result.model.weightY)).toBe(true);
    expect(Number.isFinite(result.model.bias)).toBe(true);
    for (const loss of result.lossHistory) {
      expect(Number.isFinite(loss)).toBe(true);
    }
  });

  it("handles an all-one-class dataset without diverging to NaN", () => {
    const allOneClass: LabeledPoint2D[] = [
      { x: -1, y: 0, label: 1 },
      { x: 0, y: 0, label: 1 },
      { x: 1, y: 0, label: 1 },
      { x: 2, y: 1, label: 1 },
    ];
    const initialModel = { weightX: 0, weightY: 0, bias: 0 };
    const initialLoss = logLoss(allOneClass, initialModel);
    const result = runGradientDescent(allOneClass, initialModel, 0.2);
    expect(Number.isFinite(result.model.weightX)).toBe(true);
    expect(Number.isFinite(result.model.weightY)).toBe(true);
    expect(Number.isFinite(result.model.bias)).toBe(true);
    // Loss should improve (bias climbs to push predictions toward class 1)
    // without ever overflowing, even though there is no negative example to
    // balance it.
    expect(logLoss(allOneClass, result.model)).toBeLessThan(initialLoss);
  });

  it("returns without training an empty dataset and enforces the iteration cap", () => {
    const empty = runGradientDescent([], { weightX: 0, weightY: 0, bias: 0 }, 0.1);
    expect(empty.iterations).toBe(0);
    expect(empty.converged).toBe(false);
    expect(empty.diverged).toBe(false);
    expect(() =>
      runGradientDescent(
        separablePoints,
        { weightX: 0, weightY: 0, bias: 0 },
        0.1,
        GRADIENT_DESCENT_MAX_ITERATIONS + 1,
      ),
    ).toThrow(RangeError);
  });

  it("rejects a negative or non-finite learning rate", () => {
    expect(() =>
      runGradientDescent(separablePoints, { weightX: 0, weightY: 0, bias: 0 }, -0.1),
    ).toThrow(RangeError);
    expect(() =>
      runGradientDescent(separablePoints, { weightX: 0, weightY: 0, bias: 0 }, Infinity),
    ).toThrow(RangeError);
  });
});

describe("toOriginalSpaceModel", () => {
  it("produces a model that agrees with the scaled model's predictions on every point", () => {
    const scaler = fitStandardScaler(separablePoints);
    const scaledPoints = separablePoints.map((point) => applyStandardScaler(point, scaler));
    const scaledModel = runGradientDescent(scaledPoints, { weightX: 0, weightY: 0, bias: 0 }, 0.5)
      .model;
    const originalModel = toOriginalSpaceModel(scaledModel, scaler);

    for (const point of separablePoints) {
      const scaledPoint = applyStandardScaler(point, scaler);
      expect(predictProbability(originalModel, point)).toBeCloseTo(
        predictProbability(scaledModel, scaledPoint),
        8,
      );
    }
  });

  it("is the identity transform for an unscaled scaler (mean 0, std 1)", () => {
    const identityScaler = { meanX: 0, meanY: 0, stdX: 1, stdY: 1 };
    const model = { weightX: 2, weightY: -1, bias: 0.5 };
    expect(toOriginalSpaceModel(model, identityScaler)).toEqual(model);
  });
});

describe("decisionBoundarySegment", () => {
  it("computes the line for a typical model with both weights non-zero", () => {
    // x + y = 0  =>  y = -x
    const segment = decisionBoundarySegment({ weightX: 1, weightY: 1, bias: 0 }, [-5, 5], [-5, 5]);
    expect(segment).not.toBeNull();
    expect(segment!.y1).toBeCloseTo(5, 10);
    expect(segment!.y2).toBeCloseTo(-5, 10);
  });

  it("draws a vertical line when weightY is zero", () => {
    // weightX * x + bias = 0 => x = 2
    const segment = decisionBoundarySegment({ weightX: 1, weightY: 0, bias: -2 }, [-5, 5], [-5, 5]);
    expect(segment).toEqual({ x1: 2, y1: -5, x2: 2, y2: 5 });
  });

  it("returns null when both weights are zero (no boundary exists)", () => {
    expect(decisionBoundarySegment({ weightX: 0, weightY: 0, bias: 1 }, [-5, 5], [-5, 5])).toBeNull();
  });

  it("returns null for a non-finite (diverged) model", () => {
    expect(
      decisionBoundarySegment({ weightX: Infinity, weightY: 1, bias: 0 }, [-5, 5], [-5, 5]),
    ).toBeNull();
  });
});
