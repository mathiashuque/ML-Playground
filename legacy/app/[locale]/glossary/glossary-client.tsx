"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";
import { withLocale } from "@/i18n/path";
import type { GlossaryCategory, GlossaryTerm } from "@/lib/glossary/types";

const CATEGORY_ORDER: GlossaryCategory[] = [
  "complexity",
  "recursion",
  "paradigms",
  "algorithms",
  "data-structures",
  "math",
];

const subscribeToHash = (onStoreChange: () => void) => {
  window.addEventListener("hashchange", onStoreChange);
  return () => window.removeEventListener("hashchange", onStoreChange);
};

const getHash = () => window.location.hash.replace("#", "");

export default function GlossaryClient({
  locale,
  terms,
}: {
  locale: string;
  terms: GlossaryTerm[];
}) {
  const t = useTranslations("glossary");

  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<
    GlossaryCategory | "all"
  >("all");
  const hash = React.useSyncExternalStore(subscribeToHash, getHash, () => "");
  const openId = terms.some((term) => term.id === hash) ? hash : null;

  const categories = React.useMemo(() => {
    const set = new Set(terms.map((x) => x.category));
    return CATEGORY_ORDER.filter((c) => set.has(c));
  }, [terms]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms.filter((x) => {
      const categoryOk =
        activeCategory === "all" || x.category === activeCategory;
      if (!categoryOk) return false;
      if (!q) return true;

      const haystack = [x.term, x.short, x.definition, ...(x.bullets ?? [])]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [terms, query, activeCategory]);

  const resultsLabel =
    filtered.length === 1
      ? t("results.one")
      : t("results.many", { count: filtered.length });

  return (
    <div className="grid gap-4">
      {/* Controls */}
      <div className={cn("panel p-4 sm:p-5")}>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {t("controls.title")}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {resultsLabel}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-500">
                {">"}
              </span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("controls.searchPlaceholder")}
                className={cn(
                  "w-full sm:w-85 rounded-xl pl-7 pr-3 py-2 text-sm",
                  "border border-border/60",
                  "bg-panel-muted",
                  "text-slate-900 dark:text-slate-100",
                  "placeholder:text-slate-500",
                  "outline-none focus:ring-2 focus:ring-accent/30",
                )}
              />
            </div>

            <Link
              href={withLocale(locale, "/algorithms")}
              className={cn(
                "inline-flex items-center justify-center rounded-xl px-4 py-2",
                "border border-border/60 bg-panel",
                "text-slate-800 dark:text-slate-200 font-mono text-sm",
                "hover:bg-accent/10 hover:border-accent/40 transition",
              )}
            >
              {t("controls.backToVisualizer")}
            </Link>
          </div>
        </div>

        {/* Category chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip
            active={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            label={t("categories.all")}
          />
          {categories.map((c) => (
            <Chip
              key={c}
              active={activeCategory === c}
              onClick={() => setActiveCategory(c)}
              label={t(`categories.${c}`)}
            />
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="grid gap-3">
        {filtered.map((item) => (
          <GlossaryCard
            key={item.id}
            item={item}
            locale={locale}
            isOpen={openId === item.id}
            onToggle={() => {
              const nextHash = openId === item.id ? "" : item.id;
              const url = nextHash
                ? `#${nextHash}`
                : `${window.location.pathname}${window.location.search}`;
              history.replaceState(null, "", url);
              window.dispatchEvent(new HashChangeEvent("hashchange"));
            }}
            categoryLabel={t(`categories.${item.category}`)}
            t={t}
          />
        ))}

        {filtered.length === 0 ? (
          <div
            className={cn(
              "rounded-2xl border border-slate-200/10 dark:border-slate-800/40",
              "bg-surface/35 backdrop-blur-md",
              "p-6",
            )}
          >
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {t("empty.title")}
            </p>
            <p className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              {t("empty.tip")}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl px-3 py-1.5 text-xs font-mono transition",
        "border border-border/60",
        active
          ? "bg-accent/15 text-slate-900 dark:text-slate-100"
          : "bg-panel-muted text-slate-700 dark:text-slate-300 hover:bg-accent/10",
      )}
    >
      {label}
    </button>
  );
}

function GlossaryCard({
  item,
  locale,
  isOpen,
  onToggle,
  categoryLabel,
  t,
}: {
  item: GlossaryTerm;
  locale: string;
  isOpen: boolean;
  onToggle: () => void;
  categoryLabel: string;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div id={item.id} className={cn("panel overflow-hidden")}>
      <button
        type="button"
        onClick={onToggle}
        className={cn("w-full text-left p-5", "hover:bg-accent/5 transition")}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                {item.term}
              </h3>
              <span className="rounded-lg border border-accent/20 bg-accent/10 px-2 py-0.5 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                {categoryLabel}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
              {item.short}
            </p>
          </div>

          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {isOpen ? t("card.collapse") : t("card.expand")}
          </span>
        </div>
      </button>

      {isOpen ? (
        <div className="px-5 pb-5">
          <div className="rounded-xl border border-border/60 bg-panel-muted p-4">
            <p className="text-sm leading-6 text-slate-800 dark:text-slate-200">
              {item.definition}
            </p>

            {item.bullets?.length ? (
              <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {item.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}

            {item.example ? (
              <div className="mt-4">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {item.example.title}
                </p>
                <pre
                  className={cn(
                    "mt-2 rounded-xl p-4 overflow-auto text-xs leading-5",
                    "border border-border/60",
                    "bg-panel-muted",
                    "text-slate-900 dark:text-slate-100",
                  )}
                >
                  <code>{item.example.code}</code>
                </pre>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <CopyLinkButton id={item.id} label={t("card.copyLink")} />
              {item.seeAlso?.map((x) => (
                <a
                  key={x.href}
                  href={x.href}
                  className={cn(
                    "text-xs font-mono rounded-lg px-2 py-1 transition",
                    "border border-border/60 bg-panel",
                    "text-slate-700 dark:text-slate-300 hover:bg-accent/10",
                  )}
                >
                  {t("card.seeAlso")}: {x.label}
                </a>
              ))}
            </div>

            <div className="mt-4">
              <Link
                href={withLocale(
                  locale,
                  `/docs?term=${encodeURIComponent(item.term)}`,
                )}
                className="text-xs font-mono text-accent hover:underline"
              >
                {t("card.openDocs")}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CopyLinkButton({ id, label }: { id: string; label: string }) {
  const [copied, setCopied] = React.useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        const url = `${window.location.origin}${window.location.pathname}#${id}`;
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1200);
      }}
      className={cn(
        "text-xs font-mono rounded-lg px-2 py-1 transition",
        "border border-slate-200/10 dark:border-slate-800/40 bg-surface/30",
        "text-slate-700 dark:text-slate-300 hover:bg-accent/10",
      )}
    >
      {copied ? "✓" : ">"} {label}
    </button>
  );
}
