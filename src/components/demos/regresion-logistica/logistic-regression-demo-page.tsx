import { Fragment } from "react";
import type { Demo } from "@/types/demo";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { NoteAside } from "@/components/ui/note-aside";
import { TopicSection } from "@/components/ui/topic-section";
import { parseLogisticRegressionParams } from "@/lib/params/logistic-regression-params";
import { buildLogisticRegressionDataset } from "@/lib/ml/logistic-regression-dataset";
import { LogisticRegressionPlayground } from "./logistic-regression-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getLogisticRegressionContent } from "./content";

export function LogisticRegressionDemoPage({
  demo,
  searchParams,
  lang,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) {
  const dictionary = getDictionary(lang);
  const content = getLogisticRegressionContent(lang);
  const initialParams = parseLogisticRegressionParams(searchParams);
  const initialDataset = buildLogisticRegressionDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      lang={lang}
      dictionary={dictionary}
      description={
        <Fragment>
        <AlgorithmSummary what={content.algorithmSummary.what} useCase={content.algorithmSummary.useCase} />
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{content.intro}</p>

        <TopicSection index={1} title={content.section1Title}>
          <ConceptGrid>
            <ConceptCard term={content.linearCombination.term} formula={content.linearCombination.formula}>
              {content.linearCombination.body}
            </ConceptCard>
            <ConceptCard term={content.sigmoid.term} formula={content.sigmoid.formula}>
              {content.sigmoid.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.trainingNote.label}>{content.trainingNote.body}</NoteAside>
        </TopicSection>

        <TopicSection index={2} title={content.section2Title}>
          <ConceptGrid>
            <ConceptCard term={content.logLoss.term} formula={content.logLoss.formula}>
              {content.logLoss.body}
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  {content.metricsTerm}
                  <HelpTooltip label={content.metricsTooltipLabel} text={content.metricsTooltipText} />
                </span>
              }
            >
              {content.metricsBody}
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={3} title={content.section3Title}>
          <ConceptGrid>
            <ConceptCard term={content.linearSeparability.term}>{content.linearSeparability.body}</ConceptCard>
            <ConceptCard term={content.compactModel.term}>{content.compactModel.body}</ConceptCard>
            <ConceptCard term={content.scaleSensitive.term}>{content.scaleSensitive.body}</ConceptCard>
            <ConceptCard term={content.almostSeparable.term}>{content.almostSeparable.body}</ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={
        <LogisticRegressionPlayground initialParams={initialParams} initialDataset={initialDataset} lang={lang} />
      }
      relatedConcepts={<RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />}
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/Logistic_regression"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.wikipediaLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://www.deeplearningbook.org/contents/mlp.html"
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
