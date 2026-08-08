import { Fragment } from "react";
import type { Demo } from "@/types/demo";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { NoteAside } from "@/components/ui/note-aside";
import { TopicSection } from "@/components/ui/topic-section";
import { parseFundamentalsParams } from "@/lib/params/fundamentals-params";
import { buildFundamentalsDataset } from "@/lib/ml/fundamentals-dataset";
import { FundamentalsPlayground } from "./fundamentals-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getFundamentalsContent } from "./content";

export function FundamentalsDemoPage({
  demo,
  searchParams,
  lang,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) {
  const dictionary = getDictionary(lang);
  const content = getFundamentalsContent(lang);
  const initialParams = parseFundamentalsParams(searchParams);
  const initialDataset = buildFundamentalsDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      lang={lang}
      dictionary={dictionary}
      description={
        <Fragment>
          <AlgorithmSummary what={content.algorithmSummary.what} useCase={content.algorithmSummary.useCase} />

          <div className="rounded-sm border border-border bg-surface p-5 sm:p-6">
            <p className="font-mono text-xs font-semibold tracking-wide text-accent uppercase">
              {content.coreIdeaLabel}
            </p>
            <p className="mt-2 max-w-3xl text-base leading-relaxed text-foreground">{content.coreIdeaBody}</p>
          </div>

          <nav aria-label={content.tourNavLabel} className="grid gap-3 md:grid-cols-3">
            {[
              { href: "#fundamentos-particion", ...content.tourSteps[0] },
              { href: "#fundamentos-metricas", ...content.tourSteps[1] },
              { href: "#fundamentos-complejidad", ...content.tourSteps[2] },
            ].map((step) => (
              <a
                key={step.number}
                href={step.href}
                className="group rounded-sm border border-border bg-background p-4 transition-colors hover:border-accent"
              >
                <span className="font-mono text-xs font-semibold text-accent">{step.number}</span>
                <span className="mt-3 block text-sm font-semibold text-foreground group-hover:text-accent">
                  {step.title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{step.text}</span>
              </a>
            ))}
          </nav>

        <TopicSection index={1} title={content.section1Title}>
          <ConceptGrid>
            <ConceptCard term={content.trainCard.term}>{content.trainCard.body}</ConceptCard>
            <ConceptCard term={content.validationCard.term}>{content.validationCard.body}</ConceptCard>
            <ConceptCard term={content.testCard.term}>{content.testCard.body}</ConceptCard>
            <ConceptCard term={content.dataLeakageCard.term}>{content.dataLeakageCard.body}</ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.module1Note.label}>{content.module1Note.body}</NoteAside>
        </TopicSection>

        <TopicSection index={2} title={content.section2Title}>
          <ConceptGrid>
            <ConceptCard term={content.accuracyCard.term} formula={content.accuracyCard.formula}>
              {content.accuracyCard.body}
            </ConceptCard>
            <ConceptCard term={content.precisionCard.term} formula={content.precisionCard.formula}>
              {content.precisionCard.body}
            </ConceptCard>
            <ConceptCard term={content.recallCard.term} formula={content.recallCard.formula}>
              {content.recallCard.body}
            </ConceptCard>
            <ConceptCard term={content.f1Card.term} formula={content.f1Card.formula}>
              {content.f1Card.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.undefinedNotZeroNote.label}>
            {content.undefinedNotZeroNote.body}
          </NoteAside>
        </TopicSection>

        <TopicSection index={3} title={content.section3Title}>
          <ConceptGrid>
            <ConceptCard term={content.underfittingCard.term}>{content.underfittingCard.body}</ConceptCard>
            <ConceptCard term={content.goodBalanceCard.term}>{content.goodBalanceCard.body}</ConceptCard>
            <ConceptCard term={content.overfittingCard.term}>{content.overfittingCard.body}</ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.singleSplitNote.label}>{content.singleSplitNote.body}</NoteAside>
        </TopicSection>
        </Fragment>
      }
      playground={
        <FundamentalsPlayground initialParams={initialParams} initialDataset={initialDataset} lang={lang} />
      }
      relatedConcepts={
        <RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />
      }
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/cross_validation.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.scikitLearnLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://www.deeplearningbook.org/contents/ml.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.deepLearningBookLink}
            </a>
          </li>
        </ul>
      }
    />
  );
}
