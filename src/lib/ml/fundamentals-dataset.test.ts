import { describe, expect, it } from "vitest";
import { buildFundamentalsDataset, FUNDAMENTALS_DATASET_SIZE } from "./fundamentals-dataset";
import type { FundamentalsParams } from "@/lib/params/fundamentals-params";

const baseParams: FundamentalsParams = {
  seed: 7,
  trainPercent: 70,
  validationPercent: 15,
  testPercent: 15,
  confusionPreset: "balanced",
  positiveInverted: false,
  degree: 3,
};

describe("buildFundamentalsDataset", () => {
  it("is deterministic for the same params", () => {
    const a = buildFundamentalsDataset(baseParams);
    const b = buildFundamentalsDataset(baseParams);
    expect(a).toEqual(b);
  });

  it("differs for a different seed", () => {
    const a = buildFundamentalsDataset(baseParams);
    const b = buildFundamentalsDataset({ ...baseParams, seed: 8 });
    expect(a.samples).not.toEqual(b.samples);
  });

  it("produces exactly FUNDAMENTALS_DATASET_SIZE samples with unique ids", () => {
    const { samples } = buildFundamentalsDataset(baseParams);
    expect(samples).toHaveLength(FUNDAMENTALS_DATASET_SIZE);
    expect(new Set(samples.map((s) => s.id)).size).toBe(FUNDAMENTALS_DATASET_SIZE);
  });

  it("partitions the dataset with no loss or duplication", () => {
    const { split } = buildFundamentalsDataset(baseParams);
    const total = split.train.length + split.validation.length + split.test.length;
    expect(total).toBe(FUNDAMENTALS_DATASET_SIZE);
    const ids = [...split.train, ...split.validation, ...split.test].map((s) => s.id).sort((a, b) => a - b);
    expect(ids).toEqual(Array.from({ length: FUNDAMENTALS_DATASET_SIZE }, (_, i) => i));
  });

  it("produces roughly proportional partition sizes", () => {
    const { split } = buildFundamentalsDataset(baseParams);
    expect(split.train.length).toBe(63);
    expect(split.validation.length).toBe(14);
    expect(split.test.length).toBe(13);
  });

  it("rejects split percentages that don't sum to 100", () => {
    expect(() =>
      buildFundamentalsDataset({ ...baseParams, trainPercent: 50, validationPercent: 20, testPercent: 20 }),
    ).toThrow(RangeError);
  });
});
