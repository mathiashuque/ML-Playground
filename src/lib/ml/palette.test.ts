import { describe, expect, it } from "vitest";
import { getClassStyle, SAFE_CATEGORICAL_COUNT } from "./palette";

describe("getClassStyle", () => {
  it("uses distinct colors and shapes throughout the safe palette prefix", () => {
    const styles = Array.from({ length: SAFE_CATEGORICAL_COUNT }, (_, index) =>
      getClassStyle(index),
    );
    expect(new Set(styles.map((style) => style.color)).size).toBe(SAFE_CATEGORICAL_COUNT);
    expect(new Set(styles.map((style) => style.shape)).size).toBe(SAFE_CATEGORICAL_COUNT);
  });

  it("cycles its documented finite palette and rejects invalid indices", () => {
    expect(getClassStyle(6)).toEqual(getClassStyle(0));
    expect(() => getClassStyle(-1)).toThrow(RangeError);
    expect(() => getClassStyle(NaN)).toThrow(RangeError);
  });
});
