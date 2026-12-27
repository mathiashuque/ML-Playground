import { describe, expect, it } from "vitest";
import type { Demo } from "@/types/demo";
import {
  ALL_AREAS,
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
    area: "machine-learning",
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
    area: "machine-learning",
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
    area: "machine-learning",
    category: "regresion",
    difficulty: "intermedio",
    learningType: "supervisado",
    status: "planificada",
    relatedConcepts: [],
    featured: false,
  },
];

const sortingDemo: Demo = {
  slug: "d",
  name: "D",
  shortDescription: "",
  area: "sorting",
  difficulty: "intermedio",
  status: "disponible",
  relatedConcepts: [],
  featured: false,
};
const allDemos = [...demos, sortingDemo];

describe("filterDemos", () => {
  it("returns every demo when no filter is applied", () => {
    expect(filterDemos(allDemos, defaultDemoFilters)).toHaveLength(4);
  });

  it("filters by area only", () => {
    const slugsIn = (area: Demo["area"]) =>
      filterDemos(allDemos, { area, difficulty: ALL_DIFFICULTIES }).map((demo) => demo.slug);

    expect(slugsIn("machine-learning")).toEqual(["a", "b", "c"]);
    expect(slugsIn("sorting")).toEqual(["d"]);
  });

  it("filters by difficulty only", () => {
    const result = filterDemos(allDemos, { area: ALL_AREAS, difficulty: "intermedio" });

    expect(result.map((demo) => demo.slug)).toEqual(["b", "c", "d"]);
  });

  it("combines area and difficulty filters", () => {
    const result = filterDemos(allDemos, { area: "machine-learning", difficulty: "intermedio" });

    expect(result.map((demo) => demo.slug)).toEqual(["b", "c"]);
  });

  it("returns an empty array when nothing matches", () => {
    const result = filterDemos(allDemos, { area: "graphs", difficulty: ALL_DIFFICULTIES });

    expect(result).toHaveLength(0);
  });
});

describe("isDefaultFilters", () => {
  it("is true for the default filter state", () => {
    expect(isDefaultFilters(defaultDemoFilters)).toBe(true);
  });

  it("is false once a filter is applied", () => {
    expect(
      isDefaultFilters({ area: "sorting", difficulty: ALL_DIFFICULTIES }),
    ).toBe(false);
  });
});
