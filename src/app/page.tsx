import Link from "next/link";
import { getFeaturedDemos } from "@/data/demos";
import { DemoCard } from "@/components/ui/demo-card";
import { siteConfig } from "@/lib/site-config";

const cycle = [
  {
    step: "01",
    title: "Explorar",
    description:
      "Recorre el catálogo de demos organizadas por categoría, nivel y modalidad de aprendizaje.",
  },
  {
    step: "02",
    title: "Experimentar",
    description:
      "Modifica hiperparámetros, semillas y datos de entrada, y observa el resultado en tiempo real.",
  },
  {
    step: "03",
    title: "Entender",
    description:
      "Lee cómo funciona cada algoritmo, sus métricas, sus límites y sus consideraciones en producción.",
  },
];

const engineeringHighlights = [
  "TypeScript estricto y una única fuente de datos tipada para el catálogo.",
  "Estado reproducible mediante parámetros de URL, sin depender de almacenamiento local.",
  "Accesibilidad como criterio de aceptación: teclado, foco visible y landmarks semánticos.",
  "Server Components por defecto; el cliente solo se usa en las fronteras interactivas.",
];

export default function HomePage() {
  const featuredDemos = getFeaturedDemos();

  return (
    <div className="flex flex-col">
      <section className="lab-grid border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-20">
          <div className="flex flex-col gap-6">
            <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Showcase interactivo de Machine Learning
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {siteConfig.name}
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {siteConfig.description} Cada demo es interactiva: no son capturas
              de pantalla ni notebooks estáticos, son experimentos que puedes
              tocar.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              href="/demos"
              className="border border-accent bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground"
            >
              Explorar el catálogo
            </Link>
            <Link
              href="/engineering"
              className="border border-border-strong px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent"
            >
              Ver el enfoque de ingeniería
            </Link>
          </div>

          <div
            aria-hidden="true"
            className="mt-4 flex items-end gap-1.5 self-start"
          >
            {[18, 34, 22, 40, 28, 46, 32].map((height, index) => (
              <span
                key={index}
                className="w-3 border border-accent/40 bg-accent/20"
                style={{ height: `${height * 2}px` }}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="mb-10 text-2xl font-semibold tracking-tight text-foreground">
            Un ciclo simple: explorar, experimentar, entender
          </h2>
          <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {cycle.map((item) => (
              <li key={item.step} className="flex flex-col gap-2">
                <span className="font-mono text-sm text-accent">{item.step}</span>
                <h3 className="text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Demos destacadas
            </h2>
            <Link href="/demos" className="text-sm font-medium text-accent">
              Ver catálogo completo →
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDemos.map((demo) => (
              <DemoCard key={demo.slug} demo={demo} />
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="mb-6 text-2xl font-semibold tracking-tight text-foreground">
            Ingeniería visible
          </h2>
          <p className="mb-8 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Este proyecto es también un ejercicio de ingeniería de software.
            Algunas decisiones ya están en marcha desde esta primera fase:
          </p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {engineeringHighlights.map((highlight) => (
              <li
                key={highlight}
                className="border border-border bg-surface p-4 text-sm leading-relaxed text-muted-foreground"
              >
                {highlight}
              </li>
            ))}
          </ul>
          <Link
            href="/engineering"
            className="mt-6 inline-block text-sm font-medium text-accent"
          >
            Leer la página de Engineering →
          </Link>
        </div>
      </section>

      <section>
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-16 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-base text-muted-foreground">
            ¿Quieres ver el código y las decisiones detrás de este proyecto?
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/demos"
              className="border border-accent bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground"
            >
              Ir al catálogo
            </Link>
            <a
              href={siteConfig.repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-border-strong px-5 py-2.5 text-sm font-medium text-foreground hover:border-accent"
            >
              Ver repositorio (placeholder)
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
