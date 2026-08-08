"use client";

import { useMemo, useState } from "react";
import type { Demo } from "@/types/demo";
import {
  ALL_CATEGORIES,
  ALL_DIFFICULTIES,
  defaultDemoFilters,
  filterDemos,
  isDefaultFilters,
  type DemoFilters,
} from "@/lib/demo-filters";
import { categoryLabels, categoryOrder, difficultyLabels, difficultyOrder } from "@/data/taxonomy";
import { FilterGroup } from "@/components/ui/filter-group";
import { DemoCard } from "@/components/ui/demo-card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { pluralize } from "@/i18n/format";

export function CatalogClient({
  demos,
  lang,
  dictionary,
}: {
  demos: Demo[];
  lang: Locale;
  dictionary: Dictionary;
}) {
  const [filters, setFilters] = useState<DemoFilters>(defaultDemoFilters);
  const { filters: filterLabels, empty } = dictionary.demosCatalog;

  const difficultyOptions = [
    { value: ALL_DIFFICULTIES, label: filterLabels.allLevels },
    ...difficultyOrder.map((difficulty) => ({
      value: difficulty,
      label: difficultyLabels[lang][difficulty],
    })),
  ];

  const categoryOptions = useMemo(
    () => [
      { value: ALL_CATEGORIES, label: filterLabels.allCategories },
      ...categoryOrder
        .filter((category) => demos.some((demo) => demo.category === category))
        .map((category) => ({
          value: category,
          label: categoryLabels[lang][category],
        })),
    ],
    [demos, lang, filterLabels.allCategories],
  );

  const filteredDemos = useMemo(() => filterDemos(demos, filters), [demos, filters]);
  const hasCustomFilters = !isDefaultFilters(filters);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
          <FilterGroup
            legend={filterLabels.category}
            name="category"
            options={categoryOptions}
            selectedValue={filters.category}
            onChange={(value) =>
              setFilters((current) => ({
                ...current,
                category: value as DemoFilters["category"],
              }))
            }
          />
          <FilterGroup
            legend={filterLabels.level}
            name="difficulty"
            options={difficultyOptions}
            selectedValue={filters.difficulty}
            onChange={(value) =>
              setFilters((current) => ({
                ...current,
                difficulty: value as DemoFilters["difficulty"],
              }))
            }
          />
        </div>

        <button
          type="button"
          onClick={() => setFilters(defaultDemoFilters)}
          disabled={!hasCustomFilters}
          className="self-start border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40 sm:self-end"
        >
          {filterLabels.reset}
        </button>
      </div>

      <p aria-live="polite" className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
        {pluralize(filteredDemos.length, dictionary.demosCatalog.countLabel)}
      </p>

      {filteredDemos.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDemos.map((demo) => (
            <DemoCard key={demo.slug} demo={demo} lang={lang} />
          ))}
        </ul>
      ) : (
        <EmptyState
          eyebrow={empty.eyebrow}
          title={empty.title}
          description={empty.description}
          action={
            <button
              type="button"
              onClick={() => setFilters(defaultDemoFilters)}
              className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
            >
              {filterLabels.reset}
            </button>
          }
        />
      )}
    </div>
  );
}
