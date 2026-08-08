import { Fragment } from "react";
import type { Demo } from "@/types/demo";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { TopicSection } from "@/components/ui/topic-section";
import { parseKMeansParams } from "@/lib/params/k-means-params";
import { buildKMeansDataset } from "@/lib/ml/k-means-dataset";
import { KMeansPlayground } from "./k-means-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getKMeansContent } from "./content";

export function KMeansDemoPage({
  demo,
  searchParams,
  lang,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) {
  const dictionary = getDictionary(lang);
  const content = getKMeansContent(lang);
  const initialParams = parseKMeansParams(searchParams);
  const initialTraining = buildKMeansDataset(initialParams);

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
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  {content.assignment.term}
                  <HelpTooltip
                    label={content.assignmentTooltipLabel}
                    text={content.assignmentTooltipText}
                  />
                </span>
              }
            >
              {content.assignment.body}
            </ConceptCard>
            <ConceptCard term={content.update.term}>{content.update.body}</ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  {content.inertia.term}
                  <HelpTooltip label={content.inertiaTooltipLabel} text={content.inertiaTooltipText} />
                </span>
              }
              formula={content.inertia.formula}
            >
              {content.inertia.body}
            </ConceptCard>
            <ConceptCard term={content.choosingK.term}>{content.choosingK.body}</ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={2} title={content.section2Title}>
          <ConceptGrid>
            <ConceptCard term={content.phaseIteration.term}>{content.phaseIteration.body}</ConceptCard>
            <ConceptCard term={content.centroids.term}>{content.centroids.body}</ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={3} title={content.section3Title}>
          <ConceptGrid>
            <ConceptCard term={content.simpleAndFast.term} formula={content.simpleAndFast.formula}>
              {content.simpleAndFast.body}
            </ConceptCard>
            <ConceptCard term={content.onlyConvexRegions.term}>{content.onlyConvexRegions.body}</ConceptCard>
            <ConceptCard term={content.sensitiveToOutliers.term}>
              {content.sensitiveToOutliers.body}
            </ConceptCard>
            <ConceptCard term={content.sensitiveToInit.term}>{content.sensitiveToInit.body}</ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={
        <KMeansPlayground initialParams={initialParams} initialTraining={initialTraining} lang={lang} />
      }
      relatedConcepts={
        <RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />
      }
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/K-means_clustering"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.wikipediaLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/clustering.html#k-means"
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
