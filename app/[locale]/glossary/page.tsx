import { getTranslations } from "next-intl/server";
import { cn } from "@/components/navbar/utils";
import { Brand } from "@/components/navbar/brand";
import GlossaryClient from "./glossary-client";

export default async function GlossaryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("glossary");

  return (
    <section className="relative">
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl",
          "border border-nav-border/40",
          "bg-nav/55 backdrop-blur-md",
          "shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_18px_60px_rgba(0,0,0,0.22)]",
          "terminal-grid",
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-accent/10 via-transparent to-transparent opacity-70" />

        <div className="relative px-6 sm:px-10 py-12 sm:py-16">
          <div className="flex items-center justify-center sm:justify-start">
            <Brand />
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {t("headline")}
              </h1>

              <p className="mt-4 text-base sm:text-lg leading-7 text-slate-700 dark:text-slate-300 max-w-2xl">
                {t("subhead")}
              </p>

              <div className="mt-6 flex flex-wrap gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                <span className="rounded-lg border border-slate-200/10 dark:border-slate-800/40 bg-surface/30 px-2 py-1">
                  {t("badges.search")}
                </span>
                <span className="rounded-lg border border-slate-200/10 dark:border-slate-800/40 bg-surface/30 px-2 py-1">
                  {t("badges.examples")}
                </span>
                <span className="rounded-lg border border-slate-200/10 dark:border-slate-800/40 bg-surface/30 px-2 py-1">
                  {t("badges.links")}
                </span>
              </div>
            </div>

            {/* Right preview card */}
            <div className="lg:col-span-5">
              <div
                className={cn(
                  "rounded-2xl border border-slate-200/10 dark:border-slate-800/40",
                  "bg-surface/40",
                  "shadow-[0_1px_0_rgba(255,255,255,0.06)_inset]",
                  "p-5",
                )}
              >
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {t("preview.title")}
                </p>

                <div className="mt-3 space-y-3 text-sm">
                  <PreviewRow label={t("preview.row1.label")} value={t("preview.row1.value")} />
                  <PreviewRow label={t("preview.row2.label")} value={t("preview.row2.value")} />
                  <PreviewRow label={t("preview.row3.label")} value={t("preview.row3.value")} />
                </div>

                <div className="mt-5 rounded-xl border border-accent/20 bg-accent/10 p-4">
                  <p className="text-sm text-slate-800 dark:text-slate-200">
                    <span className="font-mono text-accent">{">"} </span>
                    {t("preview.tip")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <GlossaryClient locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-slate-600 dark:text-slate-400">{label}</span>
      <span className="font-mono text-slate-900 dark:text-slate-100">{value}</span>
    </div>
  );
}