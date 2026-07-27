import { describe, expect, it } from "vitest";
import {
  MAX_DOCUMENTS,
  MAX_DOCUMENT_LENGTH,
  MIN_DOCUMENTS,
  buildCorpus,
  buildVocabulary,
  cosineSimilarity,
  countTerms,
  documentFrequencies,
  inverseDocumentFrequencies,
  inverseDocumentFrequency,
  normalizeText,
  rankDocuments,
  sharedTerms,
  termFrequencies,
  termWeights,
  tfidfVector,
  tokenize,
  vectorNorm,
  vectorizeQuery,
} from "./tfidf";

describe("normalizeText", () => {
  it("lowercases and composes accents (NFC)", () => {
    expect(normalizeText("ÁRBOL")).toBe("árbol");
    // "á" as base letter + combining acute accent (NFD, two code points) must
    // normalize to the same string as the single precomposed code point.
    const decomposedA = "árbol";
    expect(normalizeText(decomposedA)).toBe(normalizeText("árbol"));
  });
});

describe("tokenize", () => {
  it("splits on punctuation and whitespace, keeping accented words intact", () => {
    expect(tokenize("¡Hola, mundo! ¿Cómo estás?")).toEqual(["hola", "mundo", "cómo", "estás"]);
  });

  it("returns an empty list for empty text", () => {
    expect(tokenize("")).toEqual([]);
  });

  it("returns an empty list for punctuation-only text", () => {
    expect(tokenize("¡¿...!?—")).toEqual([]);
  });

  it("handles the decomposed-accent form the same as the precomposed one", () => {
    expect(tokenize("árbol")).toEqual(tokenize("árbol"));
  });
});

describe("countTerms", () => {
  it("counts repeated tokens", () => {
    const counts = countTerms(["gato", "perro", "gato"]);
    expect(counts.get("gato")).toBe(2);
    expect(counts.get("perro")).toBe(1);
  });

  it("returns an empty map for no tokens", () => {
    expect(countTerms([]).size).toBe(0);
  });
});

describe("termFrequencies", () => {
  it("divides each count by the total token count", () => {
    const tf = termFrequencies(new Map([["gato", 2], ["perro", 1]]), 3);
    expect(tf.get("gato")).toBeCloseTo(2 / 3, 10);
    expect(tf.get("perro")).toBeCloseTo(1 / 3, 10);
  });

  it("returns an empty map instead of dividing by zero for an empty document", () => {
    expect(termFrequencies(new Map(), 0).size).toBe(0);
  });
});

describe("buildVocabulary", () => {
  it("unions tokens across documents in ascending code-point order, without duplicates", () => {
    expect(buildVocabulary([["perro", "gato"], ["gato", "pajaro"]])).toEqual(["gato", "pajaro", "perro"]);
  });

  it("is empty when every document is empty", () => {
    expect(buildVocabulary([[], []])).toEqual([]);
  });
});

describe("documentFrequencies", () => {
  it("counts how many documents contain each term, at most once per document", () => {
    const df = documentFrequencies([["gato", "gato", "perro"], ["gato"]], ["gato", "perro"]);
    expect(df.get("gato")).toBe(2);
    expect(df.get("perro")).toBe(1);
  });
});

describe("inverseDocumentFrequency", () => {
  it("is 1 when a term appears in every document (smoothing prevents it from reaching 0)", () => {
    expect(inverseDocumentFrequency(3, 3)).toBeCloseTo(1, 10);
  });

  it("is larger for rarer terms", () => {
    const common = inverseDocumentFrequency(3, 3);
    const rare = inverseDocumentFrequency(1, 3);
    expect(rare).toBeGreaterThan(common);
  });

  it("is always finite and positive, including for a single-document corpus", () => {
    const value = inverseDocumentFrequency(1, 1);
    expect(Number.isFinite(value)).toBe(true);
    expect(value).toBeGreaterThan(0);
  });

  it("matches the documented smooth-idf formula exactly", () => {
    expect(inverseDocumentFrequency(1, 4)).toBeCloseTo(Math.log(5 / 2) + 1, 10);
  });
});

describe("inverseDocumentFrequencies", () => {
  it("applies the formula to every term in the map", () => {
    const idf = inverseDocumentFrequencies(new Map([["gato", 2], ["perro", 1]]), 3);
    expect(idf.get("gato")).toBeCloseTo(inverseDocumentFrequency(2, 3), 10);
    expect(idf.get("perro")).toBeCloseTo(inverseDocumentFrequency(1, 3), 10);
  });
});

