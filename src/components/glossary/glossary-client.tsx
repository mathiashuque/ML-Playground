"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { GlossaryEntry } from "@/data/glossary";
import type { Demo } from "@/types/demo";
import {
  ALL_DEMOS,
  defaultGlossaryFilters,
  filterGlossary,
  isDefaultGlossaryFilters,
  type GlossaryFilters,
} from "@/lib/glossary-filters";
import { EmptyState } from "@/components/ui/empty-state";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { localeHref } from "@/i18n/href";
import { pluralize } from "@/i18n/format";

export function GlossaryClient({
  entries,
  demos,
  lang,
  dictionary,
}: {
  entries: GlossaryEntry[];
  demos: Demo[];
  lang: Locale;
  dictionary: Dictionary;
}) {
  const [filters, setFilters] = useState<GlossaryFilters>(defaultGlossaryFilters);
  const { search, algorithm, reset, seeAlso, empty } = dictionary.glosario;

  const demoOptions = useMemo(
    () => [
      { value: ALL_DEMOS, label: algorithm.all },
      ...demos.map((demo) => ({ value: demo.slug, label: demo.name })),
    ],
    [demos, algorithm.all],
  );

  const filteredEntries = useMemo(() => filterGlossary(entries, filters), [entries, filters]);
  const hasCustomFilters = !isDefaultGlossaryFilters(filters);
  const demosBySlug = useMemo(() => new Map(demos.map((demo) => [demo.slug, demo])), [demos]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 border border-border bg-surface p-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="flex flex-col gap-6 sm:flex-row sm:flex-wrap sm:items-end">
          <label className="flex flex-col gap-2 sm:max-w-xs sm:grow">
            <span className="text-sm font-medium text-foreground">{search.label}</span>
            <input
              type="search"
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({ ...current, search: event.target.value }))
              }
              placeholder={search.placeholder}
              className="border border-border-strong bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground">{algorithm.label}</span>
            <select
              value={filters.demoSlug}
              onChange={(event) =>
                setFilters((current) => ({ ...current, demoSlug: event.target.value }))
              }
              className="border border-border-strong bg-background px-3 py-1.5 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
            >
              {demoOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() => setFilters(defaultGlossaryFilters)}
          disabled={!hasCustomFilters}
          className="self-start border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40 sm:self-end"
        >
          {reset}
        </button>
      </div>

      <p aria-live="polite" className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
        {pluralize(filteredEntries.length, dictionary.glosario.countLabel)}
      </p>

      {filteredEntries.length > 0 ? (
        <dl className="flex flex-col gap-8">
          {filteredEntries.map((entry) => (
            <div key={entry.slug} id={entry.slug} className="scroll-mt-20 border-b border-border pb-6">
              <dt className="text-lg font-semibold tracking-tight text-foreground">{entry.term}</dt>
              <dd className="mt-2 flex flex-col gap-3">
                <p className="text-sm leading-relaxed text-muted-foreground">{entry.definition}</p>
                {entry.bullets && (
                  <ul className="list-disc pl-5 text-sm leading-relaxed text-muted-foreground">
                    {entry.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
                {entry.example && (
                  <figure className="flex flex-col gap-2">
                    <figcaption className="text-sm font-medium text-foreground">
                      {entry.example.title}
                    </figcaption>
                    <pre
                      tabIndex={0}
                      className="overflow-x-auto border border-border bg-surface p-3 font-mono text-xs leading-relaxed text-foreground"
                    >
                      <code>{entry.example.code}</code>
                    </pre>
                  </figure>
                )}
                {entry.seeAlso && (
                  <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                    <span>{seeAlso}:</span>
                    {entry.seeAlso.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className="text-accent underline underline-offset-4"
                      >
                        {link.label}
                      </a>
                    ))}
                  </p>
                )}
                {entry.demoSlugs.length > 0 && (
                  <ul className="flex flex-wrap gap-2">
                    {entry.demoSlugs.map((demoSlug) => {
                      const demo = demosBySlug.get(demoSlug);
                      if (!demo) return null;
                      return (
                        <li key={demo.slug}>
                          <Link
                            href={
                              demo.slug === "fundamentos"
                                ? localeHref(lang, "/fundamentos")
                                : localeHref(lang, `/demos/${demo.slug}`)
                            }
                            className="block border border-border px-3 py-1 text-xs text-muted-foreground hover:border-accent hover:text-foreground"
                          >
                            {demo.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <EmptyState
          eyebrow={empty.eyebrow}
          title={empty.title}
          description={empty.description}
          action={
            <button
              type="button"
              onClick={() => setFilters(defaultGlossaryFilters)}
              className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
            >
              {reset}
            </button>
          }
        />
      )}
    </div>
  );
}
