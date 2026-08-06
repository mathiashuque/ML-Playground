import { describe, expect, it } from "vitest";
import {
  DEFAULT_INIT,
  DEFAULT_K,
  DEFAULT_N_INIT,
  DEFAULT_POINTS_PER_GROUP,
  DEFAULT_PRESET,
  DEFAULT_SEED,
  DEFAULT_SPREAD,
  K_MAX,
  K_MIN,
  N_INIT_MAX,
  N_INIT_MIN,
  POINTS_PER_GROUP_MAX,
  POINTS_PER_GROUP_MIN,
  SPREAD_MAX,
  parseInit,
  parseK,
  parseKMeansParams,
  parseNInit,
  parsePointsPerGroup,
  parsePreset,
  parseSeed,
  parseSpread,
  serializeKMeansParams,
} from "./k-means-params";

describe("parseSeed", () => {
  it("falls back to the default for absent or invalid input", () => {
    expect(parseSeed(null)).toBe(DEFAULT_SEED);
    expect(parseSeed("abc")).toBe(DEFAULT_SEED);
  });
});

describe("parsePreset", () => {
  it("accepts only the known literals, defaulting otherwise", () => {
    expect(parsePreset("circles")).toBe("circles");
    expect(parsePreset("outliers")).toBe("outliers");
    expect(parsePreset("blobs")).toBe(DEFAULT_PRESET);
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

describe("parseK", () => {
  it("falls back to the default and clamps to [min, max]", () => {
    expect(parseK(null)).toBe(DEFAULT_K);
    expect(parseK("0")).toBe(K_MIN);
    expect(parseK("-3")).toBe(K_MIN);
    expect(parseK("999")).toBe(K_MAX);
    expect(parseK("2")).toBe(2);
  });

  it("caps k at the palette's color+shape capacity, not an arbitrary number", () => {
    expect(K_MAX).toBeGreaterThanOrEqual(3);
    expect(K_MAX).toBeLessThanOrEqual(10);
  });
});

describe("parseInit", () => {
  it("accepts only the known literals, defaulting otherwise", () => {
    expect(parseInit("kmeans++")).toBe("kmeans++");
    expect(parseInit("random")).toBe(DEFAULT_INIT);
    expect(parseInit("forgy")).toBe(DEFAULT_INIT);
    expect(parseInit(null)).toBe(DEFAULT_INIT);
  });
});

describe("parseNInit", () => {
  it("falls back to the default and clamps to [min, max]", () => {
    expect(parseNInit(null)).toBe(DEFAULT_N_INIT);
    expect(parseNInit("0")).toBe(N_INIT_MIN);
    expect(parseNInit("-3")).toBe(N_INIT_MIN);
    expect(parseNInit("999")).toBe(N_INIT_MAX);
    expect(parseNInit("5")).toBe(5);
  });

  it("defaults to 1, keeping n_init off by default (byte-for-byte the pre-existing single-run behavior)", () => {
    expect(DEFAULT_N_INIT).toBe(1);
  });
});

describe("parseKMeansParams / serializeKMeansParams", () => {
  it("round-trips a full set of params through the URL", () => {
    const current = new URLSearchParams(
      "seed=7&preset=outliers&pointsPerGroup=60&spread=2&k=4&init=kmeans%2B%2B&nInit=5",
    );
    const parsed = parseKMeansParams(current);
    expect(parsed).toEqual({
      seed: 7,
      preset: "outliers",
      pointsPerGroup: 60,
      spread: 2,
      k: 4,
      init: "kmeans++",
      nInit: 5,
    });
  });

  it("falls back to safe defaults for an empty query", () => {
    expect(parseKMeansParams(new URLSearchParams(""))).toEqual({
      seed: DEFAULT_SEED,
      preset: DEFAULT_PRESET,
      pointsPerGroup: DEFAULT_POINTS_PER_GROUP,
      spread: DEFAULT_SPREAD,
      k: DEFAULT_K,
      init: DEFAULT_INIT,
      nInit: DEFAULT_N_INIT,
    });
  });

  it("preserves unrelated query params when serializing", () => {
    const current = new URLSearchParams("foo=bar");
    const result = serializeKMeansParams(current, { seed: 3 });
    const parsed = new URLSearchParams(result.slice(1));
    expect(parsed.get("foo")).toBe("bar");
    expect(parsed.get("seed")).toBe("3");
  });

  it("round-trips every declared field while preserving an unrelated field", () => {
    const serialized = serializeKMeansParams(new URLSearchParams("view=compact"), {
      seed: 9,
      preset: "circles",
      pointsPerGroup: 25,
      spread: 1.8,
      k: 5,
      init: "kmeans++",
      nInit: 3,
    });
    const params = new URLSearchParams(serialized.slice(1));

    expect(parseKMeansParams(params)).toEqual({
      seed: 9,
      preset: "circles",
      pointsPerGroup: 25,
      spread: 1.8,
      k: 5,
      init: "kmeans++",
      nInit: 3,
    });
    expect(params.get("view")).toBe("compact");
  });

  it("never encodes run state such as phase, frame, or iteration", () => {
    const serialized = serializeKMeansParams(new URLSearchParams(""), { seed: 1 });
    const params = new URLSearchParams(serialized.slice(1));
    expect(params.get("phase")).toBeNull();
    expect(params.get("frame")).toBeNull();
    expect(params.get("iteration")).toBeNull();
  });
});
