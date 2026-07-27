import type { Demo, DemoCategory, DemoDifficulty } from "@/types/demo";

export const ALL_CATEGORIES = "todas" as const;
export const ALL_DIFFICULTIES = "todos" as const;

export type CategoryFilter = DemoCategory | typeof ALL_CATEGORIES;
export type DifficultyFilter = DemoDifficulty | typeof ALL_DIFFICULTIES;

export interface DemoFilters {
  category: CategoryFilter;
  difficulty: DifficultyFilter;
}

export const defaultDemoFilters: DemoFilters = {
  category: ALL_CATEGORIES,
  difficulty: ALL_DIFFICULTIES,
};

export function filterDemos(demos: Demo[], filters: DemoFilters): Demo[] {
  return demos.filter((demo) => {
    const matchesCategory =
      filters.category === ALL_CATEGORIES || demo.category === filters.category;
    const matchesDifficulty =
      filters.difficulty === ALL_DIFFICULTIES ||
      demo.difficulty === filters.difficulty;

    return matchesCategory && matchesDifficulty;
  });
}

export function isDefaultFilters(filters: DemoFilters): boolean {
  return (
    filters.category === ALL_CATEGORIES && filters.difficulty === ALL_DIFFICULTIES
  );
}
