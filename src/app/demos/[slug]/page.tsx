import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demos, getDemoBySlug } from "@/data/demos";
import { statusLabels } from "@/data/taxonomy";
import { DemoShell } from "@/components/demos/demo-shell";
import { RegressionPlaygroundControls } from "@/components/demos/regression-playground-controls";
import { EmptyState } from "@/components/ui/empty-state";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { ExplainerBlock } from "@/components/ui/explainer-block";
import { HelpTooltip } from "@/components/ui/help-tooltip";
import { parseLearningRate, parseSeed } from "@/lib/playground-params";

interface DemoPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export function generateStaticParams() {
  return demos.map((demo) => ({ slug: demo.slug }));
}

export async function generateMetadata({
  params,
}: DemoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const demo = getDemoBySlug(slug);

  if (!demo) {
    return { title: "Demo no encontrada" };
  }

  return {
    title: demo.name,
    description: demo.shortDescription,
  };
}

function PendingSection({ demoName, section }: { demoName: string; section: string }) {
  return (
    <EmptyState
      title={`${section}: contenido pendiente`}
      description={`Esta sección se completará cuando la demo "${demoName}" se implemente en una fase posterior del roadmap.`}
    />
  );
}

export default async function DemoDetailPage({ params, searchParams }: DemoPageProps) {
  const { slug } = await params;
  const demo = getDemoBySlug(slug);

  if (!demo) {
    notFound();
  }

  if (demo.status !== "disponible") {
    return (
      <DemoShell
        demo={demo}
        introduction={
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            Esta demo está <strong>{statusLabels[demo.status].toLowerCase()}</strong>{" "}
            y todavía no implementa un algoritmo real. {demo.shortDescription} Se
            desarrollará siguiendo la estructura reusable de página de demo
            definida en esta fase.
          </p>
        }
        playground={<PendingSection demoName={demo.name} section="Playground" />}
        howItWorks={<PendingSection demoName={demo.name} section="Cómo funciona" />}
        metrics={<PendingSection demoName={demo.name} section="Métricas" />}
        tradeoffs={<PendingSection demoName={demo.name} section="Trade-offs" />}
        production={
          <PendingSection
            demoName={demo.name}
            section="Consideraciones para producción"
          />
        }
        relatedConcepts={
          demo.relatedConcepts.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {demo.relatedConcepts.map((concept) => (
                <li
                  key={concept}
                  className="border border-border px-3 py-1 text-sm text-muted-foreground"
                >
                  {concept}
                </li>
              ))}
            </ul>
          )
        }
        references={<PendingSection demoName={demo.name} section="Referencias" />}
      />
    );
  }

  const resolvedSearchParams = await searchParams;
  const initialSeed = parseSeed(
    Array.isArray(resolvedSearchParams.seed)
      ? resolvedSearchParams.seed[0]
      : resolvedSearchParams.seed,
  );
  const initialLearningRate = parseLearningRate(
    Array.isArray(resolvedSearchParams.learningRate)
      ? resolvedSearchParams.learningRate[0]
      : resolvedSearchParams.learningRate,
  );

  return (
    <DemoShell
      demo={demo}
      introduction={
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          La regresión lineal ajusta una línea recta que minimiza el error
          cuadrático medio entre las predicciones y los valores reales de un
          conjunto de puntos. Es uno de los modelos más simples para predecir
          una variable continua a partir de una o varias features.
        </p>
      }
      playground={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <EmptyState
            title="Visualización interactiva pendiente"
            description='Aquí se mostrará un scatter plot editable con la línea de ajuste calculada por el modelo. El layout ya está listo; el algoritmo real se implementará en la Fase 2 del roadmap ("MVP de algoritmos"). Ningún resultado de esta página proviene todavía de un modelo entrenado.'
          />
          <RegressionPlaygroundControls
            initialSeed={initialSeed}
            initialLearningRate={initialLearningRate}
          />
        </div>
      }
      howItWorks={
        <ExplainerBlock title="Descenso de gradiente, paso a paso">
          <p>
            El modelo parte de una pendiente e intercepto iniciales y los
            ajusta iterativamente en la dirección que reduce el error
            cuadrático medio, controlado por el <em>learning rate</em>.
          </p>
          <p>
            En esta fase el control de <code>learningRate</code> ya sincroniza
            su valor con la URL; la simulación numérica del descenso de
            gradiente se añadirá junto al resto del algoritmo.
          </p>
        </ExplainerBlock>
      }
      metrics={
        <MetricsPanel
          title="Métricas de ejemplo (placeholder de layout)"
          metrics={[
            { label: "MSE", value: "—", description: "Pendiente de cálculo real" },
            { label: "R²", value: "—", description: "Pendiente de cálculo real" },
            { label: "Iteraciones", value: "—", description: "Pendiente de cálculo real" },
          ]}
        />
      }
      tradeoffs={
        <ExplainerBlock title="Ventajas y limitaciones">
          <p>
            Es un modelo simple, rápido de entrenar y fácil de interpretar,
            pero asume una relación lineal entre features y target y es
            sensible a outliers.
          </p>
          <p className="flex items-center gap-2">
            La regularización L1/L2 puede mitigar el sobreajuste en presencia
            de muchas features correlacionadas.
            <HelpTooltip
              label="Más sobre regularización"
              text="L1 (Lasso) puede llevar coeficientes a cero; L2 (Ridge) los reduce sin anularlos. Ambas penalizan la magnitud de los coeficientes."
            />
          </p>
        </ExplainerBlock>
      }
      production={
        <ExplainerBlock title="De experimento a servicio">
          <p>
            En un sistema real, este modelo se entrenaría sobre datos
            versionados, se validaría con un conjunto de test independiente y
            se serviría detrás de un contrato de API explícito y versionado.
          </p>
          <p>
            Ver la página <a className="text-accent" href="/engineering">Engineering</a>{" "}
            para el detalle de qué se ejecuta hoy en el navegador y qué
            quedaría mejor en un servicio separado.
          </p>
        </ExplainerBlock>
      }
      relatedConcepts={
        <ul className="flex flex-wrap gap-2">
          {demo.relatedConcepts.map((concept) => (
            <li
              key={concept}
              className="border border-border px-3 py-1 text-sm text-muted-foreground"
            >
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
              href="https://es.wikipedia.org/wiki/Regresi%C3%B3n_lineal"
              target="_blank"
              rel="noopener noreferrer"
            >
              Regresión lineal — referencia general
            </a>
          </li>
        </ul>
      }
    />
  );
}
