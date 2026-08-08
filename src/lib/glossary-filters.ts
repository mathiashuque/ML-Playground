import type { GlossaryEntry } from "@/data/glossary";

export const ALL_DEMOS = "todas" as const;

export interface GlossaryFilters {
  search: string;
  demoSlug: string | typeof ALL_DEMOS;
}

export const defaultGlossaryFilters: GlossaryFilters = {
  search: "",
  demoSlug: ALL_DEMOS,
};

const COMBINING_MARKS_PATTERN = "\\u0300-\\u036f";
const combiningMarks = new RegExp(`[${COMBINING_MARKS_PATTERN}]`, "g");

function normalize(value: string): string {
  return value.normalize("NFD").replace(combiningMarks, "").toLowerCase();
}

export function filterGlossary(
  entries: GlossaryEntry[],
  filters: GlossaryFilters,
): GlossaryEntry[] {
  const search = normalize(filters.search.trim());

  return entries.filter((entry) => {
    const matchesDemo =
      filters.demoSlug === ALL_DEMOS || entry.demoSlugs.includes(filters.demoSlug);
    const matchesSearch =
      search === "" ||
      normalize(entry.term).includes(search) ||
      normalize(entry.definition).includes(search);

    return matchesDemo && matchesSearch;
  });
}

export function isDefaultGlossaryFilters(filters: GlossaryFilters): boolean {
  return filters.search.trim() === "" && filters.demoSlug === ALL_DEMOS;
}
