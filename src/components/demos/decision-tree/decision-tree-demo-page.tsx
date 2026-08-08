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
import { parseDecisionTreeParams } from "@/lib/params/decision-tree-params";
import { buildDecisionTreeDataset } from "@/lib/ml/decision-tree-dataset";
import { DecisionTreePlayground } from "./decision-tree-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getDecisionTreeContent } from "./content";

export function DecisionTreeDemoPage({
  demo,
  searchParams,
  lang,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) {
  const dictionary = getDictionary(lang);
  const content = getDecisionTreeContent(lang);
  const initialParams = parseDecisionTreeParams(searchParams);
  const initialTraining = buildDecisionTreeDataset(initialParams);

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
                  {content.giniImpurity.term}
                  <HelpTooltip label={content.giniTooltipLabel} text={content.giniTooltipText} />
                </span>
              }
              formula={content.giniImpurity.formula}
            >
              {content.giniImpurity.body}
            </ConceptCard>
            <ConceptCard term={content.gain.term}>{content.gain.body}</ConceptCard>
            <ConceptCard term={content.recursionAndLeaves.term}>{content.recursionAndLeaves.body}</ConceptCard>
            <ConceptCard term={content.ensembleBagging.term}>{content.ensembleBagging.body}</ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.outOfScopeNote.label}>{content.outOfScopeNote.body}</NoteAside>
        </TopicSection>

        <TopicSection index={2} title={content.section2Title}>
          <ConceptGrid>
            <ConceptCard term={content.predictionDepthUsed.term}>
              {content.predictionDepthUsed.body}
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  {content.leaves.term}
                  <HelpTooltip label={content.leavesTooltipLabel} text={content.leavesTooltipText} />
                </span>
              }
            >
              {content.leaves.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.notGeneralizationNote.label}>
            {content.notGeneralizationNote.body}
          </NoteAside>
        </TopicSection>

        <TopicSection index={3} title={content.section3Title}>
          <ConceptGrid>
            <ConceptCard term={content.interpretable.term}>{content.interpretable.body}</ConceptCard>
            <ConceptCard term={content.overfitting.term}>{content.overfitting.body}</ConceptCard>
            <ConceptCard term={content.unstable.term}>{content.unstable.body}</ConceptCard>
            <ConceptCard term={content.rightAngleBoundaries.term}>
              {content.rightAngleBoundaries.body}
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={
        <DecisionTreePlayground initialParams={initialParams} initialTraining={initialTraining} lang={lang} />
      }
      relatedConcepts={
        <RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />
      }
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/Decision_tree_learning"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.wikipediaLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/tree.html"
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
