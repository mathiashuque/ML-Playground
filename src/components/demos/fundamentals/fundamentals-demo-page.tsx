import Link from "next/link";
import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { parseFundamentalsParams } from "@/lib/params/fundamentals-params";
import { buildFundamentalsDataset } from "@/lib/ml/fundamentals-dataset";
import { FundamentalsPlayground } from "./fundamentals-playground";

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
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Antes de comparar modelos hace falta un vocabulario común: cómo se parte un dataset, qué mide
          realmente cada métrica de clasificación y cómo se ve un modelo que no ha aprendido lo suficiente
          frente a uno que memorizó de más. Esta demo combina los tres en un mismo dataset{" "}
          <strong>sintético y determinista</strong>, no datos reales.
        </p>
      }
      playground={<FundamentalsPlayground initialParams={initialParams} initialDataset={initialDataset} />}
      howItWorks={
        <ExplainerBlock title="Train, validation y test">
          <p>
            <strong>Entrenamiento</strong> ajusta los parámetros del modelo. <strong>Validación</strong> guía
            decisiones humanas sobre el modelo — qué hiperparámetro, qué grado de complejidad, cuándo parar —
            comparando el error en datos que el entrenamiento no vio. <strong>Test</strong> se toca una sola
            vez, al final, para estimar cómo se comportará el modelo con datos nuevos.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            Si el test se usa para elegir entre configuraciones — aunque sea &quot;solo para mirar&quot; —, dejó de
            medir generalización: sus resultados se filtran indirectamente en las decisiones, un problema
            conocido como <strong>data leakage</strong>.
            <HelpTooltip
              label="Qué es data leakage"
              text="Cualquier información del conjunto de evaluación (test) que influye, directa o indirectamente, en el entrenamiento o en la selección del modelo. El síntoma es que el modelo rinde mejor en el reporte que en producción."
            />
          </p>
          <p>
            El módulo 3 reutiliza la misma partición: entrena con el conjunto de entrenamiento, decide el
            grado del polinomio mirando el error de validación, y nunca calcula el error de test durante ese
            proceso.
          </p>
        </ExplainerBlock>
      }
      metrics={
        <ExplainerBlock title="Métricas de clasificación">
          <p>
            <strong>Accuracy</strong> = (VP + VN) / total: proporción de predicciones correctas. Es intuitiva
            pero engañosa con clases desbalanceadas — un modelo que siempre predice la clase mayoritaria
            puede tener accuracy alta sin ser útil.
          </p>
          <p>
            <strong>Precision</strong> = VP / (VP + FP): de lo que el modelo marcó como positivo, cuánto era
            realmente positivo. <strong>Recall</strong> = VP / (VP + FN): de todo lo que era realmente
            positivo, cuánto encontró el modelo. <strong>Specificity</strong> = VN / (VN + FP): el equivalente
            de recall para la clase negativa.
          </p>
          <p>
            <strong>F1</strong> es la media armónica de precision y recall — penaliza más que la media
            aritmética cuando una de las dos es baja. El preset desbalanceado del módulo 2 muestra el caso
            central: accuracy del 99.1% con recall del 20% en la clase positiva minoritaria.
          </p>
          <p>
            Cuando un denominador es cero (por ejemplo, el modelo nunca predijo la clase positiva) la métrica
            no tiene un valor bien definido y esta demo lo muestra como &quot;indefinido&quot;, nunca como 0% o NaN.
          </p>
        </ExplainerBlock>
      }
      tradeoffs={
        <ExplainerBlock title="Class imbalance, bias-variance y los límites de una sola partición">
          <p>
            Con clases desbalanceadas, optimizar solo accuracy empuja al modelo hacia predecir siempre la
            clase mayoritaria. Precision, recall y F1 por clase — junto con la matriz de confusión completa —
            son necesarios para ver ese sesgo.
          </p>
          <p>
            El <strong>trade-off sesgo-varianza</strong> es la tensión detrás del módulo 3: un modelo de baja
            complejidad tiene alto sesgo (underfitting, no captura el patrón ni en entrenamiento) y un modelo
            de alta complejidad tiene alta varianza (overfitting, se ajusta al ruido específico de la muestra
            de entrenamiento y no generaliza).
          </p>
          <p>
            Una única partición train/validation/test depende de qué muestras cayeron en cada lado por azar
            — con datasets pequeños, el resultado puede variar notablemente si se repite con otra semilla.
            Validación cruzada (fuera del alcance de esta demo) promedia varias particiones para reducir esa
            varianza en la estimación.
          </p>
        </ExplainerBlock>
      }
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
            para ejemplos concretos de overfitting en un modelo real, y la página{" "}
            <a className="text-accent" href="/engineering">
              Engineering
            </a>{" "}
            para qué se ejecuta hoy en el navegador.
          </p>
        </ExplainerBlock>
      }
      relatedConcepts={
        <ul className="flex flex-wrap gap-2">
          {demo.relatedConcepts.map((concept) => (
            <li key={concept} className="border border-border px-3 py-1 text-sm text-muted-foreground">
              {concept}
            </li>
          ))}
        </ul>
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
