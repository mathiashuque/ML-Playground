import { describe, expect, it } from "vitest";
import type { GlossaryEntry } from "@/data/glossary";
import {
  ALL_DEMOS,
  defaultGlossaryFilters,
  filterGlossary,
  isDefaultGlossaryFilters,
} from "./glossary-filters";

const entries: GlossaryEntry[] = [
  {
    term: "función de pérdida",
    slug: "funcion-de-perdida",
    definition: "Mide qué tan lejos están las predicciones de los valores reales.",
    demoSlugs: ["regresion-lineal"],
  },
  {
    term: "Gini",
    slug: "gini",
    definition: "Índice de impureza usado por los árboles de decisión.",
    demoSlugs: ["arbol-decision"],
  },
  {
    term: "descenso de gradiente",
    slug: "descenso-de-gradiente",
    definition: "Ajusta parámetros dando pasos en la dirección de mayor descenso.",
    demoSlugs: ["regresion-lineal", "regresion-logistica"],
  },
];

describe("filterGlossary", () => {
  it("returns every entry with the default filters", () => {
    expect(filterGlossary(entries, defaultGlossaryFilters)).toEqual(entries);
  });

  it("filters by demo slug", () => {
    const result = filterGlossary(entries, { search: "", demoSlug: "arbol-decision" });
    expect(result.map((entry) => entry.term)).toEqual(["Gini"]);
  });

  it("matches search text against the term, accent- and case-insensitively", () => {
    const result = filterGlossary(entries, { search: "FUNCION", demoSlug: ALL_DEMOS });
    expect(result.map((entry) => entry.term)).toEqual(["función de pérdida"]);
  });

  it("matches search text against the definition", () => {
    const result = filterGlossary(entries, { search: "impureza", demoSlug: ALL_DEMOS });
    expect(result.map((entry) => entry.term)).toEqual(["Gini"]);
  });

  it("combines search and demo filters", () => {
    const result = filterGlossary(entries, {
      search: "gradiente",
      demoSlug: "regresion-logistica",
    });
    expect(result.map((entry) => entry.term)).toEqual(["descenso de gradiente"]);
  });

  it("returns no entries when nothing matches", () => {
    expect(filterGlossary(entries, { search: "xyz", demoSlug: ALL_DEMOS })).toEqual([]);
  });
});

describe("isDefaultGlossaryFilters", () => {
  it("is true for the default filters", () => {
    expect(isDefaultGlossaryFilters(defaultGlossaryFilters)).toBe(true);
  });

  it("is false once a search term or demo filter is set", () => {
    expect(isDefaultGlossaryFilters({ search: "gini", demoSlug: ALL_DEMOS })).toBe(false);
    expect(isDefaultGlossaryFilters({ search: "  ", demoSlug: ALL_DEMOS })).toBe(true);
    expect(isDefaultGlossaryFilters({ search: "", demoSlug: "gini" })).toBe(false);
  });
});
