/**
 * Educational TF-IDF + cosine similarity pipeline. Purely lexical: it never
 * looks past the exact tokens in each text, which is precisely the property
 * the demo's "coincidencia léxica frente a significado" example exists to
 * make visible (see `src/lib/ml/tfidf-examples.ts`). See
 * `docs/decisions/0002-educational-ml-implementations.md` for the general
 * scope of these implementations.
 *
 * No stopword removal, stemming, or lemmatization: every token counts
 * exactly as written. Filtering common words or collapsing inflected forms
 * would change *what* two texts are compared on and could accidentally
 * paper over the lexical/semantic gap this demo is built to show — adding
 * any of those would need its own justification and tests, not a default.
 *
 * Formulas (deliberately the simplest defensible choice, not the only valid
 * one — see "Trade-offs" in the demo page for alternatives):
 * - TF(t, d) = count(t, d) / |tokens(d)| — raw count normalized by document
 *   length, so it reads directly as "share of this document's words".
 * - IDF(t) = ln((1 + N) / (1 + df(t))) + 1 — "smooth" IDF (the scikit-learn
 *   `TfidfVectorizer` default with `smooth_idf=True`). The +1 inside both
 *   the numerator and denominator avoids division by zero and keeps IDF
 *   finite and strictly positive (in [1, ln(N+1)+1]) even when a term
 *   appears in every document, instead of the unsmoothed ln(N/df(t))
 *   collapsing to exactly 0 — see `inverseDocumentFrequency` below.
 * - weight(t, d) = TF(t, d) · IDF(t).
 * - similarity(a, b) = cosine of their TF-IDF vectors; 0 when either vector
 *   has zero norm (no shared magnitude to compare), never NaN from 0/0.
 */

export const MIN_DOCUMENTS = 1;

/**
 * Keeps the vocabulary, the term-weight tables, and the ranking small enough
 * to stay legible as a table rather than needing pagination or virtualization
 * (ADR 0003's spirit, applied to a matrix instead of an SVG scene).
 */
export const MAX_DOCUMENTS = 6;

/** Long enough for a couple of sentences, short enough that the term tables stay short too. */
export const MAX_DOCUMENT_LENGTH = 240;

/** Unicode letters and digits, one or more in a row — punctuation and whitespace are always separators. */
const TOKEN_PATTERN = /[\p{L}\p{N}]+/gu;

/**
 * NFC normalization before lowercasing matters for accents: a decomposed
 * accented letter (base letter + combining accent, two code points) would
 * otherwise tokenize as just the bare base letter, since `\p{L}` matches
 * letters but not standalone combining marks (`\p{M}`). NFC composes them
 * back into the single accented code point `\p{L}` expects.
 */
export function normalizeText(text: string): string {
  return text.normalize("NFC").toLowerCase();
}

/** Empty input, and punctuation-only input, both produce an empty token list — not an error. */
export function tokenize(text: string): string[] {
  return normalizeText(text).match(TOKEN_PATTERN) ?? [];
}

export function countTerms(tokens: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

/** Empty document (zero tokens) has no defined term frequencies — returns an empty map rather than dividing by zero. */
export function termFrequencies(counts: ReadonlyMap<string, number>, tokenCount: number): Map<string, number> {
  const tf = new Map<string, number>();
  if (tokenCount === 0) return tf;
  for (const [term, count] of counts) {
    tf.set(term, count / tokenCount);
  }
  return tf;
}

/**
 * Deterministic vocabulary order: ascending code-point order over the union
 * of every document's tokens, independent of which document a term first
 * appeared in. A corpus with no tokens at all (every document empty or
 * punctuation-only) yields an empty vocabulary — every vector is then `[]`,
 * which `cosineSimilarity` handles as a defined zero, not a crash.
 */
export function buildVocabulary(documentsTokens: readonly (readonly string[])[]): string[] {
  const vocabulary = new Set<string>();
  for (const tokens of documentsTokens) {
    for (const token of tokens) vocabulary.add(token);
  }
  return Array.from(vocabulary).sort();
}

/** Document frequency: how many documents contain each vocabulary term at least once. */
export function documentFrequencies(
  documentsTokens: readonly (readonly string[])[],
  vocabulary: readonly string[],
): Map<string, number> {
  const df = new Map<string, number>(vocabulary.map((term) => [term, 0]));
  for (const tokens of documentsTokens) {
    for (const term of new Set(tokens)) {
      const current = df.get(term);
      if (current !== undefined) df.set(term, current + 1);
    }
  }
  return df;
}

/** Smooth IDF — see the module doc comment for the exact formula and why it's smoothed. */
export function inverseDocumentFrequency(documentFrequency: number, documentCount: number): number {
  return Math.log((1 + documentCount) / (1 + documentFrequency)) + 1;
}

export function inverseDocumentFrequencies(
  documentFrequency: ReadonlyMap<string, number>,
  documentCount: number,
): Map<string, number> {
  const idf = new Map<string, number>();
  for (const [term, df] of documentFrequency) {
    idf.set(term, inverseDocumentFrequency(df, documentCount));
  }
  return idf;
}

/** Projects a document's term frequencies onto the full vocabulary; terms absent from the document get weight 0. */
export function tfidfVector(
  termFrequency: ReadonlyMap<string, number>,
  idf: ReadonlyMap<string, number>,
  vocabulary: readonly string[],
): number[] {
  return vocabulary.map((term) => (termFrequency.get(term) ?? 0) * (idf.get(term) ?? 0));
}

export function vectorNorm(vector: readonly number[]): number {
  let sumOfSquares = 0;
  for (const value of vector) sumOfSquares += value * value;
  return Math.sqrt(sumOfSquares);
}

/**
 * Cosine similarity. Vectors must share a vocabulary (same length, same term
 * order) — both come from `tfidfVector` against the same corpus vocabulary,
 * so this is a caller contract, not a runtime possibility to recover from.
 * A zero-norm vector (empty text, punctuation-only text, or every one of its
 * terms missing from the corpus vocabulary) has nothing to compare: defined
 * as similarity 0 with anything, rather than the 0/0 that plain division
 * would produce.
 */
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) {
    throw new RangeError("cosineSimilarity requires two vectors built from the same vocabulary");
  }

  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];

  const normA = vectorNorm(a);
  const normB = vectorNorm(b);
  if (normA === 0 || normB === 0) return 0;

  return dot / (normA * normB);
}