describe("tfidfVector", () => {
  it("multiplies tf by idf per vocabulary term, using 0 for absent terms", () => {
    const tf = new Map([["gato", 0.5]]);
    const idf = new Map([["gato", 2], ["perro", 3]]);
    expect(tfidfVector(tf, idf, ["gato", "perro"])).toEqual([1, 0]);
  });
});

describe("vectorNorm", () => {
  it("computes the Euclidean (L2) norm", () => {
    expect(vectorNorm([3, 4])).toBeCloseTo(5, 10);
  });

  it("is 0 for the zero vector and for an empty vector", () => {
    expect(vectorNorm([0, 0])).toBe(0);
    expect(vectorNorm([])).toBe(0);
  });
});

describe("cosineSimilarity", () => {
  it("is 1 for identical vectors", () => {
    expect(cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1, 10);
  });

  it("is 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 10);
  });

  it("is 0, not NaN, when either vector has zero norm", () => {
    expect(cosineSimilarity([0, 0], [1, 2])).toBe(0);
    expect(cosineSimilarity([1, 2], [0, 0])).toBe(0);
    expect(cosineSimilarity([0, 0], [0, 0])).toBe(0);
    expect(cosineSimilarity([], [])).toBe(0);
  });

  it("throws for mismatched vocabulary lengths, a caller contract violation", () => {
    expect(() => cosineSimilarity([1], [1, 2])).toThrow(RangeError);
  });
});

describe("buildCorpus", () => {
  it("produces the expected vectors on a known, hand-computed corpus", () => {
    // doc0: "perro gato perro" -> perro=2, gato=1, 3 tokens
    // doc1: "gato pajaro"      -> gato=1, pajaro=1, 2 tokens
    // vocabulary: [gato, pajaro, perro]; df: gato=2, pajaro=1, perro=1
    const corpus = buildCorpus(["perro gato perro", "gato pajaro"]);
    expect(corpus.vocabulary).toEqual(["gato", "pajaro", "perro"]);
    expect(corpus.documentFrequency.get("gato")).toBe(2);
    expect(corpus.documentFrequency.get("pajaro")).toBe(1);
    expect(corpus.documentFrequency.get("perro")).toBe(1);

    const idfGato = Math.log(3 / 3) + 1; // = 1
    const idfRare = Math.log(3 / 2) + 1;
    expect(corpus.inverseDocumentFrequency.get("gato")).toBeCloseTo(idfGato, 10);
    expect(corpus.inverseDocumentFrequency.get("pajaro")).toBeCloseTo(idfRare, 10);
    expect(corpus.inverseDocumentFrequency.get("perro")).toBeCloseTo(idfRare, 10);

    const doc0 = corpus.documents[0];
    expect(doc0.vector[0]).toBeCloseTo((1 / 3) * idfGato, 10); // gato
    expect(doc0.vector[1]).toBeCloseTo(0, 10); // pajaro (absent)
    expect(doc0.vector[2]).toBeCloseTo((2 / 3) * idfRare, 10); // perro

    const doc1 = corpus.documents[1];
    expect(doc1.vector[0]).toBeCloseTo(0.5 * idfGato, 10); // gato
    expect(doc1.vector[1]).toBeCloseTo(0.5 * idfRare, 10); // pajaro
    expect(doc1.vector[2]).toBeCloseTo(0, 10); // perro (absent)
  });

  it("gives an empty document a zero vector instead of throwing", () => {
    const corpus = buildCorpus(["gato perro", ""]);
    const empty = corpus.documents[1];
    expect(empty.tokens).toEqual([]);
    expect(empty.norm).toBe(0);
    expect(empty.vector.every((v) => v === 0)).toBe(true);
  });

  it("treats punctuation-only text the same as empty text", () => {
    const corpus = buildCorpus(["gato", "¡¿...!?"]);
    expect(corpus.documents[1].tokens).toEqual([]);
  });

  it("has an empty vocabulary when the whole corpus is empty or punctuation-only", () => {
    const corpus = buildCorpus(["", "..."]);
    expect(corpus.vocabulary).toEqual([]);
    expect(corpus.documents.every((d) => d.vector.length === 0)).toBe(true);
  });

  it("handles an empty document list", () => {
    const corpus = buildCorpus([]);
    expect(corpus.vocabulary).toEqual([]);
    expect(corpus.documents).toEqual([]);
    expect(corpus.documentCount).toBe(0);
  });

  it("declares document limits wide enough for at least a handful of documents", () => {
    expect(MIN_DOCUMENTS).toBe(1);
    expect(MAX_DOCUMENTS).toBeGreaterThanOrEqual(3);
    expect(MAX_DOCUMENT_LENGTH).toBeGreaterThan(0);
  });
});

