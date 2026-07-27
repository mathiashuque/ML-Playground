import { describe, expect, it } from "vitest";
import type { Demo } from "@/types/demo";
import {
  ALL_CATEGORIES,
  ALL_DIFFICULTIES,
  defaultDemoFilters,
  filterDemos,
  isDefaultFilters,
} from "./demo-filters";

const demos: Demo[] = [
  {
    slug: "a",
    name: "A",
    shortDescription: "",
    category: "regresion",
    difficulty: "principiante",
    learningType: "supervisado",
    status: "disponible",
    relatedConcepts: [],
    featured: false,
  },
  {
    slug: "b",
    name: "B",
    shortDescription: "",
    category: "clustering",
    difficulty: "intermedio",
    learningType: "no-supervisado",
    status: "planificada",
    relatedConcepts: [],
    featured: false,
  },
  {
    slug: "c",
    name: "C",
    shortDescription: "",
    category: "regresion",
    difficulty: "intermedio",
    learningType: "supervisado",
    status: "planificada",
    relatedConcepts: [],
    featured: false,
  },
];

describe("filterDemos", () => {
  it("returns every demo when no filter is applied", () => {
    expect(filterDemos(demos, defaultDemoFilters)).toHaveLength(3);
  });

  it("filters by category only", () => {
    const result = filterDemos(demos, {
      category: "regresion",
      difficulty: ALL_DIFFICULTIES,
    });

    expect(result.map((demo) => demo.slug)).toEqual(["a", "c"]);
  });

  it("filters by difficulty only", () => {
    const result = filterDemos(demos, {
      category: ALL_CATEGORIES,
      difficulty: "intermedio",
    });

    expect(result.map((demo) => demo.slug)).toEqual(["b", "c"]);
  });

  it("combines category and difficulty filters", () => {
    const result = filterDemos(demos, {
      category: "regresion",
      difficulty: "intermedio",
    });

    expect(result.map((demo) => demo.slug)).toEqual(["c"]);
  });

  it("returns an empty array when nothing matches", () => {
    const result = filterDemos(demos, {
      category: "nlp",
      difficulty: ALL_DIFFICULTIES,
    });

    expect(result).toHaveLength(0);
  });
});

describe("isDefaultFilters", () => {
  it("is true for the default filter state", () => {
    expect(isDefaultFilters(defaultDemoFilters)).toBe(true);
  });

  it("is false once a filter is applied", () => {
    expect(
      isDefaultFilters({ category: "regresion", difficulty: ALL_DIFFICULTIES }),
    ).toBe(false);
  });
});