export interface DocumentVector {
  tokens: string[];
  termCounts: Map<string, number>;
  termFrequencies: Map<string, number>;
  vector: number[];
  norm: number;
}

export interface TfidfCorpus {
  vocabulary: string[];
  documentCount: number;
  documentFrequency: Map<string, number>;
  inverseDocumentFrequency: Map<string, number>;
  documents: DocumentVector[];
}

function vectorizeText(text: string, vocabulary: readonly string[], idf: ReadonlyMap<string, number>): DocumentVector {
  const tokens = tokenize(text);
  const termCounts = countTerms(tokens);
  const tf = termFrequencies(termCounts, tokens.length);
  const vector = tfidfVector(tf, idf, vocabulary);
  return { tokens, termCounts, termFrequencies: tf, vector, norm: vectorNorm(vector) };
}

/** Builds the full corpus model — vocabulary, document/inverse-document frequency, and every document's vector — from raw document texts. */
export function buildCorpus(documents: readonly string[]): TfidfCorpus {
  const documentsTokens = documents.map(tokenize);
  const vocabulary = buildVocabulary(documentsTokens);
  const documentFrequency = documentFrequencies(documentsTokens, vocabulary);
  const idf = inverseDocumentFrequencies(documentFrequency, documents.length);

  return {
    vocabulary,
    documentCount: documents.length,
    documentFrequency,
    inverseDocumentFrequency: idf,
    documents: documents.map((text) => vectorizeText(text, vocabulary, idf)),
  };
}

/**
 * Vectorizes a query against an already-built corpus, reusing its vocabulary
 * and IDF — a query is compared against the corpus, it doesn't change it.
 * Query tokens absent from the corpus vocabulary contribute nothing (there is
 * no IDF to weight them by): the query simply can't be compared on words the
 * corpus never used.
 */
export function vectorizeQuery(query: string, corpus: TfidfCorpus): DocumentVector {
  return vectorizeText(query, corpus.vocabulary, corpus.inverseDocumentFrequency);
}

export interface TermWeight {
  term: string;
  count: number;
  termFrequency: number;
  inverseDocumentFrequency: number;
  weight: number;
}

/**
 * Per-term breakdown (count, TF, IDF, TF-IDF weight) for a single vector,
 * restricted to terms actually present in it and sorted by descending
 * weight — the "relevant terms" table for a document or a query. Ties break
 * alphabetically so the order never depends on vocabulary/array iteration.
 */
export function termWeights(document: DocumentVector, corpus: TfidfCorpus): TermWeight[] {
  const rows: TermWeight[] = [];
  for (let i = 0; i < corpus.vocabulary.length; i++) {
    const term = corpus.vocabulary[i];
    const count = document.termCounts.get(term);
    if (!count) continue;
    rows.push({
      term,
      count,
      termFrequency: document.termFrequencies.get(term) ?? 0,
      inverseDocumentFrequency: corpus.inverseDocumentFrequency.get(term) ?? 0,
      weight: document.vector[i],
    });
  }
  rows.sort((a, b) => b.weight - a.weight || a.term.localeCompare(b.term));
  return rows;
}

/** Vocabulary terms with positive weight in both the query and a document — what the shared score is actually "about". Sorted by descending contribution (the product of both weights), ties broken alphabetically. */
export function sharedTerms(query: DocumentVector, document: DocumentVector, vocabulary: readonly string[]): string[] {
  const contributions: { term: string; contribution: number }[] = [];
  for (let i = 0; i < vocabulary.length; i++) {
    const q = query.vector[i];
    const d = document.vector[i];
    if (q > 0 && d > 0) contributions.push({ term: vocabulary[i], contribution: q * d });
  }
  contributions.sort((a, b) => b.contribution - a.contribution || a.term.localeCompare(b.term));
  return contributions.map((c) => c.term);
}

export interface RankedDocument {
  index: number;
  similarity: number;
  sharedTerms: string[];
}

/**
 * Ranks every document in the corpus by cosine similarity to the query,
 * descending. Deterministic tie-break: equal similarity (including the
 * all-zero case — an empty query, or a query that shares no vocabulary with
 * the corpus) falls back to ascending original document index, so the order
 * never depends on sort stability alone and is reproducible from the same
 * input every time.
 */
export function rankDocuments(query: DocumentVector, corpus: TfidfCorpus): RankedDocument[] {
  return corpus.documents
    .map((document, index) => ({
      index,
      similarity: cosineSimilarity(query.vector, document.vector),
      sharedTerms: sharedTerms(query, document, corpus.vocabulary),
    }))
    .sort((a, b) => b.similarity - a.similarity || a.index - b.index);
}
