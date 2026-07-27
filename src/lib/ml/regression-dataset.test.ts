import { describe, expect, it } from "vitest";
import {
  buildRegressionDataset,
  quantizeRegressionCoordinate,
  REGRESSION_COORDINATE_DECIMALS,
} from "./regression-dataset";
import {
  DEFAULT_LEARNING_RATE,
  type RegressionParams,
} from "@/lib/params/regression-params";

const params: RegressionParams = {
  seed: 42,
  pointCount: 8,
  noise: 1.5,
  outliers: true,
  learningRate: DEFAULT_LEARNING_RATE,
};

describe("buildRegressionDataset", () => {
  it("is deterministic and stores exactly the precision shown by the editor", () => {
    const first = buildRegressionDataset(params);
    const second = buildRegressionDataset(params);

    expect(first).toEqual(second);
    for (const point of first.points) {
      expect(point.x).toBe(Number(point.x.toFixed(REGRESSION_COORDINATE_DECIMALS)));
      expect(point.y).toBe(Number(point.y.toFixed(REGRESSION_COORDINATE_DECIMALS)));
    }
  });
});

describe("quantizeRegressionCoordinate", () => {
  it("rounds to editor precision and rejects non-finite input", () => {
    expect(quantizeRegressionCoordinate(1.236)).toBe(1.24);
    expect(() => quantizeRegressionCoordinate(Infinity)).toThrow(RangeError);
  });
});
