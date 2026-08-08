/**
 * Binary classification metrics computed from a confusion matrix. Every
 * metric returns a `MetricResult` instead of a bare number: when the
 * denominator is zero the result has no well-defined value, and reporting
 * `NaN` (or worse, `0`) would read as a real, if unlucky, score. `defined:
 * false` forces callers to show that explicitly — see `formatMetric`.
 */

import { createSeededRandom, randomInRange } from "./random";
import type { Locale } from "@/i18n/config";

export interface ConfusionCounts {
  truePositive: number;
  falsePositive: number;
  falseNegative: number;
  trueNegative: number;
}

export type MetricResult = { defined: true; value: number } | { defined: false };

function assertCounts(counts: ConfusionCounts): void {
  for (const [name, value] of Object.entries(counts)) {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new RangeError(`${name} must be a non-negative safe integer`);
    }
  }
}

export function totalCount(counts: ConfusionCounts): number {
  assertCounts(counts);
  return counts.truePositive + counts.falsePositive + counts.falseNegative + counts.trueNegative;
}

export function accuracy(counts: ConfusionCounts): MetricResult {
  const total = totalCount(counts);
  if (total === 0) return { defined: false };
  return { defined: true, value: (counts.truePositive + counts.trueNegative) / total };
}

export function precision(counts: ConfusionCounts): MetricResult {
  assertCounts(counts);
  const denominator = counts.truePositive + counts.falsePositive;
  if (denominator === 0) return { defined: false };
  return { defined: true, value: counts.truePositive / denominator };
}

export function recall(counts: ConfusionCounts): MetricResult {
  assertCounts(counts);
  const denominator = counts.truePositive + counts.falseNegative;
  if (denominator === 0) return { defined: false };
  return { defined: true, value: counts.truePositive / denominator };
}

export function specificity(counts: ConfusionCounts): MetricResult {
  assertCounts(counts);
  const denominator = counts.trueNegative + counts.falsePositive;
  if (denominator === 0) return { defined: false };
  return { defined: true, value: counts.trueNegative / denominator };
}

/** Harmonic mean of precision and recall. Undefined if either is undefined, or if both are zero. */
export function f1Score(counts: ConfusionCounts): MetricResult {
  const p = precision(counts);
  const r = recall(counts);
  if (!p.defined || !r.defined) return { defined: false };
  const denominator = p.value + r.value;
  if (denominator === 0) return { defined: false };
  return { defined: true, value: (2 * p.value * r.value) / denominator };
}

/**
 * Swaps which class counts as "positive". A confusion matrix is only
 * meaningful relative to a chosen positive class — inverting it swaps true
 * positives with true negatives, and false positives with false negatives,
 * rather than recomputing anything from raw labels.
 */
export function invertPositiveClass(counts: ConfusionCounts): ConfusionCounts {
  assertCounts(counts);
  return {
    truePositive: counts.trueNegative,
    trueNegative: counts.truePositive,
    falsePositive: counts.falseNegative,
    falseNegative: counts.falsePositive,
  };
}

export interface ConfusionPreset {
  id: string;
  label: string;
  description: string;
  counts: ConfusionCounts;
}

const PRESET_COUNTS: Record<string, ConfusionCounts> = {
  balanced: { truePositive: 45, falseNegative: 5, falsePositive: 6, trueNegative: 44 },
  imbalanced: { truePositive: 2, falseNegative: 8, falsePositive: 1, trueNegative: 989 },
};

/**
 * `imbalanced` is the case module 2 exists to demonstrate: 1000 samples, only
 * 10 of them truly positive. A model that predicts "negative" almost always
 * still scores 99.1% accuracy while catching only 2 of the 10 real positives
 * (20% recall) — accuracy alone hides a model that is nearly useless for the
 * minority class.
 */
const PRESET_CONTENT: Record<Locale, { id: string; label: string; description: string }[]> = {
  es: [
    {
      id: "balanced",
      label: "Balanceado",
      description: "Clases de tamaño similar; precisión, recall y F1 se mantienen cerca de la accuracy.",
    },
    {
      id: "imbalanced",
      label: "Desbalanceado (accuracy engañosa)",
      description:
        "990 negativos reales y solo 10 positivos reales: accuracy alta (99.1%) pero recall de la clase positiva muy bajo (20%).",
    },
  ],
  en: [
    {
      id: "balanced",
      label: "Balanced",
      description: "Classes of similar size; precision, recall, and F1 stay close to accuracy.",
    },
    {
      id: "imbalanced",
      label: "Imbalanced (misleading accuracy)",
      description:
        "990 real negatives and only 10 real positives: high accuracy (99.1%) but very low recall for the positive class (20%).",
    },
  ],
};

