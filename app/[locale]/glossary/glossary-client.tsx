"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/components/navbar/utils";
import { withLocale } from "@/i18n/path";

type GlossaryCategory =
  | "complexity"
  | "recursion"
  | "data-structures"
  | "algorithms"
  | "math"
  | "paradigms";

type GlossaryTerm = {
  id: string; // slug used for #hash linking
  term: string;
  category: GlossaryCategory;
  short: string;
  definition: string;
  bullets?: string[];
  example?: { title: string; code: string };
  seeAlso?: { label: string; href: string }[];
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// You can later move this to /data/glossary.ts or fetch from a CMS.
function getGlossaryTerms(locale: string): GlossaryTerm[] {
  // locale is here if you want per-locale content.
  // For now, terms are English; headings/buttons are i18n via next-intl.
  return [
    {
      id: "big-o-notation",
      term: "Big O Notation",
      category: "complexity",
      short: "Describes how an algorithm’s runtime or memory grows with input size.",
      definition:
        "Big O gives an upper bound on growth rate as input size n increases. It focuses on the dominant term and ignores constant factors, which makes it useful for comparing algorithms at scale.",
      bullets: [
        "O(1): constant time",
        "O(log n): logarithmic (e.g., binary search)",
        "O(n): linear",
        "O(n log n): typical efficient sorting",
        "O(n²): nested loops over n",
      ],
      example: {
        title: "Example: linear scan is O(n)",
        code: `function contains(arr: number[], x: number) {
  for (const v of arr) {
    if (v === x) return true;
  }
  return false;
}`,
      },
      seeAlso: [
        { label: "Time vs Space Complexity", href: "#time-complexity" },
        { label: "Amortized Analysis", href: "#amortized-analysis" },
      ],
    },
    {
      id: "time-complexity",
      term: "Time Complexity",
      category: "complexity",
      short: "A measure of how runtime scales with input size.",
      definition:
        "Time complexity models the number of basic operations as a function of n. In practice, Big O is often used to express time complexity, but you can also discuss best/average/worst-case behavior.",
      bullets: [
        "Worst-case: maximum operations over all inputs of size n",
        "Average-case: expected operations over a distribution of inputs",
        "Best-case: minimum operations (often less informative)",
      ],
    },
    {
      id: "space-complexity",
      term: "Space Complexity",
      category: "complexity",
      short: "How much extra memory an algorithm needs as n grows.",
      definition:
        "Space complexity counts additional memory beyond the input itself. This includes recursion call stack depth, auxiliary arrays, hash tables, and other temporary storage.",
      seeAlso: [{ label: "Recursion", href: "#recursion" }],
    },
    {
      id: "recursion",
      term: "Recursion",
      category: "recursion",
      short: "A function that calls itself to solve smaller subproblems.",
      definition:
        "Recursive solutions typically have (1) a base case that stops recursion and (2) a recursive step that reduces the problem size. Recursion can be elegant, but the call stack adds overhead and can overflow for deep recursion.",
      bullets: ["Base case", "Recursive case", "Call stack depth matters"],
      example: {
        title: "Example: factorial",
        code: `function factorial(n: number): number {
  if (n <= 1) return 1;        // base case
  return n * factorial(n - 1); // recursive case
}`,
      },
      seeAlso: [
        { label: "Divide and Conquer", href: "#divide-and-conquer" },
        { label: "Memoization", href: "#memoization" },
      ],
    },
    {
      id: "memoization",
      term: "Memoization",
      category: "paradigms",
      short: "Caching results of expensive calls to avoid recomputation.",
      definition:
        "Memoization stores the output for given inputs. It’s commonly used with recursion (top-down dynamic programming) to turn exponential recursive solutions into polynomial-time ones.",
      bullets: ["Top-down DP", "Cache keyed by arguments", "Trade memory for speed"],
    },
    {
      id: "divide-and-conquer",
      term: "Divide and Conquer",
      category: "paradigms",
      short: "Split a problem into smaller pieces, solve them, then combine.",
      definition:
        "Divide and conquer recursively decomposes problems (divide), solves each part (conquer), and merges results (combine). It appears in mergesort, quicksort, and many tree algorithms.",
    },
    {
      id: "stable-sort",
      term: "Stable Sort",
      category: "algorithms",
      short: "A sort that preserves the relative order of equal keys.",
      definition:
        "If two items compare as equal, a stable sort keeps them in the same order as the input. This matters when sorting by multiple keys (e.g., sort by last name, then first name).",
    },
    {
      id: "hash-table",
      term: "Hash Table",
      category: "data-structures",
      short: "Key/value store with average O(1) operations.",
      definition:
        "A hash table uses a hash function to map keys to buckets. With good hashing and resizing, insert/lookup/delete are typically O(1) average-case, but can degrade with many collisions.",
      bullets: ["Collisions", "Load factor", "Resizing / rehashing"],
    },
    {
      id: "amortized-analysis",
      term: "Amortized Analysis",
      category: "complexity",
      short: "Average cost per operation over a sequence, even if some are expensive.",
      definition:
        "Amortized analysis proves that while some operations may be costly, the total cost over many operations is bounded, so the average per operation remains small (e.g., dynamic array resizing).",
    },
  ];
}

const CATEGORY_ORDER: GlossaryCategory[] = [
  "complexity",
  "recursion",
  "paradigms",
  "algorithms",
  "data-structures",
  "math",
];

export default function GlossaryClient({ locale }: { locale: string }) {
  const t = useTranslations("glossary");

  const terms = React.useMemo(() => getGlossaryTerms(locale), [locale]);

  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<GlossaryCategory | "all">("all");
  const [openId, setOpenId] = React.useState<string | null>(null);

  // Open term if user navigates with #hash
  React.useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const exists = terms.some((x) => x.id === hash);
    if (exists) setOpenId(hash);
  }, [terms]);

  const categories = React.useMemo(() => {
    const set = new Set(terms.map((x) => x.category));
    return CATEGORY_ORDER.filter((c) => set.has(c));
  }, [terms]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms.filter((x) => {
      const categoryOk = activeCategory === "all" || x.category === activeCategory;
      if (!categoryOk) return false;
      if (!q) return true;

      const haystack = [
        x.term,
        x.short,
        x.definition,
        ...(x.bullets ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [terms, query, activeCategory]);

  const resultsLabel = filtered.length === 1 ? t("results.one") : t("results.many", { count: filtered.length });

  return (
    <div className="grid gap-4">
      {/* Controls */}
      <div
        className={cn(
          "rounded-2xl border border-slate-200/10 dark:border-slate-800/40",
          "bg-surface/35 backdrop-blur-md",
          "p-4 sm:p-5",
        )}
      >
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{t("controls.title")}</p>
            <p className="text-sm text-slate-700 dark:text-slate-300">{resultsLabel}</p>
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
                  "w-full sm:w-[340px] rounded-xl pl-7 pr-3 py-2 text-sm",
                  "border border-slate-200/10 dark:border-slate-800/40",
                  "bg-nav/40 backdrop-blur-md",
                  "text-slate-900 dark:text-slate-100",
                  "placeholder:text-slate-500 dark:placeholder:text-slate-500",
                  "outline-none focus:ring-2 focus:ring-accent/30",
                )}
              />
            </div>

            <Link
              href={withLocale(locale, "/algorithms")}
              className={cn(
                "inline-flex items-center justify-center rounded-xl px-4 py-2",
                "border border-accent/25 bg-surface/40",
                "text-slate-800 dark:text-slate-200 font-mono text-sm",
                "hover:bg-accent/10 transition",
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
              setOpenId((prev) => (prev === item.id ? null : item.id));
              // update hash for deep linking
              history.replaceState(null, "", `#${item.id}`);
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
            <p className="text-sm text-slate-700 dark:text-slate-300">{t("empty.title")}</p>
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
        "border border-slate-200/10 dark:border-slate-800/40",
        active ? "bg-accent/20 text-slate-900 dark:text-slate-100" : "bg-surface/30 text-slate-700 dark:text-slate-300 hover:bg-accent/10",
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
    <div
      id={item.id}
      className={cn(
        "rounded-2xl border border-slate-200/10 dark:border-slate-800/40",
        "bg-surface/35 backdrop-blur-md",
        "overflow-hidden",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "w-full text-left p-5",
          "hover:bg-surface/25 transition",
        )}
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
          <div className="rounded-xl border border-slate-200/10 dark:border-slate-800/40 bg-nav/35 p-4">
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
                    "border border-slate-200/10 dark:border-slate-800/40",
                    "bg-surface/30",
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
                    "border border-slate-200/10 dark:border-slate-800/40 bg-surface/30",
                    "text-slate-700 dark:text-slate-300 hover:bg-accent/10",
                  )}
                >
                  {t("card.seeAlso")}: {x.label}
                </a>
              ))}
            </div>

            <div className="mt-4">
              <Link
                href={withLocale(locale, `/docs?term=${encodeURIComponent(item.term)}`)}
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