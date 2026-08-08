import Link from "next/link";
import { difficultyLabels } from "@/data/taxonomy";
import { getLearningPath } from "@/data/learning-path";
import { localeHref } from "@/i18n/href";
import { interpolate } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export function LearningPathNavigation({
  currentSlug,
  lang,
  dictionary,
}: {
  currentSlug: string;
  lang: Locale;
  dictionary: Dictionary;
}) {
  const learningPath = getLearningPath(lang);
  const currentIndex = learningPath.findIndex((step) => step.demo.slug === currentSlug);

  if (currentIndex === -1) return null;

  const previous = learningPath[currentIndex - 1];
  const next = learningPath[currentIndex + 1];
  const currentStep = currentIndex + 1;
  const { learningPath: copy } = dictionary;

  return (
    <nav aria-label={copy.ariaLabel} className="border-t border-border py-10">
      <div className="overflow-hidden rounded-sm border border-border bg-surface">
        <div className="border-b border-border bg-background px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">
              {copy.recommendedPath}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {currentStep} / {learningPath.length}
            </p>
          </div>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {learningPath.map((step, index) => (
              <span
                key={step.demo.slug}
                className={`h-1 flex-1 rounded-full ${index <= currentIndex ? "bg-accent" : "bg-border"}`}
              />
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {next ? (
            <>
              <p className="text-xs font-medium text-muted-foreground">{copy.nextStep}</p>
              <div className="mt-1 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">{next.demo.name}</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {next.demo.shortDescription}
                  </p>
                  <p className="mt-3 font-mono text-[11px] tracking-wide text-accent uppercase">
                    {difficultyLabels[lang][next.demo.difficulty]}
                  </p>
                </div>
                <Link
                  href={next.href}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90"
                >
                  {interpolate(copy.goToTemplate, { name: next.demo.name })}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{copy.pathCompleteEyebrow}</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                  {copy.pathCompleteTitle}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {copy.pathCompleteBody}
                </p>
              </div>
              <Link
                href={localeHref(lang, "/demos")}
                className="inline-flex shrink-0 items-center justify-center rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90"
              >
                {copy.backToCatalog}
              </Link>
            </div>
          )}

          {previous && (
            <Link
              href={previous.href}
              className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent"
            >
              <span aria-hidden="true">←</span>
              {interpolate(copy.backToTemplate, { name: previous.demo.name })}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
