import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/app/globals.css", "utf8");

function tokensAfter(selector: string, from = 0): Record<string, string> {
  const start = css.indexOf(selector, from);
  expect(start, `block ${selector}`).toBeGreaterThan(-1);
  const block = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
}

const light = tokensAfter(":root {");
const dark = tokensAfter(":root {", css.indexOf("prefers-color-scheme: dark"));
const themes = { light, dark };

const CANVASES = {
  bars: ["idle", "compare", "swap", "sorted", "current"],
  grid: ["wall", "start", "goal", "visited", "frontier", "path", "current"],
  graph: ["idle", "visited", "frontier", "path", "current"],
};
const ALL = [...new Set(Object.values(CANVASES).flat())];
const SOFT = ["idle", "visited"]; // backgrounds that must stay quieter than active states

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each(["light", "dark"] as const)("visualizer colors, %s theme", (name) => {
  const theme = themes[name];

  it("match the manual theme override", () => {
    const manual = tokensAfter(`:root[data-theme="${name}"]`);
    for (const token of ALL) {
      expect(theme[`--viz-${token}`], token).toMatch(/^#[0-9a-f]{6}$/);
      expect(manual[`--viz-${token}`], token).toBe(theme[`--viz-${token}`]);
    }
  });

  it.each(ALL.filter((token) => !SOFT.includes(token)))("%s stands out from the surface", (token) => {
    expect(contrast(theme[`--viz-${token}`], theme["--surface"])).toBeGreaterThanOrEqual(3);
  });

  it.each(SOFT)("%s keeps labels readable", (token) => {
    expect(contrast(theme[`--viz-${token}`], theme["--foreground"])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(Object.entries(CANVASES))("%s states all differ", (_canvas, tokens) => {
    expect(new Set(tokens.map((token) => theme[`--viz-${token}`])).size).toBe(tokens.length);
  });
});
