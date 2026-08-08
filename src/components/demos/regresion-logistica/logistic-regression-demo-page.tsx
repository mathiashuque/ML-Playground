import { Fragment } from "react";
import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { NoteAside } from "@/components/ui/note-aside";
import { TopicSection } from "@/components/ui/topic-section";
import { parseLogisticRegressionParams } from "@/lib/params/logistic-regression-params";
import { buildLogisticRegressionDataset } from "@/lib/ml/logistic-regression-dataset";
import { LogisticRegressionPlayground } from "./logistic-regression-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";

export function LogisticRegressionDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseLogisticRegressionParams(searchParams);
  const initialDataset = buildLogisticRegressionDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      description={
        <Fragment>
        <AlgorithmSummary
          what="Traza una línea que separa dos clases y calcula, para cualquier punto, la probabilidad de pertenecer a cada lado de esa línea."
          useCase="Clasificar en dos categorías (spam/no spam, aprueba/rechaza, clic/no clic) cuando además de la etiqueta interesa saber con cuánta confianza se predice."
        />
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Traza una <strong>frontera lineal</strong> que separa dos clases y predice la probabilidad de
          pertenecer a cada una. Dataset <strong>sintético</strong>, con semilla determinista.
        </p>

        <TopicSection index={1} title="De una recta a una probabilidad">
          <ConceptGrid>
            <ConceptCard term="Combinación lineal" formula="z = w₁·x + w₂·y + b">
              La misma frontera que dibuja el playground cuando <code>z = 0</code>.
            </ConceptCard>
            <ConceptCard term="Sigmoide" formula="σ(z) = 1 / (1 + e⁻ᶻ)">
              Comprime <code>z</code> a una probabilidad en (0, 1). En <code>z = 0</code>, σ(z) = 0.5.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Entrenamiento">
            Descenso de gradiente sobre la <strong>log-loss</strong> (entropía cruzada binaria); el gradiente
            tiene la misma forma que en regresión lineal: <code>(predicción − real) · feature</code>. Se
            detiene tras 500 iteraciones o mejora {"<"} 1e-7.
          </NoteAside>
        </TopicSection>

        <TopicSection index={2} title="Cómo se mide el ajuste">
          <ConceptGrid>
            <ConceptCard term="Log-loss" formula="-[y·log(p) + (1-y)·log(1-p)]">
              Penaliza con más fuerza una predicción confiada y equivocada. 0 es ajuste perfecto.
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Accuracy, precisión, recall, F1
                  <HelpTooltip
                    label="Cuándo precisión o recall quedan indefinidos"
                    text="Si el modelo no predice ningún positivo, la precisión no tiene denominador; si no hay positivos reales, el recall tampoco. Esta demo lo muestra como «indefinido», nunca como 0."
                  />
                </span>
              }
            >
              Con umbral 0.5 sobre la matriz de confusión de todo el dataset visible (detalle en fundamentos).
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={3} title="Frente a KNN y árbol de decisión">
          <ConceptGrid>
            <ConceptCard term="Asume separabilidad lineal">
              Sube la dispersión de las manchas: cuando se solapan, la log-loss se estanca en vez de bajar — a
              diferencia de KNN o el árbol, que trazan fronteras curvas.
            </ConceptCard>
            <ConceptCard term="Modelo compacto">
              Solo <strong>tres números</strong> (dos pesos, un intercepto): más barato de evaluar que guardar
              el dataset entero (KNN) o un árbol.
            </ConceptCard>
            <ConceptCard term="Sensible al escalado">
              Activa &quot;Escalar features (z-score)&quot; y compara iteraciones hasta converger con el mismo
              learning rate.
            </ConceptCard>
            <ConceptCard term="Datos casi separables">
              Sin regularizar, los pesos pueden crecer sin límite. La demo detiene el entrenamiento si dejan de
              ser finitos y lo marca como divergencia.
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={
        <LogisticRegressionPlayground initialParams={initialParams} initialDataset={initialDataset} />
      }
      production={
        <ExplainerBlock title="De experimento a servicio">
          <p>
            En un sistema real, la regresión logística de producción casi siempre añade
            <strong> regularización L1/L2</strong> (para evitar precisamente el crecimiento sin
            límite de los pesos sobre datos separables) y se entrena con solvers numéricos
            optimizados (p. ej. L-BFGS) en vez de descenso de gradiente por lotes puro. Con más de
            dos features, la frontera deja de ser una recta 2D y pasa a ser un hiperplano.
          </p>
        </ExplainerBlock>
      }
      relatedConcepts={<RelatedConceptsList concepts={demo.relatedConcepts} />}
      references={
        <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>
            <a
              className="text-accent"
              href="https://en.wikipedia.org/wiki/Logistic_regression"
              target="_blank"
              rel="noopener noreferrer"
            >
              Logistic regression — Wikipedia
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://www.deeplearningbook.org/contents/mlp.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Goodfellow, Bengio, Courville — Deep Learning, cap. 6 (unidades sigmoides y
              entropía cruzada)
            </a>
          </li>
        </ul>
      }
    />
  );
}
