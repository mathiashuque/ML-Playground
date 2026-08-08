import { describe, expect, it } from "vitest";
import {
  diagnoseFit,
  fitPolynomial,
  MAX_POLYNOMIAL_DEGREE,
  polynomialMse,
  polynomialRSquared,
  predictPolynomial,
  type PolynomialModel,
} from "./polynomial-fit";
import type { Point2D } from "./point";

describe("fitPolynomial", () => {
  it("recovers an exact line (degree 1) from noiseless linear points", () => {
    const points: Point2D[] = Array.from({ length: 6 }, (_, i) => ({ x: i, y: 2 * i + 1 }));
    const result = fitPolynomial(points, 1);
    expect(result.defined).toBe(true);
    if (result.defined) {
      expect(result.model.coefficients[0]).toBeCloseTo(1, 6);
      expect(result.model.coefficients[1]).toBeCloseTo(2, 6);
    }
  });

  it("recovers an exact quadratic (degree 2) from noiseless quadratic points", () => {
    const points: Point2D[] = Array.from({ length: 8 }, (_, i) => {
      const x = i - 3;
      return { x, y: 3 * x * x - x + 2 };
    });
    const result = fitPolynomial(points, 2);
    expect(result.defined).toBe(true);
    if (result.defined) {
      expect(result.model.coefficients[0]).toBeCloseTo(2, 5);
      expect(result.model.coefficients[1]).toBeCloseTo(-1, 5);
      expect(result.model.coefficients[2]).toBeCloseTo(3, 5);
    }
  });

  it("reports it cannot be computed with fewer points than degree + 1", () => {
    const points: Point2D[] = [{ x: 0, y: 0 }, { x: 1, y: 1 }];
    const result = fitPolynomial(points, 3);
    expect(result.defined).toBe(false);
  });

  it("rejects a degree outside the documented bounds", () => {
    expect(() => fitPolynomial([{ x: 0, y: 0 }], 0)).toThrow(RangeError);
    expect(() => fitPolynomial([{ x: 0, y: 0 }], MAX_POLYNOMIAL_DEGREE + 1)).toThrow(RangeError);
  });

  it("reports instability instead of returning non-finite coefficients for duplicate x values", () => {
    const points: Point2D[] = Array.from({ length: 5 }, () => ({ x: 1, y: 1 }));
    const result = fitPolynomial(points, 4);
    expect(result.defined).toBe(false);
  });

  it("reports a non-finite coordinate explicitly instead of propagating NaN", () => {
    const points: Point2D[] = [
      { x: 0, y: 0 },
      { x: 1, y: NaN },
      { x: 2, y: 2 },
    ];
    const result = fitPolynomial(points, 1);
    expect(result.defined).toBe(false);
    if (!result.defined) {
      expect(result.reason).toBe("non-finite-coordinates");
    }
  });
});

describe("predictPolynomial / polynomialMse / polynomialRSquared", () => {
  const model: PolynomialModel = { coefficients: [1, 2, 3] }; // 1 + 2x + 3x^2

  it("evaluates the polynomial at a point", () => {
    expect(predictPolynomial(model, 2)).toBe(1 + 4 + 12);
  });

  it("rejects a non-finite x", () => {
    expect(() => predictPolynomial(model, Infinity)).toThrow(RangeError);
    expect(() => predictPolynomial(model, NaN)).toThrow(RangeError);
  });

  it("computes zero MSE for a perfect fit", () => {
    const points: Point2D[] = [0, 1, 2].map((x) => ({ x, y: predictPolynomial(model, x) }));
    expect(polynomialMse(points, model)).toBeCloseTo(0, 10);
  });

  it("is NaN for an empty dataset", () => {
    expect(polynomialMse([], model)).toBeNaN();
    expect(polynomialRSquared([], model)).toBeNaN();
  });

  it("is NaN when y has zero variance (R²)", () => {
    const points: Point2D[] = [0, 1, 2].map((x) => ({ x, y: 5 }));
    expect(polynomialRSquared(points, { coefficients: [5] })).toBeNaN();
  });

  it("R² is 1 for a perfect fit with non-zero variance", () => {
    const points: Point2D[] = [0, 1, 2, 3].map((x) => ({ x, y: predictPolynomial(model, x) }));
    expect(polynomialRSquared(points, model)).toBeCloseTo(1, 10);
  });
});

describe("diagnoseFit", () => {
  it("flags underfitting when the training R² itself is low", () => {
    expect(diagnoseFit(0.2, 0.15)).toBe("underfitting");
  });

  it("flags overfitting when training R² is high but validation lags far behind", () => {
    expect(diagnoseFit(0.95, 0.5)).toBe("overfitting");
  });

  it("flags balance when both are high and close together", () => {
    expect(diagnoseFit(0.85, 0.8)).toBe("balanceado");
  });

  it("is indeterminate when either R² is NaN", () => {
    expect(diagnoseFit(NaN, 0.5)).toBe("indeterminado");
    expect(diagnoseFit(0.5, NaN)).toBe("indeterminado");
  });
});
