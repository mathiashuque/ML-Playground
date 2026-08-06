import { describe, expect, it } from "vitest";
import {
  DEFAULT_LEARNING_RATE,
  DEFAULT_NOISE,
  DEFAULT_OUTLIERS,
  DEFAULT_POINT_COUNT,
  DEFAULT_SEED,
  NOISE_MAX,
  POINT_COUNT_MAX,
  POINT_COUNT_MIN,
  parseLearningRate,
  parseNoise,
  parseOutliers,
  parsePointCount,
  parseRegressionParams,
  parseSeed,
  serializeRegressionParams,
} from "./regression-params";

describe("parseSeed / parseLearningRate", () => {
  it("fall back to defaults for absent or invalid input", () => {
    expect(parseSeed(null)).toBe(DEFAULT_SEED);
    expect(parseSeed("abc")).toBe(DEFAULT_SEED);
    expect(parseLearningRate(null)).toBe(DEFAULT_LEARNING_RATE);
    expect(parseLearningRate("abc")).toBe(DEFAULT_LEARNING_RATE);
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

describe("parseRegressionParams / serializeRegressionParams", () => {
  it("round-trips a full set of params through the URL", () => {
    const current = new URLSearchParams(
      "seed=7&learningRate=0.2&pointCount=15&noise=2&outliers=1",
    );
    const parsed = parseRegressionParams(current);
    expect(parsed).toEqual({
      seed: 7,
      learningRate: 0.2,
      pointCount: 15,
      noise: 2,
      outliers: true,
    });
  });

  it("preserves unrelated query params when serializing", () => {
    const current = new URLSearchParams("foo=bar");
    const result = serializeRegressionParams(current, { seed: 3 });
    const parsed = new URLSearchParams(result.slice(1));
    expect(parsed.get("foo")).toBe("bar");
    expect(parsed.get("seed")).toBe("3");
  });

  it("round-trips every declared field while preserving an unrelated field", () => {
    const serialized = serializeRegressionParams(new URLSearchParams("view=compact"), {
      seed: 9,
      learningRate: 0.02,
      pointCount: 18,
      noise: 2.5,
      outliers: true,
    });
    const params = new URLSearchParams(serialized.slice(1));

    expect(parseRegressionParams(params)).toEqual({
      seed: 9,
      learningRate: 0.02,
      pointCount: 18,
      noise: 2.5,
      outliers: true,
    });
    expect(params.get("view")).toBe("compact");
  });

  it("serializes outliers: false as \"0\", not just omitting the key", () => {
    const serialized = serializeRegressionParams(new URLSearchParams(""), { outliers: false });
    const params = new URLSearchParams(serialized.slice(1));
    expect(params.get("outliers")).toBe("0");
    expect(parseRegressionParams(params).outliers).toBe(false);
  });
});
