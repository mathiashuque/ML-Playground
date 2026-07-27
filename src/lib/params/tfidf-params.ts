/**
 * Reproducible-URL parameters for the TF-IDF demo. Schema version 1, same
 * pattern as the other demos (see
 * `docs/decisions/0001-reproducible-url-state.md`).
 *
 * Only `example` (which curated document collection to start from) and
 * `query` are shareable. Manual edits to the documents themselves —
 * add/remove/rewrite — are session-only and are *not* encoded here: see
 * `docs/decisions/0005-tfidf-document-serialization.md` for why, extending
 * the same reasoning ADR 0004 already applied to regression's editable
 * points. Opening a shared link always reloads the selected example's
 * original documents, then applies the shared query on top of them.
 *
 * `query` is free text and ends up in the URL — the playground shows a
 * visible privacy warning next to both the query field and the copy-link
 * button rather than only documenting it here.
 */
import { DEFAULT_EXAMPLE_ID, TFIDF_EXAMPLES, isExampleId, type ExampleId } from "@/lib/ml/tfidf-examples";

export const SCHEMA_VERSION = 1;

/** Generous enough for a real sentence, short enough to keep the URL and the term tables readable. */
export const QUERY_MAX_LENGTH = 200;

export interface TfidfParams {
  example: ExampleId;
  query: string;
}

export function parseExample(raw: string | null | undefined): ExampleId {
  return isExampleId(raw) ? raw : DEFAULT_EXAMPLE_ID;
}

/**
 * Absent `query` (no such key in the URL at all) falls back to the selected
 * example's own default query, so opening `?example=programacion` alone
 * shows that example's natural starting point. An explicit but empty
 * `query=` is preserved as-is: an empty query is a valid, meaningful state
 * (see "textos vacíos" handling in `tfidf.ts`), not a missing one.
 */
export function parseQuery(raw: string | null | undefined, example: ExampleId): string {
  if (raw === null || raw === undefined) return TFIDF_EXAMPLES[example].query;
  return raw.slice(0, QUERY_MAX_LENGTH);
}

export function parseTfidfParams(searchParams: URLSearchParams): TfidfParams {
  const example = parseExample(searchParams.get("example"));
  const query = parseQuery(searchParams.get("query"), example);
  return { example, query };
}

export function serializeTfidfParams(current: URLSearchParams, next: Partial<TfidfParams>): string {
  const params = new URLSearchParams(current.toString());

  if (next.example !== undefined) params.set("example", next.example);
  if (next.query !== undefined) params.set("query", next.query);

  return `?${params.toString()}`;
}
