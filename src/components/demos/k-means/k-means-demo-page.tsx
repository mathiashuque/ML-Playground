import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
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
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          K-Means agrupa puntos en <code>k</code> clusters alternando dos pasos: asignar cada punto a su
          centroide más cercano y mover cada centroide a la media de los puntos que le tocaron. Esta demo
          muestra ambas fases por separado — asignación y actualización — en vez de saltar directo de una
          iteración a la siguiente. El dataset es <strong>sintético</strong>, generado con una semilla
          determinista, y K-Means nunca ve las etiquetas originales del generador: solo ve coordenadas.
        </p>
      }
      playground={<KMeansPlayground initialParams={initialParams} initialTraining={initialTraining} />}
      howItWorks={
        <ExplainerBlock title="Asignación, actualización e inercia">
          <p>
            En la fase de <strong>asignación</strong>, cada punto se asigna al centroide más cercano por
            distancia euclídea. En la fase de <strong>actualización</strong>, cada centroide se mueve al
            promedio (la media) de los puntos que quedaron asignados a él. El algoritmo alterna estas dos
            fases — esto es Lloyd&apos;s algorithm, la forma clásica de K-Means — hasta que ningún centroide se
            mueve más de un umbral pequeño entre una actualización y la siguiente, o hasta un límite de
            iteraciones.
            <HelpTooltip
              label="Por qué puede quedar un cluster vacío"
              text="Si ningún punto queda más cerca de un centroide que de los demás, ese cluster se queda sin puntos y la media no está definida. Esta demo resuelve ese caso explícitamente: reubica el centroide vacío en el punto peor representado por su propio centroide (el de mayor distancia), en vez de dividir por cero o dejarlo huérfano para siempre."
            />
          </p>
          <p>
            La <strong>inercia</strong> (suma de distancias al cuadrado de cada punto a su centroide) mide qué
            tan compactos son los clusters. Nunca aumenta de una asignación a la siguiente: cada paso de
            asignación solo puede mover puntos a un centroide igual o más cercano, y cada actualización solo
            puede acercar el centroide al promedio de sus puntos — por eso su gráfico siempre es plano o
            descendente, nunca sube.
          </p>
          <p>
            <strong>Elegir k</strong> es una decisión externa al algoritmo: K-Means no puede determinarlo por
            sí mismo. En la práctica se prueban varios valores y se compara la inercia resultante — el
            gráfico «Método del codo» de esta demo hace justo eso, barriendo <code>k</code> sobre el mismo
            dataset — o se usan métricas como el índice de silueta, que esta demo no implementa (ver
            «Fuera de alcance»).
          </p>
        </ExplainerBlock>
      }
      metrics={
        <ExplainerBlock title="Qué muestra cada métrica">
          <p>
            <strong>Fase:</strong> en qué punto de la alternancia asignación/actualización está la ejecución
            ahora mismo. <strong>Iteración:</strong> cuántas actualizaciones completas ya ocurrieron, sobre el
            límite máximo.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <strong>Inercia actual</strong> es la suma de distancias al cuadrado tras la asignación más
            reciente.
            <HelpTooltip
              label="Convergencia no es óptimo global"
              text="Que ningún centroide se siga moviendo (convergencia) solo significa que el algoritmo llegó a un mínimo local de inercia para esta inicialización concreta. Otra inicialización sobre el mismo dataset puede converger a una partición distinta con inercia distinta — nunca hay garantía de encontrar la mejor partición posible."
            />
          </p>
          <p>
            Cada punto del gráfico toma el color y la forma del cluster de su centroide asignado; los
            centroides se marcan más grandes, con un anillo y su número (<code>C0</code>, <code>C1</code>...).
            La línea discontinua muestra cuánto se movió cada centroide en la actualización más reciente.
          </p>
        </ExplainerBlock>
      }
      tradeoffs={
        <ExplainerBlock title="Ventajas y limitaciones">
          <p>
            K-Means es simple, rápido y fácil de interpretar: cada punto pertenece a exactamente un cluster, y
            cada iteración cuesta <code>O(k · n)</code> distancias. Funciona bien cuando los grupos reales son
            aproximadamente esféricos y de tamaño similar — el caso educativo «Buen ajuste» lo muestra sobre
            blobs gaussianos.
          </p>
          <p>
            A cambio, K-Means solo puede formar regiones convexas (fronteras rectas entre clusters vecinos):
            no puede separar estructuras no convexas como anillos concéntricos, como muestra el caso «Mala
            correspondencia». Es sensible a <strong>outliers</strong>, porque la media se ve arrastrada por
            valores extremos — el caso «Sensibilidad a outliers» lo hace visible. Y es sensible a la{" "}
            <strong>inicialización</strong>: con centroides iniciales elegidos al azar, el mismo dataset puede
            converger a particiones de calidad muy distinta según qué puntos salieron sorteados — el caso
            «Sensibilidad a inicialización» lo reproduce cambiando la seed. <code>k-means++</code> (la
            inicialización alternativa de esta demo) reduce ese riesgo al preferir puntos alejados de los
            centroides ya elegidos, pero no lo elimina del todo.
          </p>
        </ExplainerBlock>
      }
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
            <code>O(n)</code> para recalcular las medias. Ver la página{" "}
            <a className="text-accent" href="/engineering">
              Engineering
            </a>{" "}
            para más detalle.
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
