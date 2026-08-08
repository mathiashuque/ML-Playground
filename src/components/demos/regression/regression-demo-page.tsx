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
import { parseRegressionParams } from "@/lib/params/regression-params";
import { buildRegressionDataset } from "@/lib/ml/regression-dataset";
import { RegressionPlayground } from "./regression-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getRegressionContent } from "./content";

export function RegressionDemoPage({
  demo,
  searchParams,
  lang,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) {
  const dictionary = getDictionary(lang);
  const content = getRegressionContent(lang);
  const initialParams = parseRegressionParams(searchParams);
  const initialDataset = buildRegressionDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      lang={lang}
      dictionary={dictionary}
      description={
        <Fragment>
        <AlgorithmSummary what={content.algorithmSummary.what} useCase={content.algorithmSummary.useCase} />

        <TopicSection index={1} title={content.section1.title} lead={content.section1.lead}>
          <ConceptGrid>
            <ConceptCard term={content.prediction.term} formula={content.prediction.formula}>
              {content.prediction.body}
            </ConceptCard>
            <ConceptCard term={content.errorResidual.term} formula={content.errorResidual.formula}>
              {content.errorResidual.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.unitsExampleNote.label}>{content.unitsExampleNote.body}</NoteAside>
        </TopicSection>

        <TopicSection index={2} title={content.section2.title} lead={content.section2.lead}>
          <ConceptGrid>
            <ConceptCard term={content.closedForm.term} formula={content.closedForm.formula}>
              {content.closedForm.body}
            </ConceptCard>
            <ConceptCard term={content.gradientDescent.term} formula={content.gradientDescent.formula}>
              {content.gradientDescent.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.whenItStopsNote.label}>{content.whenItStopsNote.body}</NoteAside>
          <NoteAside label={content.edgeCaseNote.label}>{content.edgeCaseNote.body}</NoteAside>
        </TopicSection>

        <TopicSection index={3} title={content.section3.title} lead={content.section3.lead}>
          <ConceptGrid>
            <ConceptCard term={content.mse.term} formula={content.mse.formula}>
              {content.mse.body}
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  {content.rSquared.term}
                  <HelpTooltip label={content.rSquaredTooltipLabel} text={content.rSquaredTooltipText} />
                </span>
              }
              formula={content.rSquared.formula}
            >
              {content.rSquared.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.inThisDemoNote.label}>{content.inThisDemoNote.body}</NoteAside>
        </TopicSection>
        </Fragment>
      }
      playground={
        <RegressionPlayground initialParams={initialParams} initialDataset={initialDataset} lang={lang} />
      }
      relatedConcepts={
        <RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />
      }
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/Ordinary_least_squares"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.wikipediaLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://www.deeplearningbook.org/contents/numerical.html"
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
