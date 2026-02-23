import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { withLocale } from "@/i18n/path";
import { categories } from "@/components/navbar/nav-data";
import { cn } from "@/components/navbar/utils";

export default async function AlgorithmsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("algorithms");

  return (
    <section className="space-y-12">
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
                  "transition-all duration-200"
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