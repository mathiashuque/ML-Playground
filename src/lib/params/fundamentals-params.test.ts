import { describe, expect, it } from "vitest";
import {
  DEFAULT_DEGREE,
  DEFAULT_SEED,
  DEFAULT_TEST_PERCENT,
  DEFAULT_TRAIN_PERCENT,
  DEFAULT_VALIDATION_PERCENT,
  DEGREE_MAX,
  DEGREE_MIN,
  parseConfusionPreset,
  parseDegree,
  parseFundamentalsParams,
  parsePositiveInverted,
  parseSeed,
  parseTestPercent,
  parseTrainPercent,
  parseValidationPercent,
  serializeFundamentalsParams,
  splitPercentagesSumTo100,
} from "./fundamentals-params";

describe("parseSeed / parseDegree", () => {
  it("fall back to defaults for absent or invalid input", () => {
    expect(parseSeed(null)).toBe(DEFAULT_SEED);
    expect(parseSeed("nope")).toBe(DEFAULT_SEED);
    expect(parseDegree(null)).toBe(DEFAULT_DEGREE);
  });

  it("clamps degree to its documented bounds", () => {
    expect(parseDegree("0")).toBe(DEGREE_MIN);
    expect(parseDegree("999")).toBe(DEGREE_MAX);
  });
});

describe("split percentages", () => {
  it("fall back to defaults when absent", () => {
    expect(parseTrainPercent(null)).toBe(DEFAULT_TRAIN_PERCENT);
    expect(parseValidationPercent(null)).toBe(DEFAULT_VALIDATION_PERCENT);
    expect(parseTestPercent(null)).toBe(DEFAULT_TEST_PERCENT);
  });

  it("clamps to [0, 100]", () => {
    expect(parseTrainPercent("150")).toBe(100);
    expect(parseTrainPercent("-10")).toBe(0);
  });
});

describe("splitPercentagesSumTo100", () => {
  it("is true only when the three fields add up to exactly 100", () => {
    expect(splitPercentagesSumTo100({ trainPercent: 70, validationPercent: 15, testPercent: 15 })).toBe(true);
    expect(splitPercentagesSumTo100({ trainPercent: 70, validationPercent: 15, testPercent: 10 })).toBe(false);
  });
});

describe("parseConfusionPreset", () => {
  it("accepts a known preset id", () => {
    expect(parseConfusionPreset("imbalanced")).toBe("imbalanced");
  });

  it("falls back to the default for an unknown or absent id", () => {
    expect(parseConfusionPreset("made-up")).toBe("balanced");
    expect(parseConfusionPreset(null)).toBe("balanced");
  });
});

describe("parsePositiveInverted", () => {
  it("is only true for the exact literal '1'", () => {
    expect(parsePositiveInverted("1")).toBe(true);
    expect(parsePositiveInverted("true")).toBe(false);
    expect(parsePositiveInverted(null)).toBe(false);
  });
});

describe("parseFundamentalsParams", () => {
  it("falls back the whole split to defaults when percentages don't sum to 100", () => {
    const params = parseFundamentalsParams(
      new URLSearchParams("trainPercent=50&validationPercent=20&testPercent=10"),
    );
    expect(params.trainPercent).toBe(DEFAULT_TRAIN_PERCENT);
    expect(params.validationPercent).toBe(DEFAULT_VALIDATION_PERCENT);
    expect(params.testPercent).toBe(DEFAULT_TEST_PERCENT);
  });

  it("round-trips a full valid set of params through the URL", () => {
    const current = new URLSearchParams(
      "seed=3&trainPercent=60&validationPercent=20&testPercent=20&confusionPreset=imbalanced&positiveInverted=1&degree=5",
    );
    expect(parseFundamentalsParams(current)).toEqual({
      seed: 3,
      trainPercent: 60,
      validationPercent: 20,
      testPercent: 20,
      confusionPreset: "imbalanced",
      positiveInverted: true,
      degree: 5,
    });
  });
});

describe("serializeFundamentalsParams", () => {
  it("preserves unrelated query params while updating known fields", () => {
    const result = serializeFundamentalsParams(new URLSearchParams("foo=bar"), {
      seed: 9,
      degree: 4,
    });
    const parsed = new URLSearchParams(result.slice(1));
    expect(parsed.get("foo")).toBe("bar");
    expect(parsed.get("seed")).toBe("9");
    expect(parsed.get("degree")).toBe("4");
  });

  it("serializes positiveInverted as \"1\" or \"0\"", () => {
    const inverted = serializeFundamentalsParams(new URLSearchParams(""), { positiveInverted: true });
    expect(new URLSearchParams(inverted.slice(1)).get("positiveInverted")).toBe("1");

    const notInverted = serializeFundamentalsParams(new URLSearchParams(""), {
      positiveInverted: false,
    });
    expect(new URLSearchParams(notInverted.slice(1)).get("positiveInverted")).toBe("0");
  });
});
