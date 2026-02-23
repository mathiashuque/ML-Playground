import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { withLocale } from "@/i18n/path";
import { Brand } from "@/components/navbar/brand";
import { cn } from "@/components/navbar/utils";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("landing");

  return (
    <section className="relative">
      {/* Hero */}
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl",
          "border border-nav-border/40",
          "bg-nav/55 backdrop-blur-md",
          "shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_18px_60px_rgba(0,0,0,0.22)]",
          "terminal-grid",
          
        )}
      >
        {/* subtle gradient wash */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent/10 via-transparent to-transparent opacity-70" />

        <div className="relative px-6 sm:px-10 py-12 sm:py-16">
          <div className="flex items-center justify-center sm:justify-start">
            <Brand />
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {t("headline")}
              </h1>

              <p className="mt-4 text-base sm:text-lg leading-7 text-slate-700 dark:text-slate-300 max-w-2xl">
                {t("subhead")}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link
                  href={withLocale(locale, "/algorithms")}
                  className={cn(
                    "inline-flex items-center justify-center rounded-xl px-5 py-3",
                    "bg-accent text-slate-950 font-mono text-sm",
                    "shadow-[0_1px_0_rgba(255,255,255,0.25)_inset]",
                    "hover:brightness-110 transition",
                  )}
                >
                  {t("cta.primary")}
                </Link>

                <Link
                  href={withLocale(locale, "/docs")}
                  className={cn(
                    "inline-flex items-center justify-center rounded-xl px-5 py-3",
                    "border border-accent/25 bg-surface/40",
                    "text-slate-800 dark:text-slate-200 font-mono text-sm",
                    "hover:bg-accent/10 transition",
                  )}
                >
                  {t("cta.secondary")}
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
                <span className="rounded-lg border border-slate-200/10 dark:border-slate-800/40 bg-surface/30 px-2 py-1">
                  {t("badges.step")}
                </span>
                <span className="rounded-lg border border-slate-200/10 dark:border-slate-800/40 bg-surface/30 px-2 py-1">
                  {t("badges.visual")}
                </span>
                <span className="rounded-lg border border-slate-200/10 dark:border-slate-800/40 bg-surface/30 px-2 py-1">
                  {t("badges.practice")}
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

                <div className="mt-3 space-y-3">
                  <PreviewRow
                    label={t("preview.row1.label")}
                    value={t("preview.row1.value")}
                  />
                  <PreviewRow
                    label={t("preview.row2.label")}
                    value={t("preview.row2.value")}
                  />
                  <PreviewRow
                    label={t("preview.row3.label")}
                    value={t("preview.row3.value")}
                  />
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
        </div>
      </div>

      {/* Features */}
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <FeatureCard
          title={t("features.f1.title")}
          desc={t("features.f1.desc")}
        />
        <FeatureCard
          title={t("features.f2.title")}
          desc={t("features.f2.desc")}
        />
        <FeatureCard
          title={t("features.f3.title")}
          desc={t("features.f3.desc")}
        />
      </div>

      {/* Bottom CTA */}
      <div
        className={cn(
          "mt-10 rounded-2xl border border-slate-200/10 dark:border-slate-800/40",
          "bg-surface/35 backdrop-blur-md",
          "p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
        )}
      >
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t("bottom.title")}
          </h2>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
            {t("bottom.desc")}
          </p>
        </div>

        <Link
          href={withLocale(locale, "/algorithms")}
          className={cn(
            "inline-flex items-center justify-center rounded-xl px-5 py-3",
            "bg-accent text-slate-950 font-mono text-sm",
            "shadow-[0_1px_0_rgba(255,255,255,0.25)_inset]",
            "hover:brightness-110 transition",
          )}
        >
          {t("bottom.cta")}
        </Link>
      </div>
    </section>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/10 dark:border-slate-800/40",
        "bg-surface/35 backdrop-blur-md",
        "p-6",
      )}
    >
      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
        {desc}
      </p>
    </div>
  );
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-slate-600 dark:text-slate-400">{label}</span>
      <span className="font-mono text-slate-900 dark:text-slate-100">
        {value}
      </span>
    </div>
  );
}
