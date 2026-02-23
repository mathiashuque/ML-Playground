import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { withLocale } from "@/i18n/path";
import { cn } from "@/components/navbar/utils";

type NavLink = { key: string; href: string };

export const categories: { labelKey: string; items: NavLink[] }[] = [
  {
    labelKey: "sorting",
    items: [
      { key: "bubble", href: "algorithms/sorting/bubble" },
      { key: "selection", href: "algorithms/sorting/selection" },
      { key: "insertion", href: "algorithms/sorting/insertion" },
      { key: "merge", href: "algorithms/sorting/merge" },
      { key: "quick", href: "algorithms/sorting/quick" },
    ],
  },
  {
    labelKey: "pathfinding",
    items: [
      { key: "bfs", href: "algorithms/pathfinding/bfs" },
      { key: "dfs", href: "algorithms/pathfinding/dfs" },
      { key: "dijkstra", href: "algorithms/pathfinding/dijkstra" },
      { key: "astar", href: "algorithms/pathfinding/astar" },
    ],
  },
  {
    labelKey: "graph",
    items: [
      { key: "prim", href: "algorithms/graph/prim" },
      { key: "kruskal", href: "algorithms/graph/kruskal" },
      { key: "topologicalSort", href: "algorithms/graph/topological-sort" },
    ],
  },
];

export default async function AlgorithmsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("algorithms");

  return (
    <section className="space-y-12 mt-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
          {t("subtitle")}
        </p>
      </div>

      {/* Categories */}
      {categories.map((category) => (
        <div key={category.labelKey} className="space-y-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
            {t(`categories.${category.labelKey}`)}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {category.items.map((algo) => (
              <Link
                key={algo.href}
                href={withLocale(locale, algo.href)}
                className={cn(
                  "rounded-2xl p-5",
                  "border border-slate-200/10 dark:border-slate-800/40",
                  "bg-surface/40 backdrop-blur-md",
                  "hover:border-accent/40 hover:bg-accent/5",
                  "transition-all duration-200",
                )}
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t(`items.${algo.key}.title`)}
                </h3>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {t(`items.${algo.key}.desc`)}
                </p>

                <div className="mt-4 text-xs font-mono text-accent">
                  {t("open")}
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
