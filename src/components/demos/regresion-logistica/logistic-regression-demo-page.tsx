import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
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
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          La regresión logística ajusta una <strong>frontera lineal</strong> —una recta en dos
          dimensiones— que separa dos clases, prediciendo una probabilidad con la función
          sigmoide en vez de un valor continuo. Es un tercer enfoque de clasificación en este
          sitio junto a KNN (no paramétrico, basado en distancias) y el árbol de decisión (basado
          en reglas): aquí el modelo completo son tres números (dos pesos y un intercepto). El
          dataset es <strong>sintético</strong>, generado con una semilla determinista.
        </p>
      }
      playground={
        <LogisticRegressionPlayground initialParams={initialParams} initialDataset={initialDataset} />
      }
      howItWorks={
        <ExplainerBlock title="De una recta a una probabilidad">
          <p>
            El modelo calcula una combinación lineal <code>z = w₁·x + w₂·y + b</code> y la pasa
            por la función sigmoide <code>σ(z) = 1 / (1 + e⁻ᶻ)</code>, que la comprime al
            intervalo (0, 1) para leerla como una probabilidad de pertenecer a la clase 1.
            Cuando <code>z = 0</code> exactamente, <code>σ(z) = 0.5</code>: ese es el borde entre
            clases, y es precisamente la recta <code>w₁·x + w₂·y + b = 0</code> que se dibuja en
            el playground.
          </p>
          <p>
            El entrenamiento usa <strong>descenso de gradiente sobre la log-loss</strong> (entropía
            cruzada binaria), <code>-[y·log(p) + (1-y)·log(1-p)]</code> promediada sobre los
            puntos, en vez de la solución cerrada de mínimos cuadrados: la log-loss no tiene una
            fórmula cerrada tan simple como el MSE de la regresión lineal. El gradiente de esta
            pérdida respecto a los pesos tiene, no por casualidad, la misma forma que el de la
            regresión lineal: <code>(predicción − real) · feature</code>. Solo cambia qué es
            &quot;predicción&quot;: ahí una recta, aquí una probabilidad ya comprimida por la
            sigmoide.
          </p>
          <p>
            Igual que en la demo de regresión lineal, el entrenamiento se detiene cuando la
            pérdida deja de mejorar más de 1e-7 entre iteraciones, o al llegar a 500 iteraciones —
            lo que ocurra primero.
          </p>
        </ExplainerBlock>
      }
      metrics={
        <ExplainerBlock title="Definición de las métricas">
          <p>
            <strong>Log-loss</strong>: penaliza con más fuerza una predicción confiada y
            equivocada que una insegura y equivocada. No tiene cota superior; 0 es un ajuste
            perfecto.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <strong>Accuracy, precisión, recall y F1</strong> se calculan con umbral de decisión
            0.5 sobre la matriz de confusión de <em>todo el dataset visible</em>.
            <HelpTooltip
              label="Cuándo precisión o recall quedan indefinidos"
              text="Si el modelo no predice ningún positivo, la precisión no tiene denominador; si no hay positivos reales, el recall tampoco. Esta demo lo muestra como «indefinido», nunca como 0."
            />{" "}
            Ver la demo de <em>fundamentos</em> para su definición completa y el caso de clases
            desbalanceadas.
          </p>
        </ExplainerBlock>
      }
      tradeoffs={
        <ExplainerBlock title="Regresión logística frente a KNN y árbol de decisión">
          <p>
            La regresión logística asume que las clases son <strong>separables (o casi) por una
            línea recta</strong>. Sube la dispersión de las manchas en el playground: cuando se
            solapan mucho, ninguna recta clasifica bien todos los puntos y la log-loss se
            estabiliza en un valor alto en vez de acercarse a cero — a diferencia de KNN o el
            árbol, que pueden trazar fronteras curvas o escalonadas para separar regiones que se
            entrelazan.
          </p>
          <p>
            A cambio, el modelo entrenado son <strong>tres números</strong> (dos pesos y un
            intercepto): mucho más interpretable y barato de evaluar en inferencia que guardar
            todo el dataset de entrenamiento (KNN) o un árbol completo. El signo y la magnitud de
            cada peso indican directamente cuánto y en qué dirección empuja esa feature hacia la
            clase 1.
          </p>
          <p>
            Es <strong>sensible al escalado de features</strong>: activa &quot;Escalar features
            (z-score)&quot; en el playground y compara cuántas iteraciones tarda en converger con
            el mismo learning rate. Sin escalar, una feature con rango mucho mayor que la otra
            domina el gradiente y obliga a usar un learning rate más pequeño (más iteraciones)
            para no divergir; con z-score, ambas features contribuyen en una escala comparable.
            La frontera final es la misma recta en el espacio original — solo cambia qué tan
            rápido se llega a ella.
          </p>
          <p>
            Sobre datos casi perfectamente separables (dispersión baja), los pesos de una
            regresión logística sin regularizar pueden crecer indefinidamente iteración a
            iteración, ya que la log-loss sigue bajando (sin llegar nunca a 0) cuanto más
            confiadas son las predicciones. Esta demo detiene el entrenamiento si los pesos dejan
            de ser finitos, y lo muestra explícitamente como divergencia — el mismo criterio que
            usa la demo de regresión lineal ante un learning rate demasiado alto.
          </p>
        </ExplainerBlock>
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
          <p>
            Ver la página <a className="text-accent" href="/engineering">Engineering</a> para qué
            se ejecuta hoy en el navegador y qué se beneficiaría de un servicio separado.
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
