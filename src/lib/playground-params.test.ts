import { describe, expect, it } from "vitest";
import {
  DEFAULT_LEARNING_RATE,
  DEFAULT_SEED,
  LEARNING_RATE_MAX,
  LEARNING_RATE_MIN,
  SEED_MAX,
  SEED_MIN,
  parseLearningRate,
  parsePlaygroundParams,
  parseSeed,
  serializePlaygroundParams,
} from "./playground-params";

describe("parseSeed", () => {
  it("falls back to the default when absent", () => {
    expect(parseSeed(null)).toBe(DEFAULT_SEED);
    expect(parseSeed(undefined)).toBe(DEFAULT_SEED);
    expect(parseSeed("")).toBe(DEFAULT_SEED);
  });

  it("falls back to the default on invalid input", () => {
    expect(parseSeed("not-a-number")).toBe(DEFAULT_SEED);
  });

  it("parses a valid integer", () => {
    expect(parseSeed("7")).toBe(7);
  });

  it("clamps values below the minimum", () => {
    expect(parseSeed("-100")).toBe(SEED_MIN);
  });

  it("clamps values above the maximum", () => {
    expect(parseSeed("999999")).toBe(SEED_MAX);
  });
});

describe("parseLearningRate", () => {
  it("falls back to the default when absent", () => {
    expect(parseLearningRate(null)).toBe(DEFAULT_LEARNING_RATE);
    expect(parseLearningRate(undefined)).toBe(DEFAULT_LEARNING_RATE);
    expect(parseLearningRate("")).toBe(DEFAULT_LEARNING_RATE);
  });

  it("falls back to the default on invalid input", () => {
    expect(parseLearningRate("abc")).toBe(DEFAULT_LEARNING_RATE);
  });

  it("parses a valid float", () => {
    expect(parseLearningRate("0.25")).toBe(0.25);
  });

  it("clamps values below the minimum", () => {
    expect(parseLearningRate("-1")).toBe(LEARNING_RATE_MIN);
  });

  it("clamps values above the maximum", () => {
    expect(parseLearningRate("50")).toBe(LEARNING_RATE_MAX);
  });
});

describe("parsePlaygroundParams", () => {
  it("reads both params from a URLSearchParams instance", () => {
    const params = new URLSearchParams("seed=12&learningRate=0.5");
    expect(parsePlaygroundParams(params)).toEqual({ seed: 12, learningRate: 0.5 });
  });

  it("uses defaults for missing params", () => {
    const params = new URLSearchParams("");
    expect(parsePlaygroundParams(params)).toEqual({
      seed: DEFAULT_SEED,
      learningRate: DEFAULT_LEARNING_RATE,
    });
  });
});

describe("serializePlaygroundParams", () => {
  it("sets a new value while preserving existing params", () => {
    const current = new URLSearchParams("seed=1&learningRate=0.2&other=x");
    const result = serializePlaygroundParams(current, { seed: 99 });

    const parsed = new URLSearchParams(result.slice(1));
    expect(parsed.get("seed")).toBe("99");
    expect(parsed.get("learningRate")).toBe("0.2");
    expect(parsed.get("other")).toBe("x");
  });

  it("can update both params at once", () => {
    const current = new URLSearchParams("");
    const result = serializePlaygroundParams(current, {
      seed: 5,
      learningRate: 0.3,
    });

    expect(result).toBe("?seed=5&learningRate=0.3");
  });
});
