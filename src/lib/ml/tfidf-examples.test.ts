import { describe, expect, it } from "vitest";
import { buildCorpus, rankDocuments, sharedTerms, vectorizeQuery } from "./tfidf";
import { DEFAULT_EXAMPLE_ID, EXAMPLE_IDS, getTfidfExamples, isExampleId } from "./tfidf-examples";
import { locales } from "@/i18n/config";

describe.each(locales)("EXAMPLE_IDS / TFIDF_EXAMPLES (%s)", (locale) => {
  const TFIDF_EXAMPLES = getTfidfExamples(locale);

  it("declares a matching example for every id, and DEFAULT_EXAMPLE_ID is one of them", () => {
    for (const id of EXAMPLE_IDS) {
      expect(TFIDF_EXAMPLES[id].id).toBe(id);
      expect(TFIDF_EXAMPLES[id].documents.length).toBeGreaterThan(0);
      expect(TFIDF_EXAMPLES[id].query.length).toBeGreaterThan(0);
    }
    expect(EXAMPLE_IDS).toContain(DEFAULT_EXAMPLE_ID);
  });

  describe("lexico-vs-semantico example", () => {
    it("ranks the lexical match above the synonym-only rewrite, which shares no vocabulary with the query", () => {
      const example = TFIDF_EXAMPLES["lexico-vs-semantico"];
      const corpus = buildCorpus(example.documents);
      const query = vectorizeQuery(example.query, corpus);
      const ranking = rankDocuments(query, corpus);

      expect(ranking[0].index).toBe(0);
      expect(sharedTerms(query, corpus.documents[1], corpus.vocabulary)).toEqual([]);
    });
  });

  describe("every example", () => {
    it("produces a finite, non-NaN ranking with no crashes", () => {
      for (const id of EXAMPLE_IDS) {
        const example = TFIDF_EXAMPLES[id];
        const corpus = buildCorpus(example.documents);
        const query = vectorizeQuery(example.query, corpus);
        const ranking = rankDocuments(query, corpus);
        expect(ranking.every((r) => Number.isFinite(r.similarity))).toBe(true);
      }
    });
  });
});

describe("isExampleId", () => {
  it("accepts only known ids", () => {
    for (const id of EXAMPLE_IDS) expect(isExampleId(id)).toBe(true);
    expect(isExampleId("no-existe")).toBe(false);
    expect(isExampleId(null)).toBe(false);
    expect(isExampleId(undefined)).toBe(false);
  });
});
