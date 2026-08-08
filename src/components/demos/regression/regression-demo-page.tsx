import { Fragment } from "react";
import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { NoteAside } from "@/components/ui/note-aside";
import { TopicSection } from "@/components/ui/topic-section";
import { parseRegressionParams } from "@/lib/params/regression-params";
import { buildRegressionDataset } from "@/lib/ml/regression-dataset";
import { RegressionPlayground } from "./regression-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";

export function RegressionDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseRegressionParams(searchParams);
  const initialDataset = buildRegressionDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      description={
        <Fragment>
        <AlgorithmSummary
          what="Aprende una recta ŷ = m·x + b: dado un valor de x, usa la pendiente m y el intercepto b para predecir un valor numérico ŷ."
          useCase="Estimar una cantidad numérica (precio, temperatura, demanda) a partir de una sola variable, cuando la relación entre ambas es aproximadamente una línea recta."
        />

        <TopicSection
          index={1}
          title="Qué significa la mejor recta"
          lead="Para cada punto, la recta produce una predicción. El algoritmo elige la pendiente y el intercepto que hacen pequeños los errores de todas esas predicciones."
        >
          <ConceptGrid>
            <ConceptCard term="Predicción" formula="ŷᵢ = m·xᵢ + b">
              <code>m</code> indica cuánto cambia la predicción cuando <code>x</code> aumenta una unidad; <code>b</code> es la predicción cuando <code>x = 0</code>.
            </ConceptCard>
            <ConceptCard term="Error o residuo" formula="eᵢ = ŷᵢ − yᵢ">
              Es la distancia vertical entre la predicción y el valor real. La regresión minimiza el promedio de sus cuadrados para que errores positivos y negativos no se cancelen.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Ejemplo con unidades">
            Para predecir el precio de un viaje en taxi, <code>x</code> puede ser la distancia en kilómetros y <code>y</code> el precio real en pesos. Si la recta aprendida es <code>ŷ = 100x + 150</code>, la pendiente es <code>100 pesos/km</code> y el intercepto es un costo inicial de <code>150 pesos</code>. Para un viaje de <code>4 km</code>, predice <code>550 pesos</code>; si el precio real fue <code>520 pesos</code>, el residuo es <code>550 − 520 = 30 pesos</code>.
          </NoteAside>
        </TopicSection>

        <TopicSection
          index={2}
          title="Cómo aprende m y b"
          lead="En regresión lineal simple con error cuadrático, los dos métodos buscan exactamente el mismo mínimo. La diferencia está en cómo llegan a él."
        >
          <ConceptGrid>
            <ConceptCard
              term="Solución cerrada"
              formula={
                <span className="flex flex-col gap-1">
                  <span>m = Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)²</span>
                  <span>b = ȳ − m·x̄</span>
                </span>
              }
            >
              Calcula el resultado directamente. El numerador mide si <code>x</code> e <code>y</code> varían juntas (covarianza); el denominador mide cuánto varía <code>x</code>. Es la opción natural para este problema pequeño y con una sola variable.
            </ConceptCard>
            <ConceptCard
              term="Descenso de gradiente"
              formula={
                <span className="flex flex-col gap-1">
                  <span>m ← m − α·(2/n)Σ eᵢxᵢ</span>
                  <span>b ← b − α·(2/n)Σ eᵢ</span>
                </span>
              }
            >
              Empieza con <code>m = 0</code> y <code>b = 0</code>. En cada iteración calcula hacia dónde aumenta el MSE y mueve ambos parámetros en sentido contrario. <code>α</code> es el learning rate: controla el tamaño de cada paso. Se usa cuando una solución directa no existe o resulta demasiado costosa, y aquí permite observar el aprendizaje paso a paso.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="Cuándo se detiene">
            La demo para cuando la mejora del MSE entre dos pasos es menor que <code>0.0001</code> o al llegar a 100 iteraciones. Un learning rate demasiado grande puede saltar sobre el mínimo y hacer que el error crezca.
          </NoteAside>
          <NoteAside label="Caso límite">
            Si todos los puntos tienen la misma <code>x</code>, el denominador de la fórmula de <code>m</code> es cero y no existe una pendiente única. La demo lo indica y muestra como referencia la recta horizontal <code>ŷ = ȳ</code>.
          </NoteAside>
        </TopicSection>

        <TopicSection
          index={3}
          title="Cómo se mide el resultado"
          lead="Las dos métricas describen el ajuste desde perspectivas distintas: error en las unidades de y y mejora frente a una predicción básica."
        >
          <ConceptGrid>
            <ConceptCard term="MSE: tamaño del error" formula="MSE = (1/n) Σ(yᵢ − ŷᵢ)²">
              Es el promedio de los residuos al cuadrado y es la cantidad que el algoritmo minimiza. Cero significa que todos los puntos caen sobre la recta; cuanto menor sea, mejor.
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  R²: mejora frente a la media
                  <HelpTooltip
                    label="Cuándo R² no está definido"
                    text="Si todos los puntos comparten el mismo valor de y, el denominador es cero y R² queda indefinido: esta demo lo muestra como «indefinido», nunca como 0 o 1."
                  />
                </span>
              }
              formula="R² = 1 − Σ(yᵢ−ŷᵢ)² / Σ(yᵢ−ȳ)²"
            >
              El numerador es el error de la recta (<code>SSres</code>) y el denominador es el error que habría al predecir siempre la media <code>ȳ</code> (<code>SStot</code>). Un valor de 1 es perfecto, 0 no mejora esa media y un valor negativo es peor que usarla.
            </ConceptCard>
          </ConceptGrid>
          <NoteAside label="En esta demo">
            MSE y R² se calculan sobre todos los puntos visibles. No miden todavía cómo funcionaría la recta con datos nuevos; para eso se necesita separar datos de entrenamiento y de test.
          </NoteAside>
        </TopicSection>
        </Fragment>
      }
      playground={<RegressionPlayground initialParams={initialParams} initialDataset={initialDataset} />}
      production={
        <ExplainerBlock title="De experimento a servicio">
          <p>
            En un sistema real este modelo se entrenaría sobre datos
            versionados, se validaría con un conjunto de test independiente
            (ver la demo de <em>fundamentos</em>) y se serviría detrás de un
            contrato de API explícito. Con más de una feature, la solución
            cerrada requiere invertir una matriz (o usar mínimos cuadrados
            regularizados) en vez de la fórmula escalar usada aquí.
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
              href="https://en.wikipedia.org/wiki/Ordinary_least_squares"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ordinary least squares — Wikipedia
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://www.deeplearningbook.org/contents/numerical.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              Goodfellow, Bengio, Courville — Deep Learning, cap. 4 (optimización numérica y descenso de gradiente)
            </a>
          </li>
        </ul>
      }
    />
  );
}
