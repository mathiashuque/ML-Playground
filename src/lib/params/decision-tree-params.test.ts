import { describe, expect, it } from "vitest";
import {
  DEFAULT_COMPARE,
  DEFAULT_MAX_DEPTH,
  DEFAULT_MIN_SAMPLES_SPLIT,
  DEFAULT_POINTS_PER_GROUP,
  DEFAULT_PRESET,
  DEFAULT_QUERY_X,
  DEFAULT_QUERY_Y,
  DEFAULT_SEED,
  DEFAULT_SPREAD,
  MAX_DEPTH_MAX,
  MAX_DEPTH_MIN,
  MIN_SAMPLES_SPLIT_MAX,
  MIN_SAMPLES_SPLIT_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  QUERY_MAX,
  QUERY_MIN,
  SPREAD_MAX,
  parseCompare,
  parseDecisionTreeParams,
  parseMaxDepth,
  parseMinSamplesSplit,
  parsePointsPerGroup,
  parsePreset,
  parseQueryX,
  parseQueryY,
  parseSeed,
  parseSpread,
  serializeDecisionTreeParams,
} from "./decision-tree-params";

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
    expect(parsePreset("spiral")).toBe(DEFAULT_PRESET);
    expect(parsePreset(null)).toBe(DEFAULT_PRESET);
  });
});

describe("parsePointsPerGroup", () => {
  it("falls back to the default when absent and clamps to [min, max]", () => {
    expect(parsePointsPerGroup(null)).toBe(DEFAULT_POINTS_PER_GROUP);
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

describe("parseMaxDepth", () => {
  it("falls back to the default and clamps to [MAX_DEPTH_MIN, MAX_DEPTH_MAX]", () => {
    expect(parseMaxDepth(null)).toBe(DEFAULT_MAX_DEPTH);
    expect(parseMaxDepth("0")).toBe(MAX_DEPTH_MIN);
    expect(parseMaxDepth("-3")).toBe(MAX_DEPTH_MIN);
    expect(parseMaxDepth("999")).toBe(MAX_DEPTH_MAX);
    expect(parseMaxDepth("2")).toBe(2);
  });
});

describe("parseMinSamplesSplit", () => {
  it("falls back to the default and clamps to [MIN_SAMPLES_SPLIT_MIN, MIN_SAMPLES_SPLIT_MAX]", () => {
    expect(parseMinSamplesSplit(null)).toBe(DEFAULT_MIN_SAMPLES_SPLIT);
    expect(parseMinSamplesSplit("0")).toBe(MIN_SAMPLES_SPLIT_MIN);
    expect(parseMinSamplesSplit("1")).toBe(MIN_SAMPLES_SPLIT_MIN);
    expect(parseMinSamplesSplit("999")).toBe(MIN_SAMPLES_SPLIT_MAX);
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

describe("parseCompare", () => {
  it("is only true for the exact literal '1'", () => {
    expect(parseCompare("1")).toBe(true);
    expect(parseCompare("true")).toBe(false);
    expect(parseCompare(null)).toBe(DEFAULT_COMPARE);
    expect(parseCompare(undefined)).toBe(DEFAULT_COMPARE);
  });
});

describe("parseDecisionTreeParams / serializeDecisionTreeParams", () => {
  it("round-trips a full set of params through the URL", () => {
    const current = new URLSearchParams(
      "seed=7&preset=circles&pointsPerGroup=60&spread=2&maxDepth=5&minSamplesSplit=6&queryX=1.5&queryY=-2.5&compare=1",
    );
    const parsed = parseDecisionTreeParams(current);
    expect(parsed).toEqual({
      seed: 7,
      preset: "circles",
      pointsPerGroup: 60,
      spread: 2,
      maxDepth: 5,
      minSamplesSplit: 6,
      queryX: 1.5,
      queryY: -2.5,
      compare: true,
    });
  });

  it("falls back to safe defaults for an empty query", () => {
    expect(parseDecisionTreeParams(new URLSearchParams(""))).toEqual({
      seed: DEFAULT_SEED,
      preset: DEFAULT_PRESET,
      pointsPerGroup: DEFAULT_POINTS_PER_GROUP,
      spread: DEFAULT_SPREAD,
      maxDepth: DEFAULT_MAX_DEPTH,
      minSamplesSplit: DEFAULT_MIN_SAMPLES_SPLIT,
      queryX: DEFAULT_QUERY_X,
      queryY: DEFAULT_QUERY_Y,
      compare: DEFAULT_COMPARE,
    });
  });

  it("preserves unrelated query params when serializing", () => {
    const current = new URLSearchParams("foo=bar");
    const result = serializeDecisionTreeParams(current, { seed: 3 });
    const parsed = new URLSearchParams(result.slice(1));
    expect(parsed.get("foo")).toBe("bar");
    expect(parsed.get("seed")).toBe("3");
  });

  it("round-trips every declared field while preserving an unrelated field", () => {
    const serialized = serializeDecisionTreeParams(new URLSearchParams("view=compact"), {
      seed: 9,
      preset: "circles",
      pointsPerGroup: 25,
      spread: 1.8,
      maxDepth: 7,
      minSamplesSplit: 3,
      queryX: -1,
      queryY: 2,
      compare: true,
    });
    const params = new URLSearchParams(serialized.slice(1));

    expect(parseDecisionTreeParams(params)).toEqual({
      seed: 9,
      preset: "circles",
      pointsPerGroup: 25,
      spread: 1.8,
      maxDepth: 7,
      minSamplesSplit: 3,
      queryX: -1,
      queryY: 2,
      compare: true,
    });
    expect(params.get("view")).toBe("compact");
  });
});
