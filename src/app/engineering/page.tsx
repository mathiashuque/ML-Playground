import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering",
  description: "Arquitectura, decisiones técnicas y límites actuales de ML Playground.",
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
          Esta página describe el código que existe hoy y separa sus límites de
          la evolución futura en <code>PROJECT_IDEAS.md</code>.
        </p>
      </header>

      <Section title="Arquitectura actual">
        <p>
          La aplicación es un proyecto Next.js App Router con TypeScript y
          Tailwind CSS 4. Las rutas usan Server Components por defecto; filtros,
          controles, reproducción y edición son límites cliente explícitos.
        </p>
        <p>
          <code>src/data/demos.ts</code> describe el catálogo. Las experiencias
          disponibles se conectan por slug en{" "}
          <code>src/components/demos/registry.tsx</code>: una demo no puede
          marcarse disponible sin una página real registrada.
        </p>
        <p>
          La matemática y los datasets puros viven en <code>src/lib/ml/</code>,
          los schemas reproducibles en <code>src/lib/params/</code>, los
          cálculos visuales en <code>src/lib/viz/</code> y la presentación SVG
          compartida en <code>src/components/viz/</code>.
        </p>
      </Section>

      <Section title="Qué se ejecuta en el navegador">
        <p>
          Los filtros y la regresión lineal se ejecutan en el cliente. Regresión
          calcula OLS y permite recorrer descenso de gradiente hasta
          convergencia, divergencia o el límite de 500 pasos. Sus métricas usan
          todo el dataset visible.
        </p>
        <p>
          El servidor parsea la URL y genera una sola vez el dataset sintético
          inicial. Esto evita diferencias de hidratación entre motores
          JavaScript sin mover el entrenamiento a un backend.
        </p>
      </Section>

      <Section title="Cuándo tendría sentido un servicio Python">
        <p>
          Un servicio separado tendría sentido para modelos pesados, inferencia
          ligada al ecosistema Python, procesamiento de documentos,
          almacenamiento de experimentos o colas. Las demos educativas pequeñas
          están diseñadas para navegador; hoy solo regresión está disponible.
        </p>
      </Section>

      <Section title="Visualización y accesibilidad">
        <p>
          SVG mantiene nítidos y comprobables los gráficos pequeños. Cada uno
          incluye título y resumen textual visible; las series combinan color,
          forma y leyenda. Los dominios neutralizan valores no finitos antes de
          producir coordenadas.
        </p>
        <p>
          La tabla permite editar todos los puntos con teclado y usa la misma
          precisión de dos decimales que recibe el modelo. La reproducción
          automática respeta <code>prefers-reduced-motion</code>.
        </p>
      </Section>

      <Section title="Testing y CI">
        <p>
          Vitest cubre algoritmos, datasets, escalas y schemas; React Testing
          Library cubre catálogo, registry, edición, estados, timers y movimiento
          reducido. Playwright queda para una fase E2E posterior.
        </p>
        <p>
          CI ejecuta auditoría de dependencias, lint, typecheck, tests y build de
          producción.
        </p>
      </Section>

      <Section title="Reproducibilidad mediante URL">
        <p>
          Regresión sincroniza <code>seed</code>, <code>pointCount</code>,{" "}
          <code>noise</code>, <code>outliers</code> y{" "}
          <code>learningRate</code>. Los <code>searchParams</code> asíncronos se
          leen en el servidor y el cliente usa <code>history.replaceState</code>
          preservando claves ajenas.
        </p>
        <p>
          Las ediciones manuales son session-only y la interfaz lo aclara junto
          al enlace. ADR 0001 describe el patrón y ADR 0004 el alcance de
          serialización.
        </p>
      </Section>

      <Section title="Límites actuales">
        <ul className="list-inside list-disc space-y-1">
          <li>Solo regresión lineal está disponible; KNN y las demás demos siguen planificadas.</li>
          <li>Los algoritmos son implementaciones educativas para datasets pequeños.</li>
          <li>SVG deberá reevaluarse si una experiencia futura requiere miles de marcas.</li>
          <li>Los filtros del catálogo permanecen como estado local.</li>
          <li>No hay backend propio más allá de <code>/api/health</code>.</li>
        </ul>
      </Section>
    </div>
  );
}
