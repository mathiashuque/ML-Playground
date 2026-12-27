import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { demoPageRegistry } from "@/components/demos/registry";
import { getDemoBySlug, getDemos } from "@/data/demos";
import type { Locale } from "@/i18n/config";

async function renderDemo(slug: string, lang: Locale) {
  const Page = demoPageRegistry[slug];
  const demo = getDemoBySlug(slug, lang)!;
  render(await Page({ demo, searchParams: new URLSearchParams(), lang }));
}

const pseudocode = () =>
  screen.getAllByTestId("pseudocode-line").map((line) => line.textContent?.trim());

describe("visualizer demo pages", () => {
  it("shows bubble sort in Spanish", async () => {
    await renderDemo("bubble-sort", "es");
    expect(screen.getByRole("heading", { level: 1, name: "Ordenamiento Burbuja" })).toBeInTheDocument();
    expect(screen.getByText("Esperando para iniciar…")).toBeInTheDocument();
    expect(pseudocode()[0]).toBe("para i desde 0 hasta n-1");
  });

  it("shows bubble sort in English", async () => {
    await renderDemo("bubble-sort", "en");
    expect(screen.getByRole("heading", { level: 1, name: "Bubble Sort" })).toBeInTheDocument();
    expect(pseudocode()[0]).toBe("for i from 0 to n-1");
  });

  it("shows depth-first search with its own Spanish pseudocode", async () => {
    await renderDemo("dfs", "es");
    expect(pseudocode()[0]).toBe("pila ← [inicio]");
  });

  const visualizerDemos = getDemos("en").filter((demo) => demo.area !== "machine-learning");

  it.each(visualizerDemos.map((demo) => demo.slug))("renders %s with its own text", async (slug) => {
    await renderDemo(slug, "en");
    expect(pseudocode().length).toBeGreaterThan(1);
    expect(screen.getByRole("button", { name: "Play / Pause" })).toBeEnabled();
  });

  it("covers every sorting algorithm", () => {
    expect(getDemos("es").filter((d) => d.area === "sorting").map((d) => d.slug)).toEqual([
      "bubble-sort",
      "selection-sort",
      "insertion-sort",
      "merge-sort",
      "quick-sort",
      "heap-sort",
    ]);
  });

  it("covers every pathfinding algorithm", () => {
    expect(getDemos("es").filter((d) => d.area === "pathfinding").map((d) => d.slug)).toEqual([
      "bfs",
      "dfs",
      "dijkstra",
      "astar",
    ]);
  });
});
