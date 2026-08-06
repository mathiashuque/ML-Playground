import { createSeededRandom } from "./random";
import { generateWaveDataset } from "./datasets";
import { splitDataset, type SplitResult } from "./split";
import type { Point2D } from "./point";
import type { FundamentalsParams } from "@/lib/params/fundamentals-params";

/**
 * Fixed sample count for the shared synthetic dataset behind modules 1 and
 * 3. Small enough to render as a readable table of samples per partition
 * (module 1), large enough that a degree-8 polynomial fit (module 3) isn't
 * starved of training points.
 */
export const FUNDAMENTALS_DATASET_SIZE = 90;
export const FUNDAMENTALS_DATASET_NOISE = 0.6;

export interface FundamentalsSample extends Point2D {
  id: number;
}

export interface FundamentalsDataset {
  samples: FundamentalsSample[];
  split: SplitResult<FundamentalsSample>;
}

/**
 * Kept in a plain module (no "use client") so the server page and the
 * client playground compute the exact same initial dataset from the same
 * params — mirroring `buildRegressionDataset`'s rationale for avoiding a
 * hydration mismatch from re-running seeded math on the client.
 *
 * Module 1 (data splitting) and module 3 (under/overfitting) intentionally
 * share this one dataset and split: changing the split percentages here
 * changes both the partition sizes shown in module 1 and the train/
 * validation error shown in module 3, which is the point — they're the same
 * partition, not two unrelated demos bolted together.
 */
export function buildFundamentalsDataset(params: FundamentalsParams): FundamentalsDataset {
  const sum = params.trainPercent + params.validationPercent + params.testPercent;
  if (sum !== 100) {
    throw new RangeError("split percentages must sum to exactly 100");
  }

  const points = generateWaveDataset(params.seed, FUNDAMENTALS_DATASET_SIZE, FUNDAMENTALS_DATASET_NOISE);
  const samples: FundamentalsSample[] = points.map((point, id) => ({ ...point, id }));

  const split = splitDataset(
    samples,
    { train: params.trainPercent, validation: params.validationPercent, test: params.testPercent },
    createSeededRandom(params.seed),
  );

  return { samples, split };
}
