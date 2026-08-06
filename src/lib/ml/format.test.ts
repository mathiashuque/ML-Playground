import { describe, expect, it } from "vitest";
import { formatNumber, formatPercent } from "./format";

describe("formatNumber", () => {
  it("formats a finite number with the requested decimals", () => {
    expect(formatNumber(1.23456, 2)).toBe("1.23");
  });

  it("labels NaN explicitly instead of rendering it", () => {
    expect(formatNumber(NaN)).toBe("indefinido");
  });

  it("renders signed infinity with a symbol", () => {
    expect(formatNumber(Infinity)).toBe("∞");
    expect(formatNumber(-Infinity)).toBe("-∞");
  });

  it("rejects invalid precision explicitly", () => {
    expect(() => formatNumber(1, -1)).toThrow(RangeError);
    expect(() => formatNumber(1, 1.5)).toThrow(RangeError);
  });
});

describe("formatPercent", () => {
  it("formats a ratio as a percentage", () => {
    expect(formatPercent(0.5)).toBe("50.0%");
  });

  it("labels NaN explicitly", () => {
    expect(formatPercent(NaN)).toBe("indefinido");
  });

  it("renders signed infinity with a symbol", () => {
    expect(formatPercent(Infinity)).toBe("∞");
    expect(formatPercent(-Infinity)).toBe("-∞");
  });

  it("uses the same precision contract as formatNumber", () => {
    expect(() => formatPercent(0.5, 101)).toThrow(RangeError);
  });
});
