import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { parseKnnParams } from "@/lib/params/knn-params";
import { buildKnnDataset } from "@/lib/ml/knn-dataset";
import { KnnPlayground } from "./knn-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";

export function KnnDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseKnnParams(searchParams);
  const initialTraining = buildKnnDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          K-Nearest Neighbors clasifica un punto nuevo mirando a sus <code>k</code> vecinos más
          cercanos en el conjunto de entrenamiento y votando por la clase mayoritaria entre ellos.
          El dataset de esta demo es <strong>sintético</strong>: se genera con una semilla
          determinista, no proviene de datos reales.{" "}
          <a className="text-accent" href="/comparar">
            Comparar KNN contra el árbol de decisión sobre el mismo dataset →
          </a>
        </p>
      }
      playground={<KnnPlayground initialParams={initialParams} initialTraining={initialTraining} />}
      howItWorks={
        <ExplainerBlock title="Votación entre vecinos">
          <p>
            Para clasificar un punto de consulta <code>q</code>, KNN calcula la distancia de{" "}
            <code>q</code> a cada punto de entrenamiento, ordena esas distancias de menor a mayor,
            se queda con los <code>k</code> más cercanos y predice la clase con más votos entre
            ellos. No hay una fase de entrenamiento que ajuste parámetros: el «modelo» es
            literalmente el conjunto de entrenamiento completo, y todo el trabajo ocurre en el
            momento de clasificar (aprendizaje perezoso o <em>lazy learning</em>).
          </p>
          <p>
            <strong>Coste de inferencia:</strong> clasificar un único punto cuesta{" "}
            <code>O(n)</code> para calcular las <code>n</code> distancias más{" "}
            <code>O(n log n)</code> para ordenarlas, con <code>n</code> el tamaño del dataset. La
            frontera de decisión que se ve coloreada en el gráfico no es más que este mismo
            cálculo repetido en una cuadrícula acotada de celdas — cada celda es una clasificación
            completa, así que el coste de pintar la frontera crece con{" "}
            <code>resolución² × n log n</code>.
            <HelpTooltip
              label="Por qué la frontera no recalcula el escalador por celda"
              text="Fijar el escalador y el training set escalado una sola vez por configuración (no por celda) evita repetir un trabajo O(n) idéntico en cada una de las resolución² celdas; el resto del costo, ordenar las distancias, sigue siendo por celda porque cada celda es una clasificación distinta."
            />
          </p>
          <p>
            Cuando dos o más clases empatan en votos entre los <code>k</code> vecinos, esta demo
            desempata a favor de la clase cuyo vecino individual esté más cerca del punto de
            consulta — nunca depende del orden de iteración, solo de la distancia. El caso
            educativo «Empate de votos» del playground reproduce ese desempate exacto.
          </p>
        </ExplainerBlock>
      }
      metrics={
        <ExplainerBlock title="Qué muestra cada métrica">
          <p>
            <strong>Predicción:</strong> la clase mayoritaria entre los <code>k</code> vecinos.{" "}
            <strong>k efectivo:</strong> cuántos vecinos participaron realmente en la votación —
            coincide con <code>k</code> salvo que el dataset tenga menos puntos, en cuyo caso se
            usan todos los disponibles.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <strong>Votos</strong> desglosa cuántos de los <code>k</code> vecinos pertenecen a
            cada clase.
            <HelpTooltip
              label="Distancia mostrada vs. distancia usada"
              text="La tabla de vecinos siempre muestra la misma distancia que la clasificación usó: si el escalado está activado, es la distancia entre puntos ya estandarizados, no la distancia entre las coordenadas originales."
            />
          </p>
          <p>
            <strong>Escalado</strong> indica si las features se estandarizaron (media 0, varianza
            1) antes de medir distancias. Sin estandarizar, una feature con mayor rango numérico
            domina la distancia aunque no sea más relevante — el caso educativo «Escalas
            distintas» lo muestra activando y desactivando este control sobre el mismo dataset.
          </p>
        </ExplainerBlock>
      }
      tradeoffs={
        <ExplainerBlock title="Ventajas y limitaciones">
          <p>
            KNN es simple, no paramétrico y puede aprender fronteras de decisión arbitrariamente
            complejas sin asumir una forma funcional — el caso educativo «Círculos concéntricos»
            muestra una frontera que un clasificador lineal no podría separar. A cambio, no tiene
            entrenamiento que comprimir el conocimiento en parámetros: cada predicción recorre
            todo el dataset, por lo que el coste de inferencia crece con <code>n</code> y el
            dataset completo debe mantenerse en memoria.
          </p>
          <p>
            Es sensible al valor de <code>k</code>: uno demasiado pequeño persigue el ruido de
            puntos individuales (alta varianza), uno demasiado grande suaviza la frontera hasta
            perder estructura local e ignorar el vecindario inmediato (alto sesgo). Los casos
            educativos «k pequeño» y «k grande» comparan ambos extremos sobre el mismo dataset.
            También es sensible a la escala de las features por depender de una distancia
            geométrica: estandarizar antes de clasificar es casi siempre necesario cuando las
            features no comparten unidades.
          </p>
        </ExplainerBlock>
      }
      production={
        <ExplainerBlock title="De experimento a servicio">
          <p>
            Servir KNN en producción con datasets grandes requiere una estructura de indexado
            espacial (KD-tree, ball tree o índices aproximados como HNSW) para evitar comparar
            cada consulta contra todo el dataset — esta demo lo hace por fuerza bruta a propósito,
            porque su objetivo es mostrar la matemática, no escalar. También requiere fijar y
            versionar el escalador de entrenamiento: aplicarlo de forma consistente en inferencia
            es tan importante como el propio valor de <code>k</code>.
          </p>
          <p>
            Ver la página <a className="text-accent" href="/engineering">Engineering</a> para qué
            se ejecuta hoy en el navegador y qué se beneficiaría de un servicio separado.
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
