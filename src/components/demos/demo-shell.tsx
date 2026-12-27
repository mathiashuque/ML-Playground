import { Fragment, type ReactNode } from "react";
import type { Demo } from "@/types/demo";
import { demoLabels, learningTypeLabels } from "@/data/taxonomy";
import { StatusBadge } from "@/components/ui/status-badge";
import { LearningPathNavigation } from "@/components/demos/learning-path-navigation";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";

interface DemoShellProps {
  demo: Demo;
  lang: Locale;
  dictionary: Dictionary;
  description?: ReactNode;
  playground: ReactNode;
  relatedConcepts?: ReactNode;
  references?: ReactNode;
  /** For playgrounds with side-by-side panels. */
  wide?: boolean;
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 border-t border-border py-10">
      <h2 id={id} className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function DemoShell({
  demo,
  lang,
  dictionary,
  description,
  playground,
  relatedConcepts,
  references,
  wide = false,
}: DemoShellProps) {
  const { sections } = dictionary.demoShell;
  const labels = [
    ...demoLabels(demo, lang),
    ...(demo.learningType ? [learningTypeLabels[lang][demo.learningType]] : []),
  ];

  return (
    <article className={`mx-auto px-6 py-12 ${wide ? "max-w-6xl" : "max-w-5xl"}`}>
      <header className="flex flex-col gap-4 border-b border-border pb-8">
        <div
          data-testid="demo-labels"
          className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted-foreground"
        >
          {labels.map((label, index) => (
            <Fragment key={label}>
              {index > 0 && <span aria-hidden="true">·</span>}
              <span>{label}</span>
            </Fragment>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {demo.name}
          </h1>
          <StatusBadge status={demo.status} lang={lang} />
        </div>
        <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
          {demo.shortDescription}
        </p>
      </header>

      {description && (
        <Section id="descripcion" title={sections.description}>
          <div className="flex flex-col gap-6">{description}</div>
        </Section>
      )}

      <Section id="playground" title={sections.playground}>
        {playground}
      </Section>

      {relatedConcepts && (
        <Section id="conceptos-relacionados" title={sections.relatedConcepts}>
          {relatedConcepts}
        </Section>
      )}

      {references && (
        <Section id="referencias" title={sections.references}>
          {references}
        </Section>
      )}

      <LearningPathNavigation currentSlug={demo.slug} lang={lang} dictionary={dictionary} />
    </article>
  );
}
