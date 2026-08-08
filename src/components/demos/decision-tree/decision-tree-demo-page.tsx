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
  const initialParams = parseDecisionTreeParams(searchParams);
  const initialTraining = buildDecisionTreeDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      lang={lang}
      dictionary={dictionary}
      description={
        <Fragment>
        <AlgorithmSummary
          what="Clasifica haciendo una serie de preguntas simples de sí/no sobre los datos (¿esta variable es mayor que X?), como un diagrama de flujo aprendido automáticamente."
          useCase="Cuando el modelo necesita ser interpretable — poder explicar la decisión como una secuencia de reglas legibles — y los datos tienen fronteras entre clases que no son líneas rectas."
        />
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Divide el espacio de features en rectángulos mediante preguntas del tipo <code>¿x ≤ umbral?</code>.
          Dataset <strong>sintético</strong>.
        </p>

        <TopicSection index={1} title="Cómo crece el árbol">
          <ConceptGrid>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Impureza Gini
                  <HelpTooltip
                    label="Por qué Gini y no entropía"
                    text="Gini y entropía casi siempre eligen el mismo split en la práctica; Gini evita el logaritmo y es más barato de calcular, así que esta implementación educativa usa solo Gini."
                  />
                </span>
              }
              formula="1 − Σ pᵢ²"
            >
              Qué tan mezcladas están las clases de un nodo. 0 es puro; cerca de 1 es equilibrio total.
            </ConceptCard>
            <ConceptCard term="Ganancia">
              Impureza del padre menos el promedio ponderado de los hijos. Se elige el umbral con mayor
              ganancia, probando cada feature.
            </ConceptCard>
            <ConceptCard term="Recursión y hojas">
              Cada hijo repite el proceso. Un nodo se vuelve hoja al ser puro, llegar a la profundidad máxima, o
              quedarse sin puntos suficientes.
            </ConceptCard>
            <ConceptCard term="Ensamble (bagging)">
              La sección opcional combina varios árboles sobre muestras bootstrap, votando la clase mayoritaria
              entre todos.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Fuera de esta demo">
            La poda posterior a la construcción — recortar subárboles que no mejoran en validación — no está
            implementada; solo se controla el tamaño con <code>maxDepth</code>.
          </NoteAside>
        </TopicSection>

        <TopicSection index={2} title="Qué muestra cada métrica">
          <ConceptGrid>
            <ConceptCard term="Predicción / profundidad usada">
              La clase de la hoja donde cae la consulta, y la profundidad real construida (puede ser menor que
              el máximo).
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Hojas
                  <HelpTooltip
                    label="Regiones exactas, no una cuadrícula muestreada"
                    text="A diferencia de la frontera de KNN (pintada sobre una cuadrícula acotada), las regiones de un árbol son rectángulos exactos, calculados recorriendo el árbol."
                  />
                </span>
              }
            >
              El número de regiones rectangulares en las que quedó dividido el espacio.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="No es generalización">
            La precisión de entrenamiento mide solo los puntos usados para construir el árbol — un árbol
            profundo puede memorizarlos y llegar al 100% sin decir nada sobre datos nuevos (ver fundamentos).
          </NoteAside>
        </TopicSection>

        <TopicSection index={3} title="Ventajas y límites">
          <ConceptGrid>
            <ConceptCard term="Interpretable">
              Cada predicción se explica como una secuencia corta de preguntas, sin necesitar escalar features.
            </ConceptCard>
            <ConceptCard term="Overfitting">
              Sin límites, puede aislar cada punto en su propia hoja — ver caso «Profundidad excesiva».
            </ConceptCard>
            <ConceptCard term="Inestable">
              Un cambio pequeño en los datos puede cambiar toda la estructura — ver «Inestabilidad ante un
              cambio pequeño».
            </ConceptCard>
            <ConceptCard term="Fronteras en ángulo recto">
              Separar límites diagonales o circulares requiere muchas divisiones — ver «Círculos
              concéntricos».
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={<DecisionTreePlayground initialParams={initialParams} initialTraining={initialTraining} />}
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
              Decision tree learning — Wikipedia
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/tree.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              scikit-learn — Decision Trees user guide
            </a>
          </li>
        </ul>
      }
    />
  );
}
