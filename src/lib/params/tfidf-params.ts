/**
 * URL query parameters for the TF-IDF demo's initial state. Schema version 1.
 */
import { DEFAULT_EXAMPLE_ID, getTfidfExamples, isExampleId, type ExampleId } from "@/lib/ml/tfidf-examples";
import type { Locale } from "@/i18n/config";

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
export function parseQuery(raw: string | null | undefined, example: ExampleId, locale: Locale): string {
  if (raw === null || raw === undefined) return getTfidfExamples(locale)[example].query;
  return raw.slice(0, QUERY_MAX_LENGTH);
}

export function parseTfidfParams(searchParams: URLSearchParams, locale: Locale): TfidfParams {
  const example = parseExample(searchParams.get("example"));
  const query = parseQuery(searchParams.get("query"), example, locale);
  return { example, query };
}
