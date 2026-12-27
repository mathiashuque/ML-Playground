import type { Demo, DemoArea, DemoDifficulty } from "@/types/demo";

export const ALL_AREAS = "todas" as const;
export const ALL_DIFFICULTIES = "todos" as const;

export type AreaFilter = DemoArea | typeof ALL_AREAS;
export type DifficultyFilter = DemoDifficulty | typeof ALL_DIFFICULTIES;

export interface DemoFilters {
  area: AreaFilter;
  difficulty: DifficultyFilter;
}

export const defaultDemoFilters: DemoFilters = {
  area: ALL_AREAS,
  difficulty: ALL_DIFFICULTIES,
};

export function filterDemos(demos: Demo[], filters: DemoFilters): Demo[] {
  return demos.filter((demo) => {
    const matchesArea =
      filters.area === ALL_AREAS || demo.area === filters.area;
    const matchesDifficulty =
      filters.difficulty === ALL_DIFFICULTIES ||
      demo.difficulty === filters.difficulty;

    return matchesArea && matchesDifficulty;
  });
}

export function isDefaultFilters(filters: DemoFilters): boolean {
  return (
    filters.area === ALL_AREAS && filters.difficulty === ALL_DIFFICULTIES
  );
}
