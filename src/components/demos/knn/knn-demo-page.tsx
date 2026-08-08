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
import { parseKnnParams } from "@/lib/params/knn-params";
import { buildKnnDataset } from "@/lib/ml/knn-dataset";
import { KnnPlayground } from "./knn-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getKnnContent } from "./content";

export function KnnDemoPage({
  demo,
  searchParams,
  lang,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) {
  const dictionary = getDictionary(lang);
  const content = getKnnContent(lang);
  const initialParams = parseKnnParams(searchParams);
  const initialTraining = buildKnnDataset(initialParams);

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
            <ConceptCard term={content.lazyLearning.term}>{content.lazyLearning.body}</ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  {content.inferenceCost.term}
                  <HelpTooltip
                    label={content.inferenceCostTooltipLabel}
                    text={content.inferenceCostTooltipText}
                  />
                </span>
              }
              formula={content.inferenceCost.formula}
            >
              {content.inferenceCost.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.tieBreakNote.label}>{content.tieBreakNote.body}</NoteAside>
        </TopicSection>

        <TopicSection index={2} title={content.section2Title}>
          <ConceptGrid>
            <ConceptCard term={content.predictionEffectiveK.term}>
              {content.predictionEffectiveK.body}
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  {content.votes.term}
                  <HelpTooltip label={content.votesTooltipLabel} text={content.votesTooltipText} />
                </span>
              }
            >
              {content.votes.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.scalingNote.label}>{content.scalingNote.body}</NoteAside>
        </TopicSection>

        <TopicSection index={3} title={content.section3Title}>
          <ConceptGrid>
            <ConceptCard term={content.arbitraryBoundaries.term}>
              {content.arbitraryBoundaries.body}
            </ConceptCard>
            <ConceptCard term={content.costGrowsWithN.term}>{content.costGrowsWithN.body}</ConceptCard>
            <ConceptCard term={content.sensitiveToK.term}>{content.sensitiveToK.body}</ConceptCard>
            <ConceptCard term={content.sensitiveToScale.term}>{content.sensitiveToScale.body}</ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={
        <KnnPlayground initialParams={initialParams} initialTraining={initialTraining} lang={lang} />
      }
      relatedConcepts={
        <RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />
      }
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/K-nearest_neighbors_algorithm"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.wikipediaLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/neighbors.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.scikitLearnLink}
            </a>
          </li>
        </ul>
      }
    />
  );
}
