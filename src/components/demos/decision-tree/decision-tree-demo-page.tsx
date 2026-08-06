import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { parseDecisionTreeParams } from "@/lib/params/decision-tree-params";
import { buildDecisionTreeDataset } from "@/lib/ml/decision-tree-dataset";
import { DecisionTreePlayground } from "./decision-tree-playground";
import { RelatedConceptsList } from "@/components/demos/related-concepts-list";

export function DecisionTreeDemoPage({
  demo,
  searchParams,
}: {
  demo: Demo;
  searchParams: URLSearchParams;
}) {
  const initialParams = parseDecisionTreeParams(searchParams);
  const initialTraining = buildDecisionTreeDataset(initialParams);

  return (
    <DemoShell
      demo={demo}
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Un árbol de decisión clasifica dividiendo el espacio de features en rectángulos, uno por cada
          pregunta del tipo <code>¿x ≤ umbral?</code> o <code>¿y ≤ umbral?</code>. Esta demo muestra el espacio
          dividido y la estructura del árbol lado a lado: cada rectángulo del gráfico es exactamente una hoja
          del árbol. El dataset es <strong>sintético</strong>, generado con una semilla determinista.{" "}
          <a className="text-accent" href="/comparar">
            Comparar el árbol contra KNN sobre el mismo dataset →
          </a>
        </p>
      }
      playground={<DecisionTreePlayground initialParams={initialParams} initialTraining={initialTraining} />}
      howItWorks={
        <ExplainerBlock title="Impureza Gini, ganancia y recursión">
          <p>
            Cada nodo mide qué tan mezcladas están sus clases con la <strong>impureza Gini</strong>:{" "}
            <code>1 − Σ pᵢ²</code>, donde <code>pᵢ</code> es la proporción de la clase <code>i</code> en el
            nodo. Un nodo con una sola clase tiene Gini 0 (puro); un nodo con clases repartidas por igual tiene
            Gini cercano a 1.
            <HelpTooltip
              label="Por qué Gini y no entropía"
              text="Gini y entropía casi siempre eligen el mismo split en la práctica; Gini evita el logaritmo y es más barato de calcular, así que esta implementación educativa usa solo Gini."
            />
          </p>
          <p>
            Para elegir un split, el algoritmo prueba, para cada feature (<code>x</code> luego <code>y</code>),
            un umbral en el punto medio entre cada par de valores consecutivos distintos, y calcula la{" "}
            <strong>ganancia</strong>: la impureza del nodo padre menos el promedio ponderado de la impureza de
            los dos hijos. Se queda con el candidato de mayor ganancia. Si dos candidatos empatan exactamente,
            gana el que aparece primero probando features en orden <code>x</code>, <code>y</code> y umbrales de
            menor a mayor — un desempate fijo que nunca depende del orden de iteración de un <code>Map</code> u
            objeto.
          </p>
          <p>
            La construcción es <strong>recursiva</strong>: cada hijo repite el mismo proceso sobre su propio
            subconjunto de puntos. Un nodo se convierte en <strong>hoja</strong> — deja de intentar dividirse —
            cuando ya es puro, cuando alcanza la profundidad máxima, cuando tiene menos puntos que el mínimo
            para dividir, o cuando ningún split mejora la impureza del padre (por ejemplo, con features
            constantes o muestras duplicadas con distinta clase). La hoja predice la clase mayoritaria entre
            sus puntos; un empate de conteos se resuelve a favor de la clase con el número más bajo.
          </p>
          <p>
            <strong>Poda (fuera de esta demo):</strong> un árbol real de producción suele podarse después de
            construirse por completo — eliminar subárboles que no mejoran una métrica de validación — para
            controlar el overfitting sin depender solo de <code>maxDepth</code> fijado de antemano. Esta
            implementación no la incluye: es un concepto que queda para una fase futura.
          </p>
          <p>
            <strong>Ensamble (bagging):</strong> la sección opcional de abajo construye varios árboles, cada uno
            sobre una <strong>muestra bootstrap</strong> — el mismo número de puntos que el dataset original,
            elegidos al azar <em>con reemplazo</em>, así que algunos puntos aparecen varias veces y otros no
            aparecen — y combina sus predicciones por <strong>voto mayoritario</strong> (empate resuelto a favor
            de la clase con el número más bajo, igual que en una hoja individual). Cada árbol ve datos
            ligeramente distintos, así que sus errores tienden a no coincidir; promediarlos cancela buena parte
            del ruido que hace inestable a un solo árbol, sin cambiar en nada cómo se construye cada árbol
            individual.
          </p>
        </ExplainerBlock>
      }
      metrics={
        <ExplainerBlock title="Qué muestra cada métrica">
          <p>
            <strong>Predicción:</strong> la clase de la hoja donde cae el punto de consulta tras recorrer el
            árbol. <strong>Profundidad usada:</strong> la profundidad real del árbol construido, que puede ser
            menor que la profundidad máxima permitida si todas las ramas se volvieron puras antes de
            alcanzarla.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <strong>Hojas</strong> es el número de regiones rectangulares en las que quedó dividido el espacio.
            <HelpTooltip
              label="Regiones exactas, no una cuadrícula muestreada"
              text="A diferencia de la frontera de KNN (pintada sobre una cuadrícula acotada de celdas), las regiones de un árbol son rectángulos exactos: se calculan recorriendo el árbol y recortando una caja delimitadora en cada split, sin muestreo ni resolución que ajustar."
            />
          </p>
          <p>
            <strong>Precisión de entrenamiento</strong> es la fracción de los mismos puntos usados para
            construir el árbol que el árbol clasifica correctamente. No es una medida de generalización: un
            árbol suficientemente profundo puede memorizar el dataset de entrenamiento y llegar al 100% sin que
            eso diga nada sobre cómo se comportaría con puntos nuevos. Esta demo no divide en entrenamiento y
            test — esa evaluación es el tema de la demo de fundamentos.
          </p>
        </ExplainerBlock>
      }
      tradeoffs={
        <ExplainerBlock title="Ventajas y limitaciones">
          <p>
            Un árbol de decisión es fácil de interpretar: cada predicción se explica como una secuencia corta
            de preguntas sobre features individuales, visible en el camino resaltado del diagrama. No requiere
            escalar features (a diferencia de KNN) porque cada split solo compara una feature contra un umbral,
            nunca combina varias en una distancia.
          </p>
          <p>
            A cambio, un árbol sin límites tiende al <strong>overfitting</strong>: puede crecer hasta aislar
            cada punto de entrenamiento en su propia hoja, lo que sube la precisión de entrenamiento sin
            mejorar — normalmente empeorando — la capacidad de generalizar. El caso educativo «Profundidad
            excesiva» lo muestra directamente. También es <strong>inestable</strong>: un cambio pequeño en los
            datos puede cambiar qué split gana arriba del árbol y, en cascada, toda la estructura por debajo —
            el caso «Inestabilidad ante un cambio pequeño» lo reproduce cambiando la seed. Por último, sus
            fronteras son siempre rectángulos alineados a los ejes: separar una frontera diagonal o circular
            limpiamente requiere muchas divisiones pequeñas, como muestra el caso «Círculos concéntricos».
          </p>
        </ExplainerBlock>
      }
      production={
        <ExplainerBlock title="De experimento a producción">
          <p>
            Un único árbol rara vez se usa solo en producción: <strong>Random Forest</strong> y{" "}
            <strong>gradient boosting</strong> combinan muchos árboles para reducir la varianza que hace
            inestable a un árbol individual, a costa de perder la interpretabilidad directa de un solo camino
            de decisión. La sección <strong>Ensamble (bagging)</strong> de arriba implementa la parte de bagging
            de esa idea — varios árboles sobre muestras bootstrap, combinados por voto mayoritario — sin
            submuestreo de features (aquí solo hay dos, <code>x</code> e <code>y</code>) ni gradient boosting,
            que sigue fuera de esta demo. También se usa poda con validación cruzada en vez de un{" "}
            <code>maxDepth</code> fijo elegido a mano; esta implementación tampoco la incluye — ver «Fuera de
            alcance» — porque el objetivo de esta demo es mostrar CART y bagging en su forma más simple, no
            reemplazar una biblioteca de producción.
          </p>
          <p>
            Esta implementación reconstruye el árbol completo en cada cambio de parámetro, en el hilo principal
            del navegador. Con los límites de esta demo (unos cientos de puntos, profundidad acotada) el costo
            aproximado es <code>O(profundidad × n log n)</code>: cada nodo ordena su propio subconjunto de
            puntos por cada feature para buscar el mejor split. Ver la página{" "}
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
