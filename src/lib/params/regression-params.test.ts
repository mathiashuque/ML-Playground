import { describe, expect, it } from "vitest";
import {
  DEFAULT_LEARNING_RATE,
  DEFAULT_NOISE,
  DEFAULT_OUTLIERS,
  DEFAULT_POINT_COUNT,
  DEFAULT_SEED,
  LEARNING_RATE_MAX,
  NOISE_MAX,
  POINT_COUNT_MAX,
  POINT_COUNT_MIN,
  parseLearningRate,
  parseNoise,
  parseOutliers,
  parsePointCount,
  parseRegressionParams,
  parseSeed,
} from "./regression-params";

describe("parseSeed / parseLearningRate", () => {
  it("fall back to defaults for absent or invalid input", () => {
    expect(parseSeed(null)).toBe(DEFAULT_SEED);
    expect(parseSeed("abc")).toBe(DEFAULT_SEED);
    expect(parseLearningRate(null)).toBe(DEFAULT_LEARNING_RATE);
    expect(parseLearningRate("abc")).toBe(DEFAULT_LEARNING_RATE);
  });

  it("clamps the learning rate to the range exposed by the demo", () => {
    expect(parseLearningRate("1")).toBe(LEARNING_RATE_MAX);
  });
});

describe("parsePointCount", () => {
  it("falls back to the default when absent", () => {
    expect(parsePointCount(null)).toBe(DEFAULT_POINT_COUNT);
  });

  it("clamps to [min, max]", () => {
    expect(parsePointCount("1000")).toBe(POINT_COUNT_MAX);
    expect(parsePointCount("-5")).toBe(POINT_COUNT_MIN);
  });

  it("parses a valid count", () => {
    expect(parsePointCount("20")).toBe(20);
  });
});

describe("parseNoise", () => {
  it("falls back to the default when absent or invalid", () => {
    expect(parseNoise(null)).toBe(DEFAULT_NOISE);
    expect(parseNoise("oops")).toBe(DEFAULT_NOISE);
  });

  it("clamps to [0, max]", () => {
    expect(parseNoise("-3")).toBe(0);
    expect(parseNoise("999")).toBe(NOISE_MAX);
  });
});

describe("parseOutliers", () => {
  it("is only true for the exact literal '1'", () => {
    expect(parseOutliers("1")).toBe(true);
    expect(parseOutliers("true")).toBe(false);
    expect(parseOutliers(null)).toBe(DEFAULT_OUTLIERS);
    expect(parseOutliers(undefined)).toBe(DEFAULT_OUTLIERS);
  });
});

describe("parseRegressionParams", () => {
  it("parses a full set of params from the URL", () => {
    const current = new URLSearchParams(
      "seed=7&learningRate=0.04&pointCount=15&noise=2&outliers=1",
    );
    const parsed = parseRegressionParams(current);
    expect(parsed).toEqual({
      seed: 7,
      learningRate: 0.04,
      pointCount: 15,
      noise: 2,
      outliers: true,
    });
  });
});
