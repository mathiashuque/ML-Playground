import { describe, expect, it } from "vitest";
import { demos } from "./demos";
import { fundamentals } from "./fundamentals";
import { demosForTerm, glossary, glossarySlug } from "./glossary";

const glossarySources = [...demos, fundamentals];

describe("glossary", () => {
  it("has an entry for every term used in relatedConcepts across the catalog", () => {
    const usedTerms = new Set(glossarySources.flatMap((source) => source.relatedConcepts));
    const glossaryTerms = new Set(glossary.map((entry) => entry.term));
    for (const term of usedTerms) {
      expect(glossaryTerms.has(term), `missing glossary entry for "${term}"`).toBe(true);
    }
  });

  it("does not define terms nobody uses", () => {
    const usedTerms = new Set(glossarySources.flatMap((source) => source.relatedConcepts));
    for (const entry of glossary) {
      expect(usedTerms.has(entry.term), `glossary defines unused term "${entry.term}"`).toBe(true);
    }
  });

  it("has a non-empty definition for every entry", () => {
    for (const entry of glossary) {
      expect(entry.definition.length).toBeGreaterThan(0);
    }
  });

  it("produces unique, non-empty slugs", () => {
    const slugs = glossary.map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug.length).toBeGreaterThan(0);
    }
  });

  it("slugifies accents and mixed case consistently", () => {
    expect(glossarySlug("TF-IDF")).toBe("tf-idf");
    expect(glossarySlug("función de pérdida")).toBe("funcion-de-perdida");
    expect(glossarySlug("elección de k")).toBe("eleccion-de-k");
  });

  it("finds every demo that references a given term", () => {
    const demosForOverfitting = demosForTerm("overfitting").map((demo) => demo.slug).sort();
    expect(demosForOverfitting).toEqual(["arbol-decision", "fundamentos"]);
  });
});
