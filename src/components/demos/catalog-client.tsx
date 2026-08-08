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

const difficultyOptions = [
  { value: ALL_DIFFICULTIES, label: "Todos" },
  ...difficultyOrder.map((difficulty) => ({
    value: difficulty,
    label: difficultyLabels[difficulty],
  })),
];

export function CatalogClient({ demos }: { demos: Demo[] }) {
  const [filters, setFilters] = useState<DemoFilters>(defaultDemoFilters);

  const categoryOptions = useMemo(
    () => [
      { value: ALL_CATEGORIES, label: "Todas" },
      ...categoryOrder
        .filter((category) => demos.some((demo) => demo.category === category))
        .map((category) => ({
          value: category,
          label: categoryLabels[category],
        })),
    ],
    [demos],
  );

  const filteredDemos = useMemo(() => filterDemos(demos, filters), [demos, filters]);
  const hasCustomFilters = !isDefaultFilters(filters);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
          <FilterGroup
            legend="Categoría"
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
            legend="Nivel"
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
          Restablecer filtros
        </button>
      </div>

      <p aria-live="polite" className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
        {filteredDemos.length}{" "}
        {filteredDemos.length === 1 ? "demo encontrada" : "demos encontradas"}
      </p>

      {filteredDemos.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDemos.map((demo) => (
            <DemoCard key={demo.slug} demo={demo} />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No hay demos con esta combinación de filtros"
          description="Prueba a cambiar la categoría o el nivel, o restablece los filtros para ver el catálogo completo."
          action={
            <button
              type="button"
              onClick={() => setFilters(defaultDemoFilters)}
              className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
            >
              Restablecer filtros
            </button>
          }
        />
      )}
    </div>
  );
}
