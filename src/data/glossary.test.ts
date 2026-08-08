import { describe, expect, it } from "vitest";
import { getDemos } from "./demos";
import { getFundamentals } from "./fundamentals";
import { demosForTerm, getGlossary, glossarySlug } from "./glossary";
import type { Locale } from "@/i18n/config";
import { locales } from "@/i18n/config";

function glossarySources(locale: Locale) {
  return [...getDemos(locale), getFundamentals(locale)];
}

describe.each(locales)("glossary (%s)", (locale) => {
  it("has an entry for every term used in relatedConcepts across the catalog", () => {
    const usedTerms = new Set(glossarySources(locale).flatMap((source) => source.relatedConcepts));
    const glossaryTerms = new Set(getGlossary(locale).map((entry) => entry.term));
    for (const term of usedTerms) {
      expect(glossaryTerms.has(term), `missing glossary entry for "${term}"`).toBe(true);
    }
  });

  it("does not define terms nobody uses", () => {
    const usedTerms = new Set(glossarySources(locale).flatMap((source) => source.relatedConcepts));
    for (const entry of getGlossary(locale)) {
      expect(usedTerms.has(entry.term), `glossary defines unused term "${entry.term}"`).toBe(true);
    }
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