export function getConfusionPresets(locale: Locale): ConfusionPreset[] {
  return PRESET_CONTENT[locale].map((entry) => ({ ...entry, counts: PRESET_COUNTS[entry.id] }));
}

export const CONFUSION_PRESET_IDS = PRESET_CONTENT.es.map((entry) => entry.id);

export const DEFAULT_CONFUSION_PRESET_ID = CONFUSION_PRESET_IDS[0];

export function getConfusionPreset(id: string, locale: Locale): ConfusionPreset {
  const presets = getConfusionPresets(locale);
  return presets.find((preset) => preset.id === id) ?? presets[0];
}

/**
 * ROC and precision-recall curves need per-sample scores, not a single
 * pre-aggregated matrix: sweeping a decision threshold over `score` produces
 * a different confusion matrix at every point on the curve. `label` follows
 * the same "positive class" convention as `ConfusionCounts` — `1` is
 * positive, `0` is negative.
 */
export interface ScoredSample {
  label: 0 | 1;
  score: number;
}

function assertScoredSamples(samples: readonly ScoredSample[]): void {
  for (const sample of samples) {
    if (sample.label !== 0 && sample.label !== 1) {
      throw new RangeError("label must be 0 or 1");
    }
    if (!Number.isFinite(sample.score)) {
      throw new RangeError("score must be finite");
    }
  }
}

/**
 * Confusion matrix from per-sample scores at a single threshold: a sample is
 * predicted positive when `score >= threshold`. `rocCurve`/`prCurve` call
 * this once per swept threshold, reusing `precision`/`recall`/`specificity`
 * on the result instead of duplicating the counting logic.
 */
export function confusionAtThreshold(samples: readonly ScoredSample[], threshold: number): ConfusionCounts {
  assertScoredSamples(samples);
  if (!Number.isFinite(threshold)) {
    throw new RangeError("threshold must be finite");
  }

  let truePositive = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  let trueNegative = 0;

  for (const { label, score } of samples) {
    const predictedPositive = score >= threshold;
    if (predictedPositive && label === 1) truePositive++;
    else if (predictedPositive && label === 0) falsePositive++;
    else if (!predictedPositive && label === 1) falseNegative++;
    else trueNegative++;
  }

  return { truePositive, falsePositive, falseNegative, trueNegative };
}

/**
 * Thresholds to sweep for a curve: every distinct score present in the
 * sample set (descending), plus one threshold strictly above the maximum
 * score so the curve always includes the "predict everything negative"
 * point (FPR = 0, TPR = 0 / recall = 0). Scores between two consecutive
 * distinct values all produce the same confusion matrix, so anything finer
 * would just repeat points.
 */
export function distinctThresholds(samples: readonly ScoredSample[]): number[] {
  assertScoredSamples(samples);
  const scores = Array.from(new Set(samples.map((sample) => sample.score))).sort((a, b) => b - a);
  const aboveMax = scores.length > 0 ? scores[0] + 1 : 1;
  return [aboveMax, ...scores];
}

export interface RocPoint {
  threshold: number;
  falsePositiveRate: MetricResult;
  truePositiveRate: MetricResult;
}

/**
 * ROC curve: false-positive rate (x) vs. true-positive rate (y) at every
 * swept threshold. Both rates come straight from `specificity`/`recall` on
 * the per-threshold matrix — `falsePositiveRate` is `1 - specificity`, kept
 * as `MetricResult` so "no real negatives in this dataset" stays explicit
 * instead of silently becoming `NaN` or `0`.
 */
export function rocCurve(samples: readonly ScoredSample[], thresholds?: readonly number[]): RocPoint[] {
  assertScoredSamples(samples);
  const sweep = thresholds ?? distinctThresholds(samples);
  return sweep.map((threshold) => {
    const counts = confusionAtThreshold(samples, threshold);
    const spec = specificity(counts);
    return {
      threshold,
      falsePositiveRate: spec.defined ? { defined: true, value: 1 - spec.value } : spec,
      truePositiveRate: recall(counts),
    };
  });
}

