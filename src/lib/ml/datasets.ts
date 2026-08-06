import { createSeededRandom, randomGaussian, randomInRange, type RandomSource } from "./random";
import type { LabeledPoint2D, Point2D } from "./point";

export const MAX_DATASET_POINTS = 10_000;
export const MAX_BLOB_CLASSES = 20;
export const MAX_NOISE = 100;

function assertCount(name: string, value: number, max = MAX_DATASET_POINTS): void {
  if (!Number.isSafeInteger(value) || value < 0 || value > max) {
    throw new RangeError(`${name} must be a safe integer between 0 and ${max}`);
  }
}

function assertNoise(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0 || value > MAX_NOISE) {
    throw new RangeError(`${name} must be finite and between 0 and ${MAX_NOISE}`);
  }
}

/** Synthetic points scattered along a known line, for the regression demo. */
export function generateLinearDataset(
  seed: number,
  count: number,
  noise: number,
): Point2D[] {
  assertCount("count", count);
  assertNoise("noise", noise);
  const rng = createSeededRandom(seed);
  const trueSlope = 1.8;
  const trueIntercept = -2;

  return Array.from({ length: count }, () => {
    const x = randomInRange(rng, 0, 10);
    const y = trueSlope * x + trueIntercept + randomGaussian(rng, 0, noise);
    return { x, y };
  });
}

/**
 * A handful of points far from the generative line, deterministic from the
 * same seed but generated from a separate draw so toggling outliers on/off
 * doesn't reshuffle the base dataset.
 */
export function generateOutliers(seed: number, count: number): Point2D[] {
  assertCount("count", count);
  const rng = createSeededRandom(seed + 1_000_000);
  return Array.from({ length: count }, () => ({
    x: randomInRange(rng, 0, 10),
    y: randomInRange(rng, 25, 40) * (rng() < 0.5 ? -1 : 1),
  }));
}

/**
 * Synthetic nonlinear dataset for the fundamentos under/overfitting module:
 * `y = 2·sin(1.1x) + 0.4x + noise`, `x` uniform in `[-4, 4]`. Documented, not
 * a decorative curve — a low-degree polynomial cannot follow the sine term
 * (underfitting), a very high degree starts chasing the gaussian noise
 * instead of the underlying wave (overfitting), and a mid degree balances
 * both, which is exactly the contrast the module needs to show.
 */
export function generateWaveDataset(seed: number, count: number, noise: number): Point2D[] {
  assertCount("count", count);
  assertNoise("noise", noise);
  const rng = createSeededRandom(seed);
  return Array.from({ length: count }, () => {
    const x = randomInRange(rng, -4, 4);
    const y = 2 * Math.sin(1.1 * x) + 0.4 * x + randomGaussian(rng, 0, noise);
    return { x, y };
  });
}

export interface BlobsOptions {
  classCount: number;
  pointsPerClass: number;
  spread: number;
}

const BLOB_CENTERS: Point2D[] = [
  { x: -3, y: 2 },
  { x: 3, y: 3 },
  { x: 0, y: -4 },
];

/** Gaussian blobs around fixed centers, one per class — for KNN / decision tree / K-Means. */
export function generateBlobs(seed: number, options: BlobsOptions): LabeledPoint2D[] {
  assertCount("classCount", options.classCount, MAX_BLOB_CLASSES);
  assertCount("pointsPerClass", options.pointsPerClass);
  assertNoise("spread", options.spread);
  if (options.classCount * options.pointsPerClass > MAX_DATASET_POINTS) {
    throw new RangeError(`blob dataset cannot exceed ${MAX_DATASET_POINTS} points`);
  }

  const rng = createSeededRandom(seed);
  const points: LabeledPoint2D[] = [];

  for (let label = 0; label < options.classCount; label++) {
    const center = BLOB_CENTERS[label % BLOB_CENTERS.length];
    for (let i = 0; i < options.pointsPerClass; i++) {
      points.push({
        x: center.x + randomGaussian(rng, 0, options.spread),
        y: center.y + randomGaussian(rng, 0, options.spread),
        label,
      });
    }
  }

  return points;
}

/** Two concentric rings — a classic case where axis-aligned/linear boundaries and centroid-based clustering struggle. */
export function generateConcentricCircles(
  seed: number,
  pointsPerRing: number,
  noise: number,
): LabeledPoint2D[] {
  assertCount("pointsPerRing", pointsPerRing, Math.floor(MAX_DATASET_POINTS / 2));
  assertNoise("noise", noise);
  const rng = createSeededRandom(seed);
  const points: LabeledPoint2D[] = [];
  const radii = [2, 5];

  radii.forEach((radius, label) => {
    for (let i = 0; i < pointsPerRing; i++) {
      const angle = randomInRange(rng, 0, 2 * Math.PI);
      points.push({
        x: radius * Math.cos(angle) + randomGaussian(rng, 0, noise),
        y: radius * Math.sin(angle) + randomGaussian(rng, 0, noise),
        label,
      });
    }
  });

  return points;
}

/** Appends a few points far from any cluster — deterministic from `seed`, independent draw so they can be toggled without reshuffling the base points. */
export function generateClusterOutliers(
  seed: number,
  count: number,
  label: number,
): LabeledPoint2D[] {
  assertCount("count", count);
  if (!Number.isSafeInteger(label) || label < 0) {
    throw new RangeError("label must be a non-negative safe integer");
  }
  const rng = createSeededRandom(seed + 2_000_000);
  return Array.from({ length: count }, () => ({
    x: randomInRange(rng, -14, 14),
    y: randomInRange(rng, -14, 14),
    label,
  }));
}

export function pickRandomIndex(rng: RandomSource, length: number): number {
  if (!Number.isSafeInteger(length) || length <= 0 || length > MAX_DATASET_POINTS) {
    throw new RangeError(`length must be a safe integer between 1 and ${MAX_DATASET_POINTS}`);
  }
  const sample = rng();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError("random source must return values in [0, 1)");
  }
  return Math.floor(sample * length);
}
