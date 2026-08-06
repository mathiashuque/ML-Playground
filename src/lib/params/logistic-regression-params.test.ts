import { describe, expect, it } from "vitest";
import {
  DEFAULT_LEARNING_RATE,
  DEFAULT_POINTS_PER_GROUP,
  DEFAULT_SCALED,
  DEFAULT_SEED,
  DEFAULT_SPREAD,
  LEARNING_RATE_MAX,
  LEARNING_RATE_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  SEED_MAX,
  SEED_MIN,
  SPREAD_MAX,
  SPREAD_MIN,
  parseLearningRate,
  parseLogisticRegressionParams,
  parsePointsPerGroup,
  parseScaled,
  parseSeed,
  parseSpread,
  serializeLogisticRegressionParams,
} from "./logistic-regression-params";

describe("parseSeed", () => {
  it("falls back to the default for absent or invalid input", () => {
    expect(parseSeed(null)).toBe(DEFAULT_SEED);
    expect(parseSeed("abc")).toBe(DEFAULT_SEED);
  });

  it("clamps to the valid range", () => {
    expect(parseSeed(String(SEED_MIN - 1))).toBe(SEED_MIN);
    expect(parseSeed(String(SEED_MAX + 1))).toBe(SEED_MAX);
  });
});

describe("parsePointsPerGroup", () => {
  it("clamps to the valid range", () => {
    expect(parsePointsPerGroup(String(POINTS_PER_GROUP_MIN - 1))).toBe(POINTS_PER_GROUP_MIN);
    expect(parsePointsPerGroup(String(POINTS_PER_GROUP_MAX + 1))).toBe(POINTS_PER_GROUP_MAX);
  });

  it("falls back to the default for invalid input", () => {
    expect(parsePointsPerGroup("nope")).toBe(DEFAULT_POINTS_PER_GROUP);
  });
});

describe("parseSpread", () => {
  it("clamps to the valid range", () => {
    expect(parseSpread(String(SPREAD_MIN - 1))).toBe(SPREAD_MIN);
    expect(parseSpread(String(SPREAD_MAX + 1))).toBe(SPREAD_MAX);
  });

  it("falls back to the default for invalid input", () => {
    expect(parseSpread("nope")).toBe(DEFAULT_SPREAD);
  });
});

describe("parseLearningRate", () => {
  it("clamps to the valid range", () => {
    expect(parseLearningRate(String(LEARNING_RATE_MIN - 1))).toBe(LEARNING_RATE_MIN);
    expect(parseLearningRate(String(LEARNING_RATE_MAX + 1))).toBe(LEARNING_RATE_MAX);
  });

  it("falls back to the default for invalid input", () => {
    expect(parseLearningRate("nope")).toBe(DEFAULT_LEARNING_RATE);
  });
});

describe("parseScaled", () => {
  it("is true only for the exact string '1'", () => {
    expect(parseScaled("1")).toBe(true);
    expect(parseScaled("true")).toBe(false);
    expect(parseScaled(null)).toBe(DEFAULT_SCALED);
  });
});

describe("parseLogisticRegressionParams", () => {
  it("parses every field from the URL", () => {
    const params = parseLogisticRegressionParams(
      new URLSearchParams("seed=7&pointsPerGroup=25&spread=2&learningRate=0.3&scaled=1"),
    );
    expect(params).toEqual({
      seed: 7,
      pointsPerGroup: 25,
      spread: 2,
      learningRate: 0.3,
      scaled: true,
    });
  });

  it("falls back to defaults for an empty URL", () => {
    const params = parseLogisticRegressionParams(new URLSearchParams(""));
    expect(params).toEqual({
      seed: DEFAULT_SEED,
      pointsPerGroup: DEFAULT_POINTS_PER_GROUP,
      spread: DEFAULT_SPREAD,
      learningRate: DEFAULT_LEARNING_RATE,
      scaled: DEFAULT_SCALED,
    });
  });
});

describe("serializeLogisticRegressionParams", () => {
  it("round-trips through parse to the same params", () => {
    const query = serializeLogisticRegressionParams(new URLSearchParams(""), {
      seed: 3,
      pointsPerGroup: 12,
      spread: 1,
      learningRate: 0.05,
      scaled: true,
    });
    const parsed = parseLogisticRegressionParams(new URLSearchParams(query));
    expect(parsed).toEqual({
      seed: 3,
      pointsPerGroup: 12,
      spread: 1,
      learningRate: 0.05,
      scaled: true,
    });
  });

  it("only overwrites the fields provided, keeping the rest of the current query intact", () => {
    const current = new URLSearchParams("seed=9&pointsPerGroup=15&spread=1&learningRate=0.1&scaled=0");
    const query = serializeLogisticRegressionParams(current, { seed: 1 });
    const parsed = new URLSearchParams(query);
    expect(parsed.get("seed")).toBe("1");
    expect(parsed.get("pointsPerGroup")).toBe("15");
  });
});
