import { Fragment } from "react";
import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { NoteAside } from "@/components/ui/note-aside";
import { TopicSection } from "@/components/ui/topic-section";
import { parseTfidfParams } from "@/lib/params/tfidf-params";
import { TFIDF_EXAMPLES } from "@/lib/ml/tfidf-examples";
import { TfidfPlayground } from "./tfidf-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";

export function TfidfDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseTfidfParams(searchParams);
  const initialDocuments = [...TFIDF_EXAMPLES[initialParams.example].documents];

  return (
    <DemoShell
      demo={demo}
      description={
        <Fragment>
        <AlgorithmSummary
          what="Convierte cada texto en una lista de números que le da más peso a las palabras frecuentes en ese texto pero raras en el resto de los documentos."
          useCase="Comparar o buscar documentos por similitud de contenido (buscadores, deduplicación, recomendaciones de artículos) sin necesitar un modelo de lenguaje entrenado."
        />
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Representa cada texto como un vector de pesos por palabra y compara vectores por similitud del coseno.
          Pipeline <strong>léxico, determinista</strong>, sin modelos ni embeddings.
        </p>

        <TopicSection index={1} title="Tokenización, TF, IDF y similitud">
          <ConceptGrid>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Tokenización
                  <HelpTooltip
                    label="Por qué NFC antes de tokenizar"
                    text="Un acento puede representarse como un carácter compuesto o como letra + acento combinante. Normalizar a NFC los unifica antes de tokenizar, para que 'árbol' tokenice igual sin importar cómo se escribió."
                  />
                </span>
              }
            >
              Normaliza (Unicode NFC, minúsculas) y extrae secuencias de letras y números.
            </ConceptCard>
            <ConceptCard term="TF" formula="conteo / tokens del documento">
              Qué proporción del documento es esa palabra.
            </ConceptCard>
            <ConceptCard term="IDF" formula="ln((1+N) / (1+df)) + 1">
              Cuán rara es la palabra en el corpus. Nunca llega a 0 ni a infinito.
            </ConceptCard>
            <ConceptCard term="Similitud del coseno" formula="TF-IDF · TF-IDF / (‖a‖ ‖b‖)">
              Ángulo entre vectores: 1 si son iguales, 0 si no comparten términos.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Intencional">
            No hay stemming, lematización ni stopwords: cada token cuenta como se escribió (ver «Coincidencia
            léxica frente a significado»).
          </NoteAside>
        </TopicSection>

        <TopicSection index={2} title="Qué muestra cada tabla">
          <ConceptGrid>
            <ConceptCard term="Vector de la consulta">
              Términos de la consulta presentes en el vocabulario, con conteo, TF, IDF y peso.
            </ConceptCard>
            <ConceptCard term="Ranking y términos compartidos">
              Documentos ordenados por similitud descendente; los términos compartidos explican qué mide ese
              número.
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={3} title="Léxico frente a significado">
          <ConceptGrid>
            <ConceptCard term="Solo compara palabras exactas">
              Sinónimos («médico» → «doctora») no comparten término, aunque describan lo mismo — ver el ejemplo
              dedicado.
            </ConceptCard>
            <ConceptCard term="Sin embeddings">
              Un modelo de embeddings sí acercaría esos sinónimos; esta demo no los implementa.
            </ConceptCard>
            <ConceptCard term="A cambio: transparencia">
              Cada número es trazable a un conteo de palabras, barato de calcular, ideal para búsqueda por
              palabra clave.
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={<TfidfPlayground initialParams={initialParams} initialDocuments={initialDocuments} />}
      production={
        <ExplainerBlock title="De experimento a producción">
          <p>
            Construir el corpus cuesta <code>O(documentos × longitud)</code> para tokenizar más{" "}
            <code>O(vocabulario × documentos)</code> para vectorizar; con los límites de esta demo (hasta{" "}
            <code>MAX_DOCUMENTS</code> documentos cortos) el cálculo es instantáneo. Un buscador de producción
            sobre miles o millones de documentos no recalcula esto en cada consulta: precalcula un índice invertido
            (término → lista de documentos) para no comparar la consulta contra todo el corpus, y suele combinar
            TF-IDF con ranking adicional (BM25, señales de popularidad o de negocio).
          </p>
          <p>
            Para búsqueda semántica real — encontrar documentos relacionados en significado aunque no compartan
            vocabulario, el límite que el ejemplo de esta demo hace visible — la alternativa habitual es un motor
            de embeddings con un índice vectorial aproximado (HNSW, IVF), no una extensión de este pipeline
            léxico.
          </p>
        </ExplainerBlock>
      }
      relatedConcepts={
        <RelatedConceptsList concepts={demo.relatedConcepts} />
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
              tf–idf — Wikipedia
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/feature_extraction.html#tfidf-term-weighting"
              target="_blank"
              rel="noopener noreferrer"
            >
              scikit-learn — TF-IDF term weighting
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://nlp.stanford.edu/IR-book/html/htmledition/queries-as-vectors-1.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Introduction to Information Retrieval — queries as vectors (Manning, Raghavan &amp; Schütze)
            </a>
          </li>
        </ul>
      }
    />
  );
}
