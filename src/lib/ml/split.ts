import { shuffle, type RandomSource } from "./random";

export interface SplitRatios {
  train: number;
  validation: number;
  test: number;
}

export interface SplitResult<T> {
  train: T[];
  validation: T[];
  test: T[];
}

/**
 * Deterministically shuffles `items` and splits them into train/validation/
 * test partitions. Ratios do not need to sum to exactly 1 — they are
 * normalized first, so e.g. `{ train: 7, validation: 2, test: 1 }` behaves
 * like 70/20/10. Rounding is applied to train and validation counts only;
 * test always receives the remainder, so the three partitions are
 * guaranteed to add back up to `items.length` with no sample lost or
 * duplicated.
 */
export function splitDataset<T>(
  items: readonly T[],
  ratios: SplitRatios,
  rng: RandomSource,
): SplitResult<T> {
  for (const [name, ratio] of Object.entries(ratios)) {
    if (!Number.isFinite(ratio) || ratio < 0) {
      throw new RangeError(`${name} ratio must be finite and non-negative`);
    }
  }

  const total = ratios.train + ratios.validation + ratios.test;
  if (!Number.isFinite(total) || total === 0) {
    throw new RangeError("at least one split ratio must be greater than zero");
  }

  const shuffled = shuffle(items, rng);
  const trainCount = Math.round((shuffled.length * ratios.train) / total);
  const validationCount = Math.round(
    (shuffled.length * ratios.validation) / total,
  );
  const boundedTrainCount = Math.min(trainCount, shuffled.length);
  const boundedValidationCount = Math.min(
    validationCount,
    shuffled.length - boundedTrainCount,
  );

  return {
    train: shuffled.slice(0, boundedTrainCount),
    validation: shuffled.slice(
      boundedTrainCount,
      boundedTrainCount + boundedValidationCount,
    ),
    test: shuffled.slice(boundedTrainCount + boundedValidationCount),
  };
}
