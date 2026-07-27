import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering",
  description:
    "Arquitectura, decisiones técnicas y simplificaciones de la Fase 1 de ML Playground.",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 border-t border-border py-10">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function EngineeringPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <header className="flex flex-col gap-3 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Ingeniería
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Engineering
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Esta página documenta únicamente lo que existe hoy en el
          repositorio, más lo que está explícitamente marcado como evolución
          futura del roadmap descrito en <code>PROJECT_IDEAS.md</code>.
        </p>
      </header>

      <Section title="Visión arquitectónica actual">
        <p>
          La aplicación es un único proyecto Next.js (App Router) con
          TypeScript y Tailwind CSS 4. Las rutas de contenido usan Server
          Components por defecto; los límites interactivos —filtros del
          catálogo, controles de la demo y navegación móvil— están marcados
          explícitamente como Client Components.
        </p>
        <p>
          El catálogo de demos (<code>src/data/demos.ts</code>) es la única
          fuente de datos tipada: tanto la portada como el catálogo y las
          páginas de detalle se generan a partir de ella, sin markup
          duplicado.
        </p>
      </Section>

      <Section title="Qué se ejecuta en el navegador">
        <p>
          En esta fase, todo lo interactivo corre en el cliente: los filtros
          del catálogo, los controles de hiperparámetros de la demo de
          muestra y la sincronización de esos valores con la URL. No existe
          todavía ningún algoritmo de Machine Learning real ejecutándose ni en
          cliente ni en servidor.
        </p>
      </Section>

      <Section title="Cuándo tendría sentido un servicio Python">
        <p>
          Según <code>PROJECT_IDEAS.md</code>, un servicio separado en Python
          (por ejemplo con FastAPI) tendría sentido cuando existan modelos más
          pesados, inferencia dependiente del ecosistema de Python,
          procesamiento de documentos, almacenamiento de experimentos o colas
          de trabajo. Las demos pequeñas del MVP (regresión lineal, KNN,
          árbol de decisión, K-Means, TF-IDF) están pensadas para ejecutarse
          completamente en el navegador.
        </p>
      </Section>

      <Section title="Estrategia de testing">
        <p>
          Se usa Vitest junto a React Testing Library para tests unitarios de
          la lógica pura (filtros del catálogo, parsing/serialización de los
          parámetros de URL) y para un test de interacción del flujo crítico
          del catálogo. Se optó por Vitest en lugar de Playwright para esta
          fase porque cubre unit e interaction testing con una única
          herramienta ligera; Playwright (E2E multi-navegador) es un
          candidato natural para fases posteriores cuando existan flujos de
          usuario más largos que justifiquen ese coste.
        </p>
        <p>
          El pipeline de CI ejecuta auditoría de dependencias, lint,
          typecheck, tests y build de producción en cada pull request y push.
        </p>
      </Section>

      <Section title="Reproducibilidad mediante URL">
        <p>
          La demo de muestra de regresión lineal sincroniza dos parámetros —
          <code>seed</code> y <code>learningRate</code>— con la URL. Se leen en
          el servidor a partir de <code>searchParams</code> para el render
          inicial (evitando parpadeos de hidratación) y se reescriben en el
          cliente con <code>history.replaceState</code> en cada cambio, sin
          disparar una navegación completa. Los valores ausentes o inválidos
          caen a defaults seguros en lugar de lanzar errores. El detalle de
          esta decisión está en{" "}
          <code>docs/decisions/0001-reproducible-url-state.md</code>.
        </p>
      </Section>

      <Section title="Simplificaciones de esta fase">
        <ul className="list-inside list-disc space-y-1">
          <li>Solo una demo (regresión lineal) tiene una página estructural completa; el resto figura como planificada.</li>
          <li>Ningún algoritmo de ML real está implementado todavía: las métricas y visualizaciones son placeholders explícitos.</li>
          <li>Los filtros del catálogo son estado local del cliente y no se sincronizan con la URL; solo los parámetros de la demo de muestra lo hacen.</li>
          <li>No existe backend propio más allá del endpoint de salud (<code>/api/health</code>), que no se ha modificado en esta fase.</li>
        </ul>
      </Section>
    </div>
  );
}
