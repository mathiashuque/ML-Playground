import { describe, expect, it } from "vitest";
import {
  DEFAULT_K,
  DEFAULT_METRIC,
  DEFAULT_POINTS_PER_GROUP,
  DEFAULT_PRESET,
  DEFAULT_QUERY_X,
  DEFAULT_QUERY_Y,
  DEFAULT_SCALED,
  DEFAULT_SEED,
  DEFAULT_SPREAD,
  DEFAULT_X_SCALE,
  K_MAX,
  K_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  QUERY_MAX,
  QUERY_MIN,
  SPREAD_MAX,
  X_SCALE_MAX,
  parseK,
  parseKnnParams,
  parseMetric,
  parsePointsPerGroup,
  parsePreset,
  parseQueryX,
  parseQueryY,
  parseScaled,
  parseSeed,
  parseSpread,
  parseXScale,
  serializeKnnParams,
} from "./knn-params";

describe("parseSeed", () => {
  it("falls back to the default for absent or invalid input", () => {
    expect(parseSeed(null)).toBe(DEFAULT_SEED);
    expect(parseSeed("abc")).toBe(DEFAULT_SEED);
  });
});

describe("parsePreset", () => {
  it("accepts only the known literals, defaulting otherwise", () => {
    expect(parsePreset("circles")).toBe("circles");
    expect(parsePreset("blobs")).toBe(DEFAULT_PRESET);
    expect(parsePreset("iris")).toBe("iris");
    expect(parsePreset("spiral")).toBe(DEFAULT_PRESET);
    expect(parsePreset(null)).toBe(DEFAULT_PRESET);
  });
});

describe("parsePointsPerGroup", () => {
  it("falls back to the default when absent", () => {
    expect(parsePointsPerGroup(null)).toBe(DEFAULT_POINTS_PER_GROUP);
  });

  it("clamps to [min, max]", () => {
    expect(parsePointsPerGroup("1000")).toBe(POINTS_PER_GROUP_MAX);
    expect(parsePointsPerGroup("-5")).toBe(POINTS_PER_GROUP_MIN);
  });
});

describe("parseSpread", () => {
  it("clamps to [min, max] and falls back on invalid input", () => {
    expect(parseSpread("oops")).toBe(DEFAULT_SPREAD);
    expect(parseSpread("999")).toBe(SPREAD_MAX);
  });
});

describe("parseXScale", () => {
  it("falls back to the default and clamps to [min, max]", () => {
    expect(parseXScale(null)).toBe(DEFAULT_X_SCALE);
    expect(parseXScale("0")).toBe(1);
    expect(parseXScale("999")).toBe(X_SCALE_MAX);
  });
});

describe("parseK", () => {
  it("falls back to the default and clamps to [min, max]", () => {
    expect(parseK(null)).toBe(DEFAULT_K);
    expect(parseK("0")).toBe(K_MIN);
    expect(parseK("-3")).toBe(K_MIN);
    expect(parseK("999")).toBe(K_MAX);
    expect(parseK("7")).toBe(7);
  });
});

describe("parseMetric", () => {
  it("accepts only the known literals, defaulting otherwise", () => {
    expect(parseMetric("manhattan")).toBe("manhattan");
    expect(parseMetric("euclidean")).toBe(DEFAULT_METRIC);
    expect(parseMetric("chebyshev")).toBe(DEFAULT_METRIC);
    expect(parseMetric(null)).toBe(DEFAULT_METRIC);
  });
});

describe("parseScaled", () => {
  it("is only true for the exact literal '1'", () => {
    expect(parseScaled("1")).toBe(true);
    expect(parseScaled("true")).toBe(false);
    expect(parseScaled(null)).toBe(DEFAULT_SCALED);
    expect(parseScaled(undefined)).toBe(DEFAULT_SCALED);
  });
});

describe("parseQueryX / parseQueryY", () => {
  it("fall back to defaults and clamp to [min, max]", () => {
    expect(parseQueryX(null)).toBe(DEFAULT_QUERY_X);
    expect(parseQueryY(null)).toBe(DEFAULT_QUERY_Y);
    expect(parseQueryX("999")).toBe(QUERY_MAX);
    expect(parseQueryY("-999")).toBe(QUERY_MIN);
  });

  it("accept negative decimal values", () => {
    expect(parseQueryX("-3.5")).toBe(-3.5);
  });
});

describe("parseKnnParams / serializeKnnParams", () => {
  it("round-trips a full set of params through the URL", () => {
    const current = new URLSearchParams(
      "seed=7&preset=circles&pointsPerGroup=60&spread=2&xScale=4&k=9&metric=manhattan&scaled=1&queryX=1.5&queryY=-2.5",
    );
    const parsed = parseKnnParams(current);
    expect(parsed).toEqual({
      seed: 7,
      preset: "circles",
      pointsPerGroup: 60,
      spread: 2,
      xScale: 4,
      k: 9,
      metric: "manhattan",
      scaled: true,
      queryX: 1.5,
      queryY: -2.5,
    });
  });

  it("falls back to safe defaults for an empty query", () => {
    expect(parseKnnParams(new URLSearchParams(""))).toEqual({
      seed: DEFAULT_SEED,
      preset: DEFAULT_PRESET,
      pointsPerGroup: DEFAULT_POINTS_PER_GROUP,
      spread: DEFAULT_SPREAD,
      xScale: DEFAULT_X_SCALE,
      k: DEFAULT_K,
      metric: DEFAULT_METRIC,
      scaled: DEFAULT_SCALED,
      queryX: DEFAULT_QUERY_X,
      queryY: DEFAULT_QUERY_Y,
    });
  });

  it("preserves unrelated query params when serializing", () => {
    const current = new URLSearchParams("foo=bar");
    const result = serializeKnnParams(current, { seed: 3 });
    const parsed = new URLSearchParams(result.slice(1));
    expect(parsed.get("foo")).toBe("bar");
    expect(parsed.get("seed")).toBe("3");
  });

  it("round-trips every declared field while preserving an unrelated field", () => {
    const serialized = serializeKnnParams(new URLSearchParams("view=compact"), {
      seed: 9,
      preset: "circles",
      pointsPerGroup: 25,
      spread: 1.8,
      xScale: 3,
      k: 4,
      metric: "manhattan",
      scaled: true,
      queryX: -1,
      queryY: 2,
    });
    const params = new URLSearchParams(serialized.slice(1));

    expect(parseKnnParams(params)).toEqual({
      seed: 9,
      preset: "circles",
      pointsPerGroup: 25,
      spread: 1.8,
      xScale: 3,
      k: 4,
      metric: "manhattan",
      scaled: true,
      queryX: -1,
      queryY: 2,
    });
    expect(params.get("view")).toBe("compact");
  });
});
