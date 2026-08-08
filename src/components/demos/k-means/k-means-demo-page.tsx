import { Fragment } from "react";
import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { AlgorithmSummary } from "@/components/ui/algorithm-summary";
import { ConceptCard, ConceptGrid } from "@/components/ui/concept-card";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { TopicSection } from "@/components/ui/topic-section";
import { parseKMeansParams } from "@/lib/params/k-means-params";
import { buildKMeansDataset } from "@/lib/ml/k-means-dataset";
import { KMeansPlayground } from "./k-means-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";

export function KMeansDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseKMeansParams(searchParams);
  const initialTraining = buildKMeansDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      description={
        <Fragment>
        <AlgorithmSummary
          what="Reparte un conjunto de puntos en k grupos, buscando que los puntos de cada grupo queden lo más cerca posible entre sí."
          useCase="Descubrir estructura o segmentos en datos sin etiquetas (clientes, documentos, imágenes) cuando no se sabe de antemano a qué grupo pertenece cada elemento."
        />
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Agrupa puntos en <code>k</code> clusters alternando asignación y actualización de centroides.
          Dataset <strong>sintético</strong>; el algoritmo solo ve coordenadas, nunca las etiquetas originales.
        </p>

        <TopicSection index={1} title="Asignación, actualización e inercia">
          <ConceptGrid>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Asignación
                  <HelpTooltip
                    label="Por qué puede quedar un cluster vacío"
                    text="Si ningún punto queda más cerca de un centroide que de los demás, ese cluster se queda sin puntos y la media no está definida. Esta demo resuelve ese caso explícitamente: reubica el centroide vacío en el punto peor representado por su propio centroide, en vez de dividir por cero."
                  />
                </span>
              }
            >
              Cada punto se une al centroide más cercano por distancia euclídea.
            </ConceptCard>
            <ConceptCard term="Actualización">
              Cada centroide se mueve al promedio de los puntos que le tocaron. Esto es Lloyd&apos;s algorithm.
            </ConceptCard>
            <ConceptCard
              term={
                <span className="flex items-center gap-1.5">
                  Inercia
                  <HelpTooltip
                    label="Convergencia no es óptimo global"
                    text="Que ningún centroide se siga moviendo solo significa que el algoritmo llegó a un mínimo local para esta inicialización concreta. Otra inicialización puede converger a una partición distinta — nunca hay garantía de encontrar la mejor partición posible."
                  />
                </span>
              }
              formula="Σ ‖punto − su centroide‖²"
            >
              Mide qué tan compactos son los clusters. Nunca sube de una asignación a la siguiente.
            </ConceptCard>
            <ConceptCard term="Elegir k">
              Es una decisión externa: el «Método del codo» barre <code>k</code> comparando inercia.
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={2} title="Qué muestra el gráfico">
          <ConceptGrid>
            <ConceptCard term="Fase / iteración">
              En qué punto de la alternancia asignación-actualización está la ejecución, y cuántas ya
              ocurrieron.
            </ConceptCard>
            <ConceptCard term="Centroides">
              Marcados más grandes, con anillo y número (<code>C0</code>, <code>C1</code>...). La línea
              discontinua muestra su último desplazamiento.
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>

        <TopicSection index={3} title="Ventajas y límites">
          <ConceptGrid>
            <ConceptCard term="Simple y rápido" formula="O(k · n) por iteración">
              Cada punto pertenece a un solo cluster. Funciona bien con grupos esféricos de tamaño similar.
            </ConceptCard>
            <ConceptCard term="Solo regiones convexas">
              No separa estructuras como anillos concéntricos — ver caso «Mala correspondencia».
            </ConceptCard>
            <ConceptCard term="Sensible a outliers">
              La media se ve arrastrada por valores extremos — ver caso «Sensibilidad a outliers».
            </ConceptCard>
            <ConceptCard term="Sensible a la inicialización">
              El mismo dataset puede converger distinto según la seed. <code>k-means++</code> reduce el
              riesgo, sin eliminarlo.
            </ConceptCard>
          </ConceptGrid>
        </TopicSection>
        </Fragment>
      }
      playground={<KMeansPlayground initialParams={initialParams} initialTraining={initialTraining} />}
      production={
        <ExplainerBlock title="De experimento a producción">
          <p>
            Un pipeline de producción normalmente ejecuta K-Means con varias inicializaciones distintas y se
            queda con la de menor inercia — lo que scikit-learn llama <code>n_init</code> — en vez de una sola
            corrida; esta demo lo ofrece como opción (acotado a 10 inicializaciones, con seeds derivadas
            determinísticamente de la seed base, nunca aleatoriedad real). También suele elegir <code>k</code>{" "}
            con el método del codo — también disponible aquí — o el índice de silueta, que esta demo no
            implementa — ver «Fuera de alcance». Para datasets grandes, variantes como Mini-Batch K-Means
            actualizan los centroides sobre muestras en vez del dataset completo, y para clusters no convexos
            suele preferirse DBSCAN o clustering espectral en su lugar.
          </p>
          <p>
            Esta implementación reconstruye la ejecución completa en el navegador, en el hilo principal. Con
            los límites de esta demo (unos cientos de puntos, <code>k</code> acotado a las combinaciones de
            color y forma de la paleta) el costo por iteración es <code>O(k · n)</code> distancias más{" "}
            <code>O(n)</code> para recalcular las medias.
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
              href="https://en.wikipedia.org/wiki/K-means_clustering"
              target="_blank"
              rel="noopener noreferrer"
            >
              K-means clustering — Wikipedia
            </a>
          </li>
          <li>
            <a
              className="text-accent"
              href="https://scikit-learn.org/stable/modules/clustering.html#k-means"
              target="_blank"
              rel="noopener noreferrer"
            >
              scikit-learn — K-Means user guide
            </a>
          </li>
        </ul>
      }
    />
  );
}
