import { describe, expect, it } from "vitest";
import {
  accuracy,
  buildPresetScoredSamples,
  confusionAtThreshold,
  getConfusionPresets,
  distinctThresholds,
  f1Score,
  getConfusionPreset,
  invertPositiveClass,
  prAuc,
  prCurve,
  precision,
  recall,
  rocAuc,
  rocCurve,
  specificity,
  totalCount,
  type ConfusionCounts,
  type ScoredSample,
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

describe("confusionAtThreshold", () => {
  const samples: ScoredSample[] = [
    { label: 1, score: 0.9 },
    { label: 1, score: 0.4 },
    { label: 0, score: 0.6 },
    { label: 0, score: 0.1 },
  ];

  it("predicts positive when score >= threshold", () => {
    expect(confusionAtThreshold(samples, 0.5)).toEqual({
      truePositive: 1,
      falsePositive: 1,
      falseNegative: 1,
      trueNegative: 1,
    });
  });

  it("predicts everything negative above the max score", () => {
    expect(confusionAtThreshold(samples, 1.9)).toEqual({
      truePositive: 0,
      falsePositive: 0,
      falseNegative: 2,
      trueNegative: 2,
    });
  });

  it("predicts everything positive at or below the min score", () => {
    expect(confusionAtThreshold(samples, 0.1)).toEqual({
      truePositive: 2,
      falsePositive: 2,
      falseNegative: 0,
      trueNegative: 0,
    });
  });

  it("rejects an out-of-range label", () => {
    expect(() => confusionAtThreshold([{ label: 2 as 0 | 1, score: 0.5 }], 0.5)).toThrow(RangeError);
  });
});

describe("distinctThresholds", () => {
  it("returns distinct scores descending plus one threshold above the max", () => {
    const samples: ScoredSample[] = [
      { label: 1, score: 0.9 },
      { label: 1, score: 0.4 },
      { label: 0, score: 0.6 },
      { label: 0, score: 0.1 },
    ];
    expect(distinctThresholds(samples)).toEqual([1.9, 0.9, 0.6, 0.4, 0.1]);
  });

  it("returns a single above-range threshold for an empty sample set", () => {
    expect(distinctThresholds([])).toEqual([1]);
  });
});

describe("rocCurve and prCurve on a known small dataset", () => {
  const samples: ScoredSample[] = [
    { label: 1, score: 0.9 },
    { label: 1, score: 0.4 },
    { label: 0, score: 0.6 },
    { label: 0, score: 0.1 },
  ];

  it("computes ROC points at each threshold", () => {
    const roc = rocCurve(samples);
    expect(roc).toEqual([
      { threshold: 1.9, falsePositiveRate: { defined: true, value: 0 }, truePositiveRate: { defined: true, value: 0 } },
      { threshold: 0.9, falsePositiveRate: { defined: true, value: 0 }, truePositiveRate: { defined: true, value: 0.5 } },
      { threshold: 0.6, falsePositiveRate: { defined: true, value: 0.5 }, truePositiveRate: { defined: true, value: 0.5 } },
      { threshold: 0.4, falsePositiveRate: { defined: true, value: 0.5 }, truePositiveRate: { defined: true, value: 1 } },
      { threshold: 0.1, falsePositiveRate: { defined: true, value: 1 }, truePositiveRate: { defined: true, value: 1 } },
    ]);
  });

  it("computes PR points at each threshold, with precision undefined when nothing is predicted positive", () => {
    const pr = prCurve(samples);
    expect(pr[0]).toEqual({ threshold: 1.9, precision: { defined: false }, recall: { defined: true, value: 0 } });
    expect(pr[1]).toEqual({ threshold: 0.9, precision: { defined: true, value: 1 }, recall: { defined: true, value: 0.5 } });
    expect(pr[2]).toEqual({ threshold: 0.6, precision: { defined: true, value: 0.5 }, recall: { defined: true, value: 0.5 } });
    const at04 = pr[3];
    expect(at04.recall).toEqual({ defined: true, value: 1 });
    expect(at04.precision.defined && at04.precision.value).toBeCloseTo(2 / 3, 10);
    expect(pr[4]).toEqual({ threshold: 0.1, precision: { defined: true, value: 0.5 }, recall: { defined: true, value: 1 } });
  });

  it("computes AUC-ROC via the trapezoidal rule (hand-computed: 0.75)", () => {
    const auc = rocAuc(rocCurve(samples));
    expect(auc.defined).toBe(true);
    expect(auc.defined && auc.value).toBeCloseTo(0.75, 10);
  });

  it("computes AUC-PR via the trapezoidal rule (hand-computed: 7/24)", () => {
    const auc = prAuc(prCurve(samples));
    expect(auc.defined).toBe(true);
    expect(auc.defined && auc.value).toBeCloseTo(7 / 24, 10);
  });
});

describe("rocAuc reference values", () => {
  it("is 1.0 for perfectly separated classes", () => {
    const samples: ScoredSample[] = [
      { label: 1, score: 4 },
      { label: 1, score: 3 },
      { label: 0, score: 2 },
      { label: 0, score: 1 },
    ];
    const auc = rocAuc(rocCurve(samples));
    expect(auc.defined).toBe(true);
    expect(auc.defined && auc.value).toBeCloseTo(1, 10);
  });

  it("is 0.5 for a symmetric, no-better-than-random ordering", () => {
    const samples: ScoredSample[] = [
      { label: 1, score: 1 },
      { label: 1, score: 4 },
      { label: 0, score: 2 },
      { label: 0, score: 3 },
    ];
    const auc = rocAuc(rocCurve(samples));
    expect(auc.defined).toBe(true);
    expect(auc.defined && auc.value).toBeCloseTo(0.5, 10);
  });

  it("is undefined when the sample set has no real positives or no real negatives", () => {
    const allPositive: ScoredSample[] = [
      { label: 1, score: 1 },
      { label: 1, score: 2 },
    ];
    expect(rocAuc(rocCurve(allPositive))).toEqual({ defined: false });
  });
});

describe("buildPresetScoredSamples", () => {
  it("reproduces the source confusion matrix when thresholded at 0.5", () => {
    for (const preset of getConfusionPresets("es")) {
      const samples = buildPresetScoredSamples(preset.counts, 42);
      expect(confusionAtThreshold(samples, 0.5)).toEqual(preset.counts);
    }
  });

  it("is deterministic for a given seed", () => {
    const counts = getConfusionPreset("balanced", "es").counts;
    const a = buildPresetScoredSamples(counts, 7);
    const b = buildPresetScoredSamples(counts, 7);
    expect(a).toEqual(b);
  });

  it("produces every score within [0, 1]", () => {
    const counts = getConfusionPreset("imbalanced", "es").counts;
    const samples = buildPresetScoredSamples(counts, 1);
    expect(samples.every((s) => s.score >= 0 && s.score <= 1)).toBe(true);
  });
});

describe("imbalanced preset demonstrates accuracy's limitation", () => {
  it("has high accuracy but poor minority-class recall", () => {
    const preset = getConfusionPreset("imbalanced", "es");
    const acc = accuracy(preset.counts);
    const rec = recall(preset.counts);
    expect(acc.defined && acc.value).toBeGreaterThan(0.95);
    expect(rec.defined && rec.value).toBeLessThan(0.5);
  });

  it("falls back to the first preset for an unknown id", () => {
    expect(getConfusionPreset("unknown", "es")).toEqual(getConfusionPresets("es")[0]);
  });
});
