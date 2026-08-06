import { describe, expect, it } from "vitest";
import {
  accuracy,
  CONFUSION_PRESETS,
  f1Score,
  getConfusionPreset,
  invertPositiveClass,
  precision,
  recall,
  specificity,
  totalCount,
  type ConfusionCounts,
} from "./classification-metrics";

const KNOWN: ConfusionCounts = {
  truePositive: 40,
  falsePositive: 10,
  falseNegative: 20,
  trueNegative: 30,
};

describe("metrics on a known confusion matrix", () => {
  it("computes accuracy, precision, recall, specificity and F1", () => {
    expect(totalCount(KNOWN)).toBe(100);
    expect(accuracy(KNOWN)).toEqual({ defined: true, value: 0.7 });
    expect(precision(KNOWN)).toEqual({ defined: true, value: 0.8 });
    expect(recall(KNOWN)).toEqual({ defined: true, value: 2 / 3 });
    expect(specificity(KNOWN)).toEqual({ defined: true, value: 0.75 });
    const f1 = f1Score(KNOWN);
    expect(f1.defined).toBe(true);
    if (f1.defined) expect(f1.value).toBeCloseTo((2 * 0.8 * (2 / 3)) / (0.8 + 2 / 3), 10);
  });

  it("rejects negative or non-integer counts", () => {
    expect(() => accuracy({ ...KNOWN, truePositive: -1 })).toThrow(RangeError);
    expect(() => accuracy({ ...KNOWN, truePositive: 1.5 })).toThrow(RangeError);
  });
});

describe("zero-denominator states are explicit, not NaN", () => {
  const empty: ConfusionCounts = { truePositive: 0, falsePositive: 0, falseNegative: 0, trueNegative: 0 };

  it("accuracy is undefined for an empty matrix", () => {
    expect(accuracy(empty)).toEqual({ defined: false });
  });

  it("precision is undefined when nothing was predicted positive", () => {
    const counts: ConfusionCounts = { truePositive: 0, falsePositive: 0, falseNegative: 5, trueNegative: 5 };
    expect(precision(counts)).toEqual({ defined: false });
  });

  it("recall is undefined when there are no real positives", () => {
    const counts: ConfusionCounts = { truePositive: 0, falsePositive: 5, falseNegative: 0, trueNegative: 5 };
    expect(recall(counts)).toEqual({ defined: false });
  });

  it("specificity is undefined when there are no real negatives", () => {
    const counts: ConfusionCounts = { truePositive: 5, falsePositive: 0, falseNegative: 5, trueNegative: 0 };
    expect(specificity(counts)).toEqual({ defined: false });
  });

  it("F1 is undefined whenever precision or recall is undefined", () => {
    const counts: ConfusionCounts = { truePositive: 0, falsePositive: 0, falseNegative: 5, trueNegative: 5 };
    expect(f1Score(counts)).toEqual({ defined: false });
  });

  it("never produces NaN for any metric", () => {
    for (const metric of [accuracy(empty), precision(empty), recall(empty), specificity(empty), f1Score(empty)]) {
      expect(metric.defined).toBe(false);
    }
  });
});

describe("invertPositiveClass", () => {
  it("swaps TP<->TN and FP<->FN", () => {
    expect(invertPositiveClass(KNOWN)).toEqual({
      truePositive: 30,
      trueNegative: 40,
      falsePositive: 20,
      falseNegative: 10,
    });
  });

  it("changes recall to what specificity was before the swap", () => {
    const inverted = invertPositiveClass(KNOWN);
    const originalSpecificity = specificity(KNOWN);
    const invertedRecall = recall(inverted);
    expect(originalSpecificity).toEqual(invertedRecall);
  });

  it("is its own inverse", () => {
    expect(invertPositiveClass(invertPositiveClass(KNOWN))).toEqual(KNOWN);
  });
});

describe("imbalanced preset demonstrates accuracy's limitation", () => {
  it("has high accuracy but poor minority-class recall", () => {
    const preset = getConfusionPreset("imbalanced");
    const acc = accuracy(preset.counts);
    const rec = recall(preset.counts);
    expect(acc.defined && acc.value).toBeGreaterThan(0.95);
    expect(rec.defined && rec.value).toBeLessThan(0.5);
  });

  it("falls back to the first preset for an unknown id", () => {
    expect(getConfusionPreset("unknown")).toBe(CONFUSION_PRESETS[0]);
  });
});
