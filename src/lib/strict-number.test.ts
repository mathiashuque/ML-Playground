import { describe, expect, it } from "vitest";
import { clamp, strictParseFloat, strictParseInt } from "./strict-number";

describe("strictParseInt", () => {
  it("falls back to the default when absent", () => {
    expect(strictParseInt(null, -1)).toBe(-1);
    expect(strictParseInt(undefined, -1)).toBe(-1);
    expect(strictParseInt("", -1)).toBe(-1);
    expect(strictParseInt("   ", -1)).toBe(-1);
  });

  it("parses a plain integer", () => {
    expect(strictParseInt("42", -1)).toBe(42);
    expect(strictParseInt("-7", -1)).toBe(-7);
    expect(strictParseInt("+7", -1)).toBe(7);
  });

  it("trims surrounding whitespace but rejects internal whitespace", () => {
    expect(strictParseInt("  7  ", -1)).toBe(7);
    expect(strictParseInt("4 2", -1)).toBe(-1);
  });

  it("rejects partially numeric strings", () => {
    expect(strictParseInt("42abc", -1)).toBe(-1);
    expect(strictParseInt("abc42", -1)).toBe(-1);
  });

  it("rejects decimals — a seed-like integer has no safe rounding convention", () => {
    expect(strictParseInt("3.5", -1)).toBe(-1);
  });

  it("rejects exponential notation", () => {
    expect(strictParseInt("1e3", -1)).toBe(-1);
  });

  it("rejects NaN and Infinity literals", () => {
    expect(strictParseInt("NaN", -1)).toBe(-1);
    expect(strictParseInt("Infinity", -1)).toBe(-1);
    expect(strictParseInt("-Infinity", -1)).toBe(-1);
  });

  it("falls back when a digit string matches the pattern but overflows to Infinity", () => {
    expect(strictParseInt("1" + "0".repeat(310), -1)).toBe(-1);
  });
});

describe("strictParseFloat", () => {
  it("falls back to the default when absent or invalid", () => {
    expect(strictParseFloat(null, 0.1)).toBe(0.1);
    expect(strictParseFloat("", 0.1)).toBe(0.1);
    expect(strictParseFloat("0.1oops", 0.1)).toBe(0.1);
  });

  it("parses decimals", () => {
    expect(strictParseFloat("0.25", -1)).toBe(0.25);
    expect(strictParseFloat(".5", -1)).toBe(0.5);
    expect(strictParseFloat("-0.5", -1)).toBe(-0.5);
  });

  it("accepts exponential notation, common for learning rates", () => {
    expect(strictParseFloat("1e-3", -1)).toBe(0.001);
    expect(strictParseFloat("1E3", -1)).toBe(1000);
  });

  it("trims surrounding whitespace but rejects internal whitespace", () => {
    expect(strictParseFloat("  0.3  ", -1)).toBe(0.3);
    expect(strictParseFloat("0. 3", -1)).toBe(-1);
  });

  it("rejects NaN and Infinity literals", () => {
    expect(strictParseFloat("NaN", -1)).toBe(-1);
    expect(strictParseFloat("Infinity", -1)).toBe(-1);
  });

  it("falls back when a digit string matches the pattern but overflows to Infinity", () => {
    expect(strictParseFloat("1" + "0".repeat(310), -1)).toBe(-1);
  });
});

describe("clamp", () => {
  it("clamps within bounds", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(50, 0, 10)).toBe(10);
  });

  it("rejects non-finite values and reversed bounds", () => {
    expect(() => clamp(NaN, 0, 1)).toThrow(RangeError);
    expect(() => clamp(0, 2, 1)).toThrow(RangeError);
  });
});
