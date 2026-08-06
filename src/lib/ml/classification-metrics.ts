/**
 * Binary classification metrics computed from a confusion matrix. Every
 * metric returns a `MetricResult` instead of a bare number: when the
 * denominator is zero the result has no well-defined value, and reporting
 * `NaN` (or worse, `0`) would read as a real, if unlucky, score. `defined:
 * false` forces callers to show that explicitly — see `formatMetric`.
 */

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

/**
 * `imbalanced` is the case module 2 exists to demonstrate: 1000 samples, only
 * 10 of them truly positive. A model that predicts "negative" almost always
 * still scores 99.1% accuracy while catching only 2 of the 10 real positives
 * (20% recall) — accuracy alone hides a model that is nearly useless for the
 * minority class.
 */
export const CONFUSION_PRESETS: ConfusionPreset[] = [
  {
    id: "balanced",
    label: "Balanceado",
    description: "Clases de tamaño similar; precisión, recall y F1 se mantienen cerca de la accuracy.",
    counts: { truePositive: 45, falseNegative: 5, falsePositive: 6, trueNegative: 44 },
  },
  {
    id: "imbalanced",
    label: "Desbalanceado (accuracy engañosa)",
    description:
      "990 negativos reales y solo 10 positivos reales: accuracy alta (99.1%) pero recall de la clase positiva muy bajo (20%).",
    counts: { truePositive: 2, falseNegative: 8, falsePositive: 1, trueNegative: 989 },
  },
];

export const DEFAULT_CONFUSION_PRESET_ID = CONFUSION_PRESETS[0].id;

export function getConfusionPreset(id: string): ConfusionPreset {
  return CONFUSION_PRESETS.find((preset) => preset.id === id) ?? CONFUSION_PRESETS[0];
}
