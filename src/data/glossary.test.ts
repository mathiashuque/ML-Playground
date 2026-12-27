import { describe, expect, it } from "vitest";
import { getDemos } from "./demos";
import { getFundamentals } from "./fundamentals";
import { demosForTerm, getGlossary, glossaryAnchor, glossarySlug } from "./glossary";
import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";

function glossarySources(locale: Locale) {
  return [...getDemos(locale), getFundamentals(locale)];
}

const ALGORITHM_TERM_IDS = [
  "big-o-notation",
  "time-complexity",
  "space-complexity",
  "recursion",
  "memoization",
  "divide-and-conquer",
  "stable-sort",
  "hash-table",
  "amortized-analysis",
];

describe.each(locales)("glossary (%s)", (locale) => {
  it("has an entry for every term used in relatedConcepts across the catalog", () => {
    const usedTerms = new Set(glossarySources(locale).flatMap((source) => source.relatedConcepts));
    const glossaryTerms = new Set(getGlossary(locale).map((entry) => entry.term));
    for (const term of usedTerms) {
      expect(glossaryTerms.has(term), `missing glossary entry for "${term}"`).toBe(true);
    }
  });

  it("only lists unused terms that come from the algorithms glossary", () => {
    const usedTerms = new Set(glossarySources(locale).flatMap((source) => source.relatedConcepts));
    const unused = getGlossary(locale).filter((entry) => !usedTerms.has(entry.term));
    expect(unused.map((entry) => entry.slug).sort()).toEqual([
      "amortized-analysis",
      "big-o-notation",
      "hash-table",
      "memoization",
      "recursion",
    ]);
    for (const entry of unused) expect(entry.demoSlugs).toEqual([]);
  });

  it("includes every algorithms term under the same anchor in both languages", () => {
    const slugs = getGlossary(locale).map((entry) => entry.slug);
    expect(slugs).toEqual(expect.arrayContaining(ALGORITHM_TERM_IDS));
  });

  it("only points see-also links at anchors that exist", () => {
    const entries = getGlossary(locale);
    const anchors = new Set(entries.map((entry) => `#${entry.slug}`));
    const links = entries.flatMap((entry) => entry.seeAlso ?? []);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(anchors.has(link.href), link.href).toBe(true);
  });

  it("links algorithm demos to the concepts they teach", () => {
    const slugsFor = (id: string) =>
      getGlossary(locale).find((entry) => entry.slug === id)!.demoSlugs.slice().sort();
    expect(slugsFor("time-complexity")).toHaveLength(13);
    expect(slugsFor("space-complexity")).toEqual([
      "astar",
      "bfs",
      "dfs",
      "dijkstra",
      "kruskal",
      "prim",
      "topological-sort",
    ]);
    expect(slugsFor("divide-and-conquer")).toEqual(["merge-sort", "quick-sort"]);
    expect(slugsFor("stable-sort")).toEqual(["bubble-sort", "insertion-sort", "merge-sort"]);
  });

  it("has a non-empty definition for every entry", () => {
    for (const entry of getGlossary(locale)) {
      expect(entry.definition.length).toBeGreaterThan(0);
    }
  });

  it("produces unique, non-empty slugs", () => {
    const slugs = getGlossary(locale).map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug.length).toBeGreaterThan(0);
    }
  });

  it("finds every demo that references a given term", () => {
    const demosForOverfitting = demosForTerm("overfitting", locale)
      .map((demo) => demo.slug)
      .sort();
    expect(demosForOverfitting).toEqual(["arbol-decision", "fundamentos"]);
  });
});

describe("glossarySlug", () => {
  it("slugifies accents and mixed case consistently", () => {
    expect(glossarySlug("TF-IDF")).toBe("tf-idf");
    expect(glossarySlug("función de pérdida")).toBe("funcion-de-perdida");
    expect(glossarySlug("elección de k")).toBe("eleccion-de-k");
  });
});

describe("glossaryAnchor", () => {
  it("uses the shared id for algorithms terms and the slug for the rest", () => {
    expect(glossaryAnchor("Tabla Hash", "es")).toBe("hash-table");
    expect(glossaryAnchor("Divide y Vencerás", "es")).toBe("divide-and-conquer");
    expect(glossaryAnchor("función de pérdida", "es")).toBe("funcion-de-perdida");
  });
});
