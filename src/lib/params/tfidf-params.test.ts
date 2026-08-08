import { describe, expect, it } from "vitest";
import { DEFAULT_EXAMPLE_ID, getTfidfExamples } from "@/lib/ml/tfidf-examples";
import {
  QUERY_MAX_LENGTH,
  parseExample,
  parseQuery,
  parseTfidfParams,
} from "./tfidf-params";

const TFIDF_EXAMPLES = getTfidfExamples("es");

describe("parseExample", () => {
  it("accepts only known example ids, defaulting otherwise", () => {
    expect(parseExample("programacion")).toBe("programacion");
    expect(parseExample("lexico-vs-semantico")).toBe("lexico-vs-semantico");
    expect(parseExample("no-existe")).toBe(DEFAULT_EXAMPLE_ID);
    expect(parseExample(null)).toBe(DEFAULT_EXAMPLE_ID);
  });
});

describe("parseQuery", () => {
  it("falls back to the selected example's own query when absent", () => {
    expect(parseQuery(null, "programacion", "es")).toBe(TFIDF_EXAMPLES.programacion.query);
    expect(parseQuery(undefined, "cocina", "es")).toBe(TFIDF_EXAMPLES.cocina.query);
  });

  it("preserves an explicit empty query instead of falling back", () => {
    expect(parseQuery("", "cocina", "es")).toBe("");
  });

  it("truncates to QUERY_MAX_LENGTH", () => {
    const long = "a".repeat(QUERY_MAX_LENGTH + 50);
    expect(parseQuery(long, "cocina", "es").length).toBe(QUERY_MAX_LENGTH);
  });

  it("preserves arbitrary query text under the limit", () => {
    expect(parseQuery("gato y perro", "cocina", "es")).toBe("gato y perro");
  });
});

describe("parseTfidfParams", () => {
  it("parses example and query from the URL", () => {
    const current = new URLSearchParams("example=programacion&query=hola%20mundo");
    expect(parseTfidfParams(current, "es")).toEqual({ example: "programacion", query: "hola mundo" });
  });

  it("falls back to safe defaults for an empty query string", () => {
    expect(parseTfidfParams(new URLSearchParams(""), "es")).toEqual({
      example: DEFAULT_EXAMPLE_ID,
      query: TFIDF_EXAMPLES[DEFAULT_EXAMPLE_ID].query,
    });
  });
});
