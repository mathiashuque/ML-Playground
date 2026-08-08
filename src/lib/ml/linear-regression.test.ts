import { describe, expect, it } from "vitest";
import {
  fitOls,
  evaluateGradientDescentStep,
  GRADIENT_DESCENT_MAX_ITERATIONS,
  gradientDescentStep,
  meanSquaredError,
  predict,
  rSquared,
  runGradientDescent,
} from "./linear-regression";

// y = 2x + 1, no noise
const perfectLine = [
  { x: 0, y: 1 },
  { x: 1, y: 3 },
  { x: 2, y: 5 },
  { x: 3, y: 7 },
];

describe("fitOls", () => {
  it("recovers the exact slope and intercept for a noiseless line", () => {
    const model = fitOls(perfectLine);
    expect(model.slope).toBeCloseTo(2, 10);
    expect(model.intercept).toBeCloseTo(1, 10);
    expect(model.definedSlope).toBe(true);
  });

  it("handles zero variance in x without producing NaN", () => {
    const points = [
      { x: 5, y: 1 },
      { x: 5, y: 3 },
      { x: 5, y: 2 },
    ];
    const model = fitOls(points);
    expect(model.definedSlope).toBe(false);
    expect(model.slope).toBe(0);
    expect(model.intercept).toBeCloseTo(2, 10);
    expect(Number.isFinite(model.intercept)).toBe(true);
  });

  it("handles an empty dataset", () => {
    const model = fitOls([]);
    expect(model.definedSlope).toBe(false);
    expect(Number.isFinite(model.slope)).toBe(true);
  });

  it("falls back to intercept 0 when the mean target itself is non-finite", () => {
    const model = fitOls([
      { x: 0, y: Infinity },
      { x: 1, y: 0 },
    ]);
    expect(model).toEqual({ slope: 0, intercept: 0, definedSlope: false });
  });

  it("treats a single point as an undefined slope with a finite mean target", () => {
    expect(fitOls([{ x: 4, y: 9 }])).toEqual({
      slope: 0,
      intercept: 9,
      definedSlope: false,
    });
  });
});

describe("predict", () => {
  it("evaluates the line at x", () => {
    expect(predict({ slope: 2, intercept: 1 }, 3)).toBe(7);
  });
});

describe("meanSquaredError", () => {
  it("is zero for a perfect fit", () => {
    expect(meanSquaredError(perfectLine, { slope: 2, intercept: 1 })).toBeCloseTo(0, 10);
  });

  it("is positive for an imperfect fit", () => {
    expect(meanSquaredError(perfectLine, { slope: 0, intercept: 0 })).toBeGreaterThan(0);
  });

  it("uses NaN as the documented sentinel for an empty dataset", () => {
    expect(Number.isNaN(meanSquaredError([], { slope: 0, intercept: 0 }))).toBe(true);
  });

  it("exposes non-finite loss so callers can classify divergence", () => {
    expect(
      Number.isFinite(meanSquaredError(perfectLine, { slope: Number.MAX_VALUE, intercept: 0 })),
    ).toBe(false);
  });
});

describe("rSquared", () => {
  it("is 1 for a perfect fit", () => {
    expect(rSquared(perfectLine, { slope: 2, intercept: 1 })).toBeCloseTo(1, 10);
  });

  it("is undefined (NaN) when total variance of y is zero", () => {
    const points = [
      { x: 1, y: 5 },
      { x: 2, y: 5 },
      { x: 3, y: 5 },
    ];
    expect(Number.isNaN(rSquared(points, fitOls(points)))).toBe(true);
  });
});

