import Link from "next/link";
import { getFeaturedDemos } from "@/data/demos";
import { DemoCard } from "@/components/ui/demo-card";
import { siteConfig } from "@/lib/site-config";
import { HoverLift, MountReveal, Reveal, RevealListItem } from "@/components/motion/reveal";
import { IntroBarChart } from "@/components/motion/intro-bar-chart";
import { ScrollSnapSections } from "@/components/motion/scroll-snap-sections";

const sectionClass = "min-h-dvh flex flex-col justify-center snap-start";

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

export default function HomePage() {
  const featuredDemos = getFeaturedDemos();

  return (
    <div className="flex flex-col">
      <ScrollSnapSections />
      <section data-snap-section className={`lab-grid ${sectionClass}`}>
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-6">
          <div className="flex flex-col gap-6">
            <MountReveal>
              <p className="font-mono text-sm uppercase tracking-wide text-muted-foreground">
                Showcase interactivo de Machine Learning
              </p>
            </MountReveal>
            <MountReveal delay={0.08}>
              <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
                {siteConfig.name}
              </h1>
            </MountReveal>
            <MountReveal delay={0.16}>
              <p className="max-w-2xl text-xl leading-relaxed text-muted-foreground">
                {siteConfig.description} Cada demo es interactiva: no son capturas
                de pantalla ni notebooks estáticos, son experimentos que puedes
                tocar.
              </p>
            </MountReveal>
          </div>

          <MountReveal delay={0.4} className="flex flex-wrap gap-4">
            <HoverLift>
              <Link
                href="/demos"
                className="block border border-accent bg-accent px-6 py-3 text-base font-medium text-accent-foreground"
              >
                Explorar el catálogo
              </Link>
            </HoverLift>
          </MountReveal>

          <IntroBarChart heights={[18, 34, 22, 40, 28, 46, 32]} />
        </div>
      </section>

      <section data-snap-section className={`section-glow ${sectionClass}`}>
        <div className="mx-auto max-w-6xl px-6 py-6">
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground">
            Un ciclo simple: explorar, experimentar, entender
          </h2>
          <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            No hay una única forma correcta de aprender un algoritmo. Este
            sitio propone un recorrido de ida y vuelta entre la teoría y la
            práctica, pensado para que cada concepto quede anclado a algo que
            tocaste con tus propias manos.
          </p>
          <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {cycle.map((item, index) => (
              <RevealListItem
                key={item.step}
                delay={index * 0.16}
                className="flex flex-col gap-2"
              >
                <span className="font-mono text-base text-accent">{item.step}</span>
                <h3 className="text-xl font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="text-base leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </RevealListItem>
            ))}
          </ol>
        </div>
      </section>

      <section data-snap-section className={`section-glow ${sectionClass}`}>
        <div className="mx-auto max-w-6xl px-6 py-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              Demos destacadas
            </h2>
            <Link href="/demos" className="text-base font-medium text-accent">
              Ver catálogo completo →
            </Link>
          </div>
          <Reveal className="mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            <p>
              Una selección de demos representativas del catálogo: aprendizaje
              supervisado, no supervisado y procesamiento de texto, todas
              ejecutándose por completo en el navegador.
            </p>
          </Reveal>
          <Reveal>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredDemos.map((demo) => (
                <DemoCard key={demo.slug} demo={demo} />
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
