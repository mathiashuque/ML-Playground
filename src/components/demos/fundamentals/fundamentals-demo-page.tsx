import { Fragment } from "react";
import Link from "next/link";
import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { NoteAside } from "@/components/ui/note-aside";
import { TopicSection } from "@/components/ui/topic-section";
import { parseFundamentalsParams } from "@/lib/params/fundamentals-params";
import { buildFundamentalsDataset } from "@/lib/ml/fundamentals-dataset";
import { FundamentalsPlayground } from "./fundamentals-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";

export function FundamentalsDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseFundamentalsParams(searchParams);
  const initialDataset = buildFundamentalsDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      description={
        <Fragment>
          <AlgorithmSummary
            what="Presenta las herramientas que se usan para saber si un modelo funciona: partición de datos, métricas y control de la complejidad."
            useCase="Distinguir un modelo que generaliza de uno que solo parece bueno porque fue evaluado con los datos equivocados o memorizó el entrenamiento."
          />

          <div className="rounded-sm border border-border bg-surface p-5 sm:p-6">
            <p className="font-mono text-xs font-semibold tracking-wide text-accent uppercase">
              La idea central
            </p>
            <p className="mt-2 max-w-3xl text-base leading-relaxed text-foreground">
              Un modelo no se evalúa preguntando cuánto recuerda, sino <strong>qué tan bien responde ante
              datos que nunca vio</strong>. Para comprobarlo hay que separar los datos, elegir una métrica
              adecuada y vigilar que la complejidad no convierta aprendizaje en memorización.
            </p>
          </div>

          <nav aria-label="Recorrido de fundamentos" className="grid gap-3 md:grid-cols-3">
            {[
              {
                href: "#fundamentos-particion",
                number: "01",
                title: "Separar",
                text: "Entrenar, elegir y evaluar con datos distintos.",
              },
              {
                href: "#fundamentos-metricas",
                number: "02",
                title: "Medir",
                text: "Leer los aciertos y errores de una clasificación.",
              },
              {
                href: "#fundamentos-complejidad",
                number: "03",
                title: "Diagnosticar",
                text: "Reconocer underfitting y overfitting.",
              },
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

        <TopicSection index={1} title="Train, validation y test">
          <ConceptGrid>
            <ConceptCard term="Entrenamiento (train)">
              El modelo usa estos ejemplos para ajustar sus parámetros.
            </ConceptCard>
            <ConceptCard term="Validación">
              Permite elegir hiperparámetros y complejidad sin mirar el resultado final.
            </ConceptCard>
            <ConceptCard term="Test">
              Se usa una sola vez, al final, para estimar cómo funcionará el modelo con datos nuevos.
            </ConceptCard>
            <ConceptCard term="Data leakage">
              Ocurre cuando información de validación o test influye en el entrenamiento. El resultado parece
              mejor de lo que realmente es.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="En esta demo">
            El módulo 3 decide el grado del polinomio mirando solo el error de validación, nunca el de test.
          </NoteAside>
        </TopicSection>

        <TopicSection index={2} title="Cómo leer una clasificación">
          <ConceptGrid>
            <ConceptCard term="Accuracy" formula="(VP+VN) / total">
              Proporción total de predicciones correctas. Puede engañar si una clase es mucho más frecuente.
            </ConceptCard>
            <ConceptCard term="Precision" formula="VP / (VP+FP)">
              De todo lo que el modelo marcó como positivo, qué proporción realmente lo era.
            </ConceptCard>
            <ConceptCard term="Recall" formula="VP / (VP+FN)">
              De todos los positivos reales, qué proporción logró encontrar el modelo.
            </ConceptCard>
            <ConceptCard term="F1" formula="2 × (precision × recall) / (precision + recall)">
              Resume precision y recall en un valor; será bajo si cualquiera de los dos es bajo.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Indefinido, no cero">
            Con un denominador en cero (p. ej. el modelo nunca predijo la clase positiva), la métrica se
            muestra como «indefinido», nunca como 0% o NaN.
          </NoteAside>
        </TopicSection>

        <TopicSection index={3} title="Complejidad y generalización">
          <ConceptGrid>
            <ConceptCard term="Underfitting · demasiado simple">
              El modelo no alcanza a representar el patrón. Comete errores tanto en entrenamiento como en
              validación.
            </ConceptCard>
            <ConceptCard term="Buen equilibrio">
              El error es bajo y parecido en entrenamiento y validación: lo aprendido se transfiere a datos
              nuevos.
            </ConceptCard>
            <ConceptCard term="Overfitting · demasiado complejo">
              El modelo memoriza detalles y ruido. Rinde muy bien al entrenar, pero empeora con datos de
              validación.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Una partición no cuenta toda la historia">
            El resultado puede cambiar según qué muestras caigan en cada grupo. La validación cruzada repite
            este proceso con varias particiones para obtener una estimación más estable.
          </NoteAside>
        </TopicSection>
        </Fragment>
      }
      playground={<FundamentalsPlayground initialParams={initialParams} initialDataset={initialDataset} />}
      production={
        <ExplainerBlock title="De experimento a producción">
          <p>
            En producción, el conjunto de test debe evaluarse una única vez antes de decidir el despliegue, y
            el rendimiento debe monitorearse después: la distribución de datos reales cambia con el tiempo
            (data drift), y una métrica agregada como accuracy puede ocultar una caída del recall en un
            segmento minoritario crítico para el negocio.
          </p>
          <p>
            Ver la demo de{" "}
            <Link className="text-accent" href="/demos/regresion-lineal">
              regresión lineal
            </Link>{" "}
            y la de{" "}
            <Link className="text-accent" href="/demos/arbol-decision">
              árbol de decisión
            </Link>{" "}
            para ejemplos concretos de overfitting en un modelo real.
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
              href="https://scikit-learn.org/stable/modules/cross_validation.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              scikit-learn — Cross-validation: evaluating estimator performance
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://www.deeplearningbook.org/contents/ml.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Goodfellow, Bengio, Courville — Deep Learning, cap. 5 (capacidad, overfitting y underfitting)
            </a>
          </li>
        </ul>
      }
    />
  );
}
