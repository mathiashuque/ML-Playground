import type { Demo } from "@/types/demo";
import { DemoShell } from "@/components/demos/demo-shell";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { parseRegressionParams } from "@/lib/params/regression-params";
import { buildRegressionDataset } from "@/lib/ml/regression-dataset";
import { RegressionPlayground } from "./regression-playground";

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
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          La regresión lineal simple ajusta una recta <code>ŷ = mx + b</code> que
          minimiza el error cuadrático medio entre las predicciones y los valores
          reales de un conjunto de puntos. El dataset de esta demo es{" "}
          <strong>sintético</strong>: se genera con una semilla determinista, no
          proviene de datos reales.
        </p>
      }
      playground={<RegressionPlayground initialParams={initialParams} initialDataset={initialDataset} />}
      howItWorks={
        <ExplainerBlock title="Dos formas de llegar a la misma recta">
          <p>
            La <strong>solución cerrada (mínimos cuadrados)</strong> calcula la
            pendiente y el intercepto óptimos directamente:{" "}
            <code>m = cov(x, y) / var(x)</code>, <code>b = ȳ − m·x̄</code>. Es
            exacta e instantánea para regresión simple, pero no se generaliza
            igual de bien a modelos con muchas features o funciones de pérdida
            no cuadráticas.
          </p>
          <p>
            Aquí <code>n</code> es la cantidad de puntos; <code>xᵢ</code> e{" "}
            <code>yᵢ</code> son sus coordenadas; <code>x̄</code> y <code>ȳ</code>{" "}
            son sus medias; <code>m</code> es la pendiente, <code>b</code> el
            intercepto y <code>ŷᵢ = m·xᵢ + b</code> la predicción.
          </p>
          <p>
            El <strong>descenso de gradiente</strong> parte de una recta
            arbitraria y la ajusta iterativamente en la dirección que reduce el
            MSE, escalada por el <em>learning rate</em>. Esta demo lo detiene
            cuando la pérdida deja de mejorar más de 1e-7 entre iteraciones, o
            al llegar a 500 iteraciones — lo que ocurra primero — para que un
            learning rate inadecuado nunca bloquee la pestaña.
          </p>
          <p>
            Cuando todos los puntos comparten la misma <code>x</code>, la
            varianza de <code>x</code> es cero y la solución cerrada no está
            definida: dividir por esa varianza produciría <code>NaN</code>. La
            demo lo detecta y lo muestra explícitamente en vez de dibujar una
            recta arbitraria.
          </p>
        </ExplainerBlock>
      }
      metrics={
        <ExplainerBlock title="Definición de las métricas">
          <p>
            <strong>MSE</strong> (error cuadrático medio):{" "}
            <code>(1/n) Σ (yᵢ − ŷᵢ)²</code>. Cuanto más bajo, mejor ajusta la
            recta a los <code>n</code> puntos; no tiene cota superior. La suma
            recorre cada observación <code>i</code>, donde <code>yᵢ</code> es el
            valor observado y <code>ŷᵢ</code> la predicción.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <strong>R²</strong> (coeficiente de determinación):{" "}
            <code>1 − SSres / SStot</code>, la proporción de la varianza de{" "}
            <code>y</code> explicada por el modelo (1 es ajuste perfecto).{" "}
            <code>SSres = Σ(yᵢ − ŷᵢ)²</code> es el error residual y{" "}
            <code>SStot = Σ(yᵢ − ȳ)²</code> la variación total.
            <HelpTooltip
              label="Cuándo R² no está definido"
              text="Si todos los puntos comparten el mismo valor de y, SStot es cero y R² queda indefinido: esta demo lo muestra como «indefinido», nunca como 0 o 1."
            />
          </p>
          <p>
            Ambas métricas se calculan en esta demo sobre <strong>todo el
            dataset visible</strong> (no hay partición train/test todavía —
            esa separación se explora en la demo de fundamentos).
          </p>
        </ExplainerBlock>
      }
      tradeoffs={
        <ExplainerBlock title="Ventajas y limitaciones">
          <p>
            Es un modelo simple, rápido y fácil de interpretar, pero asume una
            relación lineal entre <code>x</code> e <code>y</code> y es{" "}
            <strong>sensible a outliers</strong>: activa el toggle de outliers
            en el playground y observa cómo unos pocos puntos alejados
            desplazan la recta de mínimos cuadrados, mientras que el descenso
            de gradiente tarda más en «sentir» el mismo desplazamiento.
          </p>
          <p>
            Un <em>learning rate</em> demasiado alto puede hacer que la
            pérdida oscile o crezca en vez de converger; uno demasiado bajo
            converge de forma correcta pero muy lenta. En este dataset, cuyos
            valores de <code>x</code> llegan a 10 y no se estandarizan antes del
            entrenamiento, valores alrededor de 0.03 o superiores ya permiten
            observar oscilación o divergencia; 0.001 suele alcanzar el límite
            antes de llegar al óptimo.
          </p>
        </ExplainerBlock>
      }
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
          <p>
            Ver la página <a className="text-accent" href="/engineering">Engineering</a>{" "}
            para qué se ejecuta hoy en el navegador y qué se beneficiaría de
            un servicio separado.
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
