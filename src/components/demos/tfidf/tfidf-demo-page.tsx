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
import { parseTfidfParams } from "@/lib/params/tfidf-params";
import { getTfidfExamples } from "@/lib/ml/tfidf-examples";
import { TfidfPlayground } from "./tfidf-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";
import { getTfidfContent } from "./content";

export function TfidfDemoPage({
  demo,
  searchParams,
  lang,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
  lang: Locale;
}) {
  const dictionary = getDictionary(lang);
  const content = getTfidfContent(lang);
  const initialParams = parseTfidfParams(searchParams, lang);
  const initialDocuments = [...getTfidfExamples(lang)[initialParams.example].documents];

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
                  {content.tokenization.term}
                  <HelpTooltip label={content.tokenizationTooltipLabel} text={content.tokenizationTooltipText} />
                </span>
              }
            >
              {content.tokenization.body}
            </ConceptCard>
            <ConceptCard term={content.tf.term} formula={content.tf.formula}>
              {content.tf.body}
            </ConceptCard>
            <ConceptCard term={content.idf.term} formula={content.idf.formula}>
              {content.idf.body}
            </ConceptCard>
            <ConceptCard term={content.cosineSimilarity.term} formula={content.cosineSimilarity.formula}>
              {content.cosineSimilarity.body}
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label={content.intentionalNote.label}>{content.intentionalNote.body}</NoteAside>
        </TopicSection>

        <TopicSection index={2} title={content.section2Title}>
          <ConceptGrid>
            <ConceptCard term={content.queryVector.term}>{content.queryVector.body}</ConceptCard>
            <ConceptCard term={content.rankingAndSharedTerms.term}>
              {content.rankingAndSharedTerms.body}
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={3} title={content.section3Title}>
          <ConceptGrid>
            <ConceptCard term={content.exactWordsOnly.term}>{content.exactWordsOnly.body}</ConceptCard>
            <ConceptCard term={content.noEmbeddings.term}>{content.noEmbeddings.body}</ConceptCard>
            <ConceptCard term={content.transparencyTradeoff.term}>
              {content.transparencyTradeoff.body}
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={
        <TfidfPlayground initialParams={initialParams} initialDocuments={initialDocuments} lang={lang} />
      }
      relatedConcepts={
        <RelatedConceptsList concepts={demo.relatedConcepts} lang={lang} />
      }
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/Tf%E2%80%93idf"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.wikipediaLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/feature_extraction.html#tfidf-term-weighting"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.scikitLearnLink}
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://nlp.stanford.edu/IR-book/html/htmledition/queries-as-vectors-1.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              {content.irBookLink}
            </a>
          </li>
        </ul>
      }
    />
  );
}
