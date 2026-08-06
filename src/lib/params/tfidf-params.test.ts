import { describe, expect, it } from "vitest";
import { DEFAULT_EXAMPLE_ID, TFIDF_EXAMPLES } from "@/lib/ml/tfidf-examples";
import {
  QUERY_MAX_LENGTH,
  parseExample,
  parseQuery,
  parseTfidfParams,
  serializeTfidfParams,
} from "./tfidf-params";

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
    expect(parseQuery(null, "programacion")).toBe(TFIDF_EXAMPLES.programacion.query);
    expect(parseQuery(undefined, "cocina")).toBe(TFIDF_EXAMPLES.cocina.query);
  });

  it("preserves an explicit empty query instead of falling back", () => {
    expect(parseQuery("", "cocina")).toBe("");
  });

  it("truncates to QUERY_MAX_LENGTH", () => {
    const long = "a".repeat(QUERY_MAX_LENGTH + 50);
    expect(parseQuery(long, "cocina").length).toBe(QUERY_MAX_LENGTH);
  });

  it("preserves arbitrary query text under the limit", () => {
    expect(parseQuery("gato y perro", "cocina")).toBe("gato y perro");
  });
});

describe("parseTfidfParams / serializeTfidfParams", () => {
  it("round-trips example and query through the URL", () => {
    const current = new URLSearchParams("example=programacion&query=hola%20mundo");
    expect(parseTfidfParams(current)).toEqual({ example: "programacion", query: "hola mundo" });
  });

  it("falls back to safe defaults for an empty query string", () => {
    expect(parseTfidfParams(new URLSearchParams(""))).toEqual({
      example: DEFAULT_EXAMPLE_ID,
      query: TFIDF_EXAMPLES[DEFAULT_EXAMPLE_ID].query,
    });
  });

  it("preserves unrelated query params when serializing", () => {
    const current = new URLSearchParams("foo=bar");
    const result = serializeTfidfParams(current, { query: "gato" });
    const parsed = new URLSearchParams(result.slice(1));
    expect(parsed.get("foo")).toBe("bar");
    expect(parsed.get("query")).toBe("gato");
  });

  it("round-trips every declared field while preserving an unrelated field", () => {
    const serialized = serializeTfidfParams(new URLSearchParams("view=compact"), {
      example: "lexico-vs-semantico",
      query: "consulta de prueba",
    });
    const params = new URLSearchParams(serialized.slice(1));

    expect(parseTfidfParams(params)).toEqual({
      example: "lexico-vs-semantico",
      query: "consulta de prueba",
    });
    expect(params.get("view")).toBe("compact");
  });

  it("leaves query untouched when only example is provided", () => {
    const current = new URLSearchParams("example=cocina&query=arroz");
    const serialized = serializeTfidfParams(current, { example: "programacion" });
    const params = new URLSearchParams(serialized.slice(1));
    expect(params.get("example")).toBe("programacion");
    expect(params.get("query")).toBe("arroz");
  });

  it("never encodes the edited documents, only example and query", () => {
    const serialized = serializeTfidfParams(new URLSearchParams(""), { query: "gato" });
    const params = new URLSearchParams(serialized.slice(1));
    expect(params.get("documents")).toBeNull();
    expect(params.get("docs")).toBeNull();
  });
});