describe("gradientDescentStep", () => {
  it("reduces MSE after a step with a reasonable learning rate", () => {
    const initial = { slope: 0, intercept: 0 };
    const before = meanSquaredError(perfectLine, initial);
    const next = gradientDescentStep(perfectLine, initial, 0.05);
    const after = meanSquaredError(perfectLine, next);
    expect(after).toBeLessThan(before);
  });

  it("applies the exact batch gradients for a known dataset", () => {
    expect(gradientDescentStep(perfectLine, { slope: 0, intercept: 0 }, 0.1)).toEqual({
      slope: 1.7000000000000002,
      intercept: 0.8,
    });
  });

  it("never produces NaN when x has zero variance", () => {
    const points = [
      { x: 5, y: 1 },
      { x: 5, y: 3 },
    ];
    const next = gradientDescentStep(points, { slope: 0, intercept: 0 }, 0.1);
    expect(Number.isFinite(next.slope)).toBe(true);
    expect(Number.isFinite(next.intercept)).toBe(true);
  });

  it("returns the model unchanged for an empty dataset", () => {
    const model = { slope: 1, intercept: 2 };
    expect(gradientDescentStep([], model, 0.1)).toBe(model);
  });
});

describe("runGradientDescent", () => {
  it("converges close to the OLS solution on a noiseless line", () => {
    const result = runGradientDescent(perfectLine, { slope: 0, intercept: 0 }, 0.1);
    expect(result.model.slope).toBeCloseTo(2, 1);
    expect(result.model.intercept).toBeCloseTo(1, 1);
    expect(result.diverged).toBe(false);
  });

  it("stops within the iteration cap even with a poor learning rate", () => {
    const result = runGradientDescent(
      perfectLine,
      { slope: 0, intercept: 0 },
      0.5,
      GRADIENT_DESCENT_MAX_ITERATIONS,
    );
    expect(result.iterations).toBeLessThanOrEqual(GRADIENT_DESCENT_MAX_ITERATIONS);
  });

  it("reports convergence once loss stops improving", () => {
    const result = runGradientDescent(perfectLine, { slope: 1.9, intercept: 0.9 }, 0.1);
    expect(result.converged).toBe(true);
  });

  it("keeps running when a finite step increases the loss", () => {
    const model = { slope: 0, intercept: 0 };
    const initialLoss = meanSquaredError(perfectLine, model);
    const step = evaluateGradientDescentStep(perfectLine, model, initialLoss, 0.5);

    expect(Number.isFinite(step.loss)).toBe(true);
    expect(step.loss).toBeGreaterThan(initialLoss);
    expect(step.diverged).toBe(false);

    const result = runGradientDescent(perfectLine, model, 0.5);
    expect(result.diverged).toBe(false);
    expect(result.iterations).toBe(GRADIENT_DESCENT_MAX_ITERATIONS);
  });

  it("detects divergence from a non-finite model or loss", () => {
    const initialLoss = meanSquaredError(perfectLine, { slope: 0, intercept: 0 });
    const step = evaluateGradientDescentStep(
      perfectLine,
      { slope: 0, intercept: 0 },
      initialLoss,
      Number.MAX_VALUE,
    );
    expect(step.diverged).toBe(true);
    expect(Number.isFinite(step.loss)).toBe(false);

    expect(() =>
      evaluateGradientDescentStep(perfectLine, { slope: 0, intercept: 0 }, initialLoss, -1),
    ).toThrow(RangeError);

    const result = runGradientDescent(
      perfectLine,
      { slope: 0, intercept: 0 },
      Number.MAX_VALUE,
    );
    expect(result.diverged).toBe(true);
    expect(result.iterations).toBeLessThan(GRADIENT_DESCENT_MAX_ITERATIONS);
  });

  it("returns without training an empty dataset and enforces the iteration cap", () => {
    const empty = runGradientDescent([], { slope: 0, intercept: 0 }, 0.1);
    expect(empty.iterations).toBe(0);
    expect(empty.converged).toBe(false);
    expect(empty.diverged).toBe(false);
    expect(() =>
      runGradientDescent(
        perfectLine,
        { slope: 0, intercept: 0 },
        0.1,
        GRADIENT_DESCENT_MAX_ITERATIONS + 1,
      ),
    ).toThrow(RangeError);
  });

  it("rejects a negative or non-finite learning rate", () => {
    expect(() => runGradientDescent(perfectLine, { slope: 0, intercept: 0 }, -0.1)).toThrow(
      RangeError,
    );
    expect(() =>
      runGradientDescent(perfectLine, { slope: 0, intercept: 0 }, Infinity),
    ).toThrow(RangeError);
  });
});