describe("vectorizeQuery", () => {
  it("reuses the corpus vocabulary and idf, ignoring query terms outside it", () => {
    const corpus = buildCorpus(["gato perro"]);
    const query = vectorizeQuery("gato desconocido", corpus);
    expect(query.vector.length).toBe(corpus.vocabulary.length);
    // "desconocido" isn't in the vocabulary, so it can't contribute any weight.
    expect(query.vector.some((v) => Number.isNaN(v))).toBe(false);
  });

  it("is an all-zero, zero-norm vector for an empty query", () => {
    const corpus = buildCorpus(["gato perro"]);
    const query = vectorizeQuery("", corpus);
    expect(query.norm).toBe(0);
  });
});

describe("termWeights", () => {
  it("lists only terms present in the vector, sorted by descending weight", () => {
    const corpus = buildCorpus(["perro gato perro", "gato pajaro"]);
    const rows = termWeights(corpus.documents[0], corpus);
    expect(rows.map((r) => r.term)).toEqual(["perro", "gato"]);
    expect(rows[0].weight).toBeGreaterThan(rows[1].weight);
    expect(rows[0].count).toBe(2);
  });

  it("is empty for an empty document", () => {
    const corpus = buildCorpus(["gato", ""]);
    expect(termWeights(corpus.documents[1], corpus)).toEqual([]);
  });
});

describe("sharedTerms", () => {
  it("lists only terms with positive weight on both sides", () => {
    const corpus = buildCorpus(["gato perro", "gato pajaro"]);
    const query = vectorizeQuery("gato", corpus);
    expect(sharedTerms(query, corpus.documents[0], corpus.vocabulary)).toEqual(["gato"]);
    expect(sharedTerms(query, corpus.documents[1], corpus.vocabulary)).toEqual(["gato"]);
  });

  it("is empty when nothing is shared", () => {
    const corpus = buildCorpus(["gato", "perro"]);
    const query = vectorizeQuery("pajaro", corpus);
    expect(sharedTerms(query, corpus.documents[0], corpus.vocabulary)).toEqual([]);
  });
});

describe("rankDocuments", () => {
  it("ranks by descending similarity", () => {
    const corpus = buildCorpus(["gato gato gato", "gato perro", "perro perro perro"]);
    const query = vectorizeQuery("gato", corpus);
    const ranking = rankDocuments(query, corpus);
    expect(ranking.map((r) => r.index)).toEqual([0, 1, 2]);
    expect(ranking[0].similarity).toBeGreaterThanOrEqual(ranking[1].similarity);
    expect(ranking[1].similarity).toBeGreaterThanOrEqual(ranking[2].similarity);
  });

  it("breaks ties by ascending original index, deterministically", () => {
    const corpus = buildCorpus(["gato", "perro", "pajaro"]);
    const query = vectorizeQuery("", corpus); // empty query -> zero vector -> every similarity ties at 0
    const ranking = rankDocuments(query, corpus);
    expect(ranking.map((r) => r.index)).toEqual([0, 1, 2]);
    expect(ranking.every((r) => r.similarity === 0)).toBe(true);
  });

  it("never produces NaN or non-finite similarities, even for an all-empty corpus", () => {
    const corpus = buildCorpus(["", "...", ""]);
    const query = vectorizeQuery("", corpus);
    const ranking = rankDocuments(query, corpus);
    expect(ranking.every((r) => Number.isFinite(r.similarity))).toBe(true);
  });

  it("is the exact permutation for an empty document list", () => {
    const corpus = buildCorpus([]);
    const query = vectorizeQuery("gato", corpus);
    expect(rankDocuments(query, corpus)).toEqual([]);
  });

  it("demonstrates the lexical-vs-semantic failure case: a synonym-only rewrite ranks no better than an unrelated document", () => {
    const corpus = buildCorpus([
      "El médico recetó un antibiótico para tratar la infección.",
      "La doctora prescribió fármacos para combatir la enfermedad.",
      "Un equipo de fútbol ganó por dos goles a cero.",
    ]);
    const query = vectorizeQuery("el médico recetó un medicamento", corpus);
    const ranking = rankDocuments(query, corpus);

    const byIndex = new Map(ranking.map((r) => [r.index, r]));
    const lexicalMatch = byIndex.get(0)!;
    const synonymRewrite = byIndex.get(1)!;

    expect(lexicalMatch.similarity).toBeGreaterThan(synonymRewrite.similarity);
    expect(sharedTerms(query, corpus.documents[1], corpus.vocabulary)).toEqual([]);
    expect(sharedTerms(query, corpus.documents[0], corpus.vocabulary).length).toBeGreaterThan(0);
  });
});
