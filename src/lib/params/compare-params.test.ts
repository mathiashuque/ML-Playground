import { describe, expect, it } from "vitest";
import {
  DEFAULT_K,
  DEFAULT_MAX_DEPTH,
  DEFAULT_METRIC,
  DEFAULT_MIN_SAMPLES_SPLIT,
  DEFAULT_POINTS_PER_GROUP,
  DEFAULT_PRESET,
  DEFAULT_QUERY_X,
  DEFAULT_QUERY_Y,
  DEFAULT_SCALED,
  DEFAULT_SEED,
  DEFAULT_SPREAD,
  K_MAX,
  MAX_DEPTH_MAX,
  parseCompareParams,
  parseKnnK,
  parseKnnMetric,
  parseKnnScaled,
  parsePreset,
  parseSeed,
  parseTreeMaxDepth,
  serializeCompareParams,
} from "./compare-params";

describe("parseCompareParams", () => {
  it("falls back to defaults when the URL has nothing", () => {
    const params = parseCompareParams(new URLSearchParams());
    expect(params).toEqual({
      seed: DEFAULT_SEED,
      preset: DEFAULT_PRESET,
      pointsPerGroup: DEFAULT_POINTS_PER_GROUP,
      spread: DEFAULT_SPREAD,
      queryX: DEFAULT_QUERY_X,
      queryY: DEFAULT_QUERY_Y,
      knnK: DEFAULT_K,
      knnMetric: DEFAULT_METRIC,
      knnScaled: DEFAULT_SCALED,
      treeMaxDepth: DEFAULT_MAX_DEPTH,
      treeMinSamplesSplit: DEFAULT_MIN_SAMPLES_SPLIT,
    });
  });

  it("reads every param independently", () => {
    const params = parseCompareParams(
      new URLSearchParams(
        "seed=7&preset=circles&pointsPerGroup=60&spread=2&queryX=1&queryY=-1&knnK=9&knnMetric=manhattan&knnScaled=1&treeMaxDepth=5&treeMinSamplesSplit=6",
      ),
    );
    expect(params).toEqual({
      seed: 7,
      preset: "circles",
      pointsPerGroup: 60,
      spread: 2,
      queryX: 1,
      queryY: -1,
      knnK: 9,
      knnMetric: "manhattan",
      knnScaled: true,
      treeMaxDepth: 5,
      treeMinSamplesSplit: 6,
    });
  });

  it("rejects a preset outside blobs/circles (no iris in compare mode)", () => {
    expect(parsePreset("iris")).toBe(DEFAULT_PRESET);
    expect(parsePreset("nonsense")).toBe(DEFAULT_PRESET);
  });

  it("clamps out-of-range numeric params instead of throwing", () => {
    expect(parseKnnK(String(K_MAX + 100))).toBe(K_MAX);
    expect(parseTreeMaxDepth(String(MAX_DEPTH_MAX + 100))).toBe(MAX_DEPTH_MAX);
  });

  it("falls back invalid metric/seed to their defaults", () => {
    expect(parseKnnMetric("nonsense")).toBe(DEFAULT_METRIC);
    expect(parseSeed("abc")).toBe(DEFAULT_SEED);
  });

  it("parses the scaled flag only from the literal '1'", () => {
    expect(parseKnnScaled("1")).toBe(true);
    expect(parseKnnScaled("true")).toBe(false);
    expect(parseKnnScaled(null)).toBe(false);
  });
});

describe("serializeCompareParams", () => {
  it("writes only the provided keys, preserving unrelated existing params", () => {
    const current = new URLSearchParams("foo=bar");
    const query = serializeCompareParams(current, { knnK: 12, treeMaxDepth: 4 });
    const result = new URLSearchParams(query);
    expect(result.get("foo")).toBe("bar");
    expect(result.get("knnK")).toBe("12");
    expect(result.get("treeMaxDepth")).toBe("4");
    expect(result.get("seed")).toBeNull();
  });

  it("round-trips through parse", () => {
    const query = serializeCompareParams(new URLSearchParams(), {
      seed: 3,
      preset: "circles",
      knnScaled: true,
    });
    const parsed = parseCompareParams(new URLSearchParams(query));
    expect(parsed.seed).toBe(3);
    expect(parsed.preset).toBe("circles");
    expect(parsed.knnScaled).toBe(true);
  });
});