export interface PrPoint {
  threshold: number;
  precision: MetricResult;
  recall: MetricResult;
}

/** Precision-recall curve: precision and recall at every swept threshold. */
export function prCurve(samples: readonly ScoredSample[], thresholds?: readonly number[]): PrPoint[] {
  assertScoredSamples(samples);
  const sweep = thresholds ?? distinctThresholds(samples);
  return sweep.map((threshold) => {
    const counts = confusionAtThreshold(samples, threshold);
    return { threshold, precision: precision(counts), recall: recall(counts) };
  });
}

/**
 * Trapezoidal-rule area under a curve given as (x, y) pairs, assumed sorted
 * by ascending `x` already — both `rocAuc` and `prAuc` sort before calling
 * this. Standard and exact for a piecewise-linear curve like ROC/PR, which
 * is exactly what a finite threshold sweep produces.
 */
function trapezoidalArea(points: ReadonlyArray<{ x: number; y: number }>): number {
  let area = 0;
  for (let i = 1; i < points.length; i++) {
    const { x: x0, y: y0 } = points[i - 1];
    const { x: x1, y: y1 } = points[i];
    area += ((y0 + y1) / 2) * (x1 - x0);
  }
  return area;
}

/**
 * Area under the ROC curve. Points where either rate is undefined (no real
 * positives, or no real negatives, in the sample set) are dropped — they
 * carry no defined area — and the remainder is sorted by FPR before
 * integrating, since `rocCurve`'s sweep order (by threshold) need not match
 * ascending FPR order. Undefined with fewer than two usable points, the
 * minimum needed to bound any area.
 */
export function rocAuc(points: readonly RocPoint[]): MetricResult {
  const usable = points
    .filter((point) => point.falsePositiveRate.defined && point.truePositiveRate.defined)
    .map((point) => ({
      x: point.falsePositiveRate.defined ? point.falsePositiveRate.value : 0,
      y: point.truePositiveRate.defined ? point.truePositiveRate.value : 0,
    }))
    .sort((a, b) => a.x - b.x);

  if (usable.length < 2) return { defined: false };
  return { defined: true, value: trapezoidalArea(usable) };
}

/**
 * Area under the precision-recall curve (a.k.a. average precision), by the
 * same trapezoidal integration as `rocAuc` but over (recall, precision)
 * pairs sorted by ascending recall.
 */
export function prAuc(points: readonly PrPoint[]): MetricResult {
  const usable = points
    .filter((point) => point.precision.defined && point.recall.defined)
    .map((point) => ({
      x: point.recall.defined ? point.recall.value : 0,
      y: point.precision.defined ? point.precision.value : 0,
    }))
    .sort((a, b) => a.x - b.x);

  if (usable.length < 2) return { defined: false };
  return { defined: true, value: trapezoidalArea(usable) };
}

/**
 * Synthetic per-sample scores that collapse back to a given confusion
 * matrix when thresholded at exactly 0.5 — so the ROC/PR curves in the
 * fundamentos demo stay consistent with whichever preset/edited matrix is
 * already shown, instead of drawing an unrelated dataset. Each matrix cell
 * becomes that many samples with the matching label, scored uniformly on
 * the side of 0.5 required to reproduce that cell (e.g. true positives are
 * label 1 with a score drawn from `[0.5, 1]`); thresholding the result at
 * 0.5 reconstructs the original counts exactly, while other thresholds show
 * how the same matrix would look under a stricter or looser cut. Uses the
 * project's seeded PRNG (`random.ts`) so the generated scores are
 * reproducible for a given seed, per ADR 0002.
 */
export function buildPresetScoredSamples(counts: ConfusionCounts, seed: number): ScoredSample[] {
  assertCounts(counts);
  const rng = createSeededRandom(seed);
  const samples: ScoredSample[] = [];
  for (let i = 0; i < counts.truePositive; i++) {
    samples.push({ label: 1, score: randomInRange(rng, 0.5, 1) });
  }
  for (let i = 0; i < counts.falseNegative; i++) {
    samples.push({ label: 1, score: randomInRange(rng, 0, 0.5) });
  }
  for (let i = 0; i < counts.falsePositive; i++) {
    samples.push({ label: 0, score: randomInRange(rng, 0.5, 1) });
  }
  for (let i = 0; i < counts.trueNegative; i++) {
    samples.push({ label: 0, score: randomInRange(rng, 0, 0.5) });
  }
  return samples;
}
