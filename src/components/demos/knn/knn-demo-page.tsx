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
  const initialParams = parseKnnParams(searchParams);
  const initialTraining = buildKnnDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      lang={lang}
      dictionary={dictionary}
      description={
        <Fragment>
        <AlgorithmSummary
          what="Clasifica un punto nuevo copiando la clase mayoritaria entre sus k vecinos más parecidos, sin ajustar ningún parámetro de antemano."
          useCase="Clasificación rápida de implementar cuando hay suficientes datos de ejemplo a mano y la relación entre features y clase es demasiado irregular para modelarla con una fórmula."
        />
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Clasifica un punto nuevo votando la clase mayoritaria entre sus <code>k</code> vecinos más cercanos.
          Dataset <strong>sintético</strong>.
        </p>

        <TopicSection index={1} title="Votación entre vecinos">
          <ConceptGrid>
            <ConceptCard term="Lazy learning">
              No hay entrenamiento: el «modelo» es el dataset completo, y todo el trabajo ocurre al clasificar.
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Coste de inferencia
                  <HelpTooltip
                    label="Por qué la frontera no recalcula el escalador por celda"
                    text="Fijar el escalador una sola vez por configuración evita repetir un trabajo O(n) idéntico en cada celda de la cuadrícula; ordenar las distancias sigue siendo por celda porque cada celda es una clasificación distinta."
                  />
                </span>
              }
              formula="O(n) + O(n log n)"
            >
              Calcular y ordenar distancias contra los <code>n</code> puntos de entrenamiento, por consulta.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Desempate">
            Ante un empate de votos, gana la clase del vecino individual más cercano — nunca el orden de
            iteración. Ver caso «Empate de votos».
          </NoteAside>
        </TopicSection>

        <TopicSection index={2} title="Qué muestra cada métrica">
          <ConceptGrid>
            <ConceptCard term="Predicción / k efectivo">
              La clase mayoritaria y cuántos vecinos participaron realmente (menos que <code>k</code> solo si
              el dataset tiene menos puntos).
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Votos
                  <HelpTooltip
                    label="Distancia mostrada vs. distancia usada"
                    text="La tabla de vecinos siempre muestra la misma distancia que la clasificación usó: si el escalado está activado, es la distancia entre puntos ya estandarizados."
                  />
                </span>
              }
            >
              Cuántos de los <code>k</code> vecinos pertenecen a cada clase.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Escalado">
            Sin estandarizar, la feature de mayor rango domina la distancia aunque no sea más relevante — ver
            caso «Escalas distintas».
          </NoteAside>
        </TopicSection>

        <TopicSection index={3} title="Ventajas y límites">
          <ConceptGrid>
            <ConceptCard term="Fronteras arbitrarias">
              No paramétrico: aprende formas complejas sin asumir una función — ver «Círculos concéntricos».
            </ConceptCard>
            <ConceptCard term="Coste crece con n">
              Cada predicción recorre todo el dataset, que debe mantenerse en memoria.
            </ConceptCard>
            <ConceptCard term="Sensible a k">
              k pequeño persigue ruido (alta varianza); k grande suaviza de más (alto sesgo) — ver «k pequeño» /
              «k grande».
            </ConceptCard>
            <ConceptCard term="Sensible a la escala">
              Depende de una distancia geométrica: estandarizar es casi siempre necesario.
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={<KnnPlayground initialParams={initialParams} initialTraining={initialTraining} />}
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
              K-nearest neighbors algorithm — Wikipedia
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/neighbors.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              scikit-learn — Nearest Neighbors user guide
            </a>
          </li>
        </ul>
      }
    />
  );
}
