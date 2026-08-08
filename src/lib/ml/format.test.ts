import { describe, expect, it } from "vitest";
import { formatBoundedNumber, formatMse, formatNumber, formatPercent } from "./format";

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

describe("formatMse", () => {
  it("uses two decimals for readable losses", () => {
    expect(formatMse(4.0895)).toBe("4.09");
    expect(formatMse(65.0859)).toBe("65.09");
  });

  it("replaces an excessively large loss with a readable label", () => {
    expect(formatMse(1.6581124022654165e139)).toBe("fuera de escala");
    expect(formatMse(Infinity)).toBe("fuera de escala");
  });
});

describe("formatBoundedNumber", () => {
  it("uses two decimals by default", () => {
    expect(formatBoundedNumber(1.658)).toBe("1.66");
    expect(formatBoundedNumber(-2.144)).toBe("-2.14");
  });

  it("replaces positive and negative overflow with a readable label", () => {
    expect(formatBoundedNumber(8.826259660713826e51)).toBe("fuera de escala");
    expect(formatBoundedNumber(-8.826259660713826e51)).toBe("fuera de escala");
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
