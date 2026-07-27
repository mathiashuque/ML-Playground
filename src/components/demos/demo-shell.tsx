import type { ReactNode } from "react";
import type { Demo } from "@/types/demo";
import { categoryLabels, difficultyLabels, learningTypeLabels } from "@/data/taxonomy";
import { StatusBadge } from "@/components/ui/status-badge";

interface DemoShellProps {
  demo: Demo;
  introduction: ReactNode;
  playground: ReactNode;
  howItWorks: ReactNode;
  metrics: ReactNode;
  tradeoffs: ReactNode;
  production: ReactNode;
  relatedConcepts?: ReactNode;
  references: ReactNode;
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
  introduction,
  playground,
  howItWorks,
  metrics,
  tradeoffs,
  production,
  relatedConcepts,
  references,
}: DemoShellProps) {
  return (
    <article className="mx-auto max-w-5xl px-6 py-12">
      <header className="flex flex-col gap-4 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
          <span>{categoryLabels[demo.category]}</span>
          <span aria-hidden="true">·</span>
          <span>{difficultyLabels[demo.difficulty]}</span>
          <span aria-hidden="true">·</span>
          <span>{learningTypeLabels[demo.learningType]}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {demo.name}
          </h1>
          <StatusBadge status={demo.status} />
        </div>
        <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
          {demo.shortDescription}
        </p>
      </header>

      <Section id="introduccion" title="Introducción">
        {introduction}
      </Section>

      <Section id="playground" title="Playground">
        {playground}
      </Section>

      <Section id="como-funciona" title="Cómo funciona">
        {howItWorks}
      </Section>

      <Section id="metricas" title="Métricas">
        {metrics}
      </Section>

      <Section id="trade-offs" title="Trade-offs">
        {tradeoffs}
      </Section>

      <Section id="en-produccion" title="Consideraciones para producción">
        {production}
      </Section>

      {relatedConcepts && (
        <Section id="conceptos-relacionados" title="Conceptos relacionados">
          {relatedConcepts}
        </Section>
      )}

      <Section id="referencias" title="Referencias">
        {references}
      </Section>
    </article>
  );
}
