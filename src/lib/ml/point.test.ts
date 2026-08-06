import { describe, expect, it } from "vitest";
import {
  applyStandardScaler,
  distanceByMetric,
  euclideanDistance,
  fitStandardScaler,
  manhattanDistance,
} from "./point";

describe("euclideanDistance", () => {
  it("computes the known 3-4-5 case", () => {
    expect(euclideanDistance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("is zero for identical points", () => {
    expect(euclideanDistance({ x: 2, y: -1 }, { x: 2, y: -1 })).toBe(0);
  });

  it("rejects non-finite coordinates instead of propagating them", () => {
    expect(() => euclideanDistance({ x: Infinity, y: 0 }, { x: 0, y: 0 })).toThrow(
      RangeError,
    );
  });

  it("rejects finite-but-too-large coordinates whose distance overflows to Infinity", () => {
    expect(() =>
      euclideanDistance({ x: Number.MAX_VALUE, y: 0 }, { x: -Number.MAX_VALUE, y: 0 }),
    ).toThrow(RangeError);
  });
});

describe("manhattanDistance", () => {
  it("sums absolute differences", () => {
    expect(manhattanDistance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(7);
  });

  it("rejects finite-but-too-large coordinates whose distance overflows to Infinity", () => {
    expect(() =>
      manhattanDistance({ x: Number.MAX_VALUE, y: 0 }, { x: -Number.MAX_VALUE, y: 0 }),
    ).toThrow(RangeError);
  });
});

describe("distanceByMetric", () => {
  it("dispatches to euclidean or manhattan", () => {
    const a = { x: 0, y: 0 };
    const b = { x: 3, y: 4 };
    expect(distanceByMetric(a, b, "euclidean")).toBe(5);
    expect(distanceByMetric(a, b, "manhattan")).toBe(7);
  });
});

describe("fitStandardScaler / applyStandardScaler", () => {
  it("centers to mean 0 and unit variance on a known dataset", () => {
    const points = [
      { x: 0, y: 10 },
      { x: 2, y: 20 },
      { x: 4, y: 30 },
    ];
    const scaler = fitStandardScaler(points);
    expect(scaler.meanX).toBe(2);
    expect(scaler.meanY).toBe(20);

    const scaled = points.map((p) => applyStandardScaler(p, scaler));
    const meanScaledX = scaled.reduce((sum, p) => sum + p.x, 0) / scaled.length;
    expect(meanScaledX).toBeCloseTo(0, 10);
  });

  it("does not produce NaN/Infinity when a feature has zero variance", () => {
    const points = [
      { x: 5, y: 1 },
      { x: 5, y: 2 },
      { x: 5, y: 3 },
    ];
    const scaler = fitStandardScaler(points);
    expect(scaler.stdX).toBe(1);

    const scaled = applyStandardScaler({ x: 5, y: 2 }, scaler);
    expect(Number.isFinite(scaled.x)).toBe(true);
    expect(scaled.x).toBe(0);
  });

  it("handles an empty dataset without dividing by zero", () => {
    const scaler = fitStandardScaler([]);
    expect(scaler).toEqual({ meanX: 0, meanY: 0, stdX: 1, stdY: 1 });
  });

  it("scales a query with the training scaler and does not mutate either input", () => {
    const training = [
      { x: 0, y: 10 },
      { x: 10, y: 20 },
    ];
    const query = { x: 5, y: 15 };
    const scaler = fitStandardScaler(training);
    const scaled = applyStandardScaler(query, scaler);

    expect(scaled).toEqual({ x: 0, y: 0 });
    expect(query).toEqual({ x: 5, y: 15 });
    expect(training).toEqual([
      { x: 0, y: 10 },
      { x: 10, y: 20 },
    ]);
  });

  it("rejects non-finite points and invalid scaler values", () => {
    expect(() => fitStandardScaler([{ x: 0, y: NaN }])).toThrow(RangeError);
    expect(() =>
      applyStandardScaler(
        { x: 0, y: 0 },
        { meanX: 0, meanY: 0, stdX: 0, stdY: 1 },
      ),
    ).toThrow(RangeError);
  });

  it("rejects finite points whose mean overflows to Infinity", () => {
    expect(() =>
      fitStandardScaler([
        { x: Number.MAX_VALUE, y: 0 },
        { x: Number.MAX_VALUE, y: 0 },
      ]),
    ).toThrow(RangeError);
  });

  it("rejects finite points whose variance overflows to Infinity even though the mean stays finite", () => {
    expect(() =>
      fitStandardScaler([
        { x: Number.MAX_VALUE, y: 1 },
        { x: 0, y: 1 },
      ]),
    ).toThrow(RangeError);
  });
});
