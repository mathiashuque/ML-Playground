import Link from "next/link";
import { difficultyLabels } from "@/data/taxonomy";
import { learningPath } from "@/data/learning-path";

export function LearningPathNavigation({ currentSlug }: { currentSlug: string }) {
  const currentIndex = learningPath.findIndex((step) => step.demo.slug === currentSlug);

  if (currentIndex === -1) return null;

  const previous = learningPath[currentIndex - 1];
  const next = learningPath[currentIndex + 1];
  const currentStep = currentIndex + 1;

  return (
    <nav aria-label="Recorrido de aprendizaje" className="border-t border-border py-10">
      <div className="overflow-hidden rounded-sm border border-border bg-surface">
        <div className="border-b border-border bg-background px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] font-semibold tracking-wide text-accent uppercase">
              Recorrido recomendado
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              {currentStep} / {learningPath.length}
            </p>
          </div>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {learningPath.map((step, index) => (
              <span
                key={step.demo.slug}
                className={`h-1 flex-1 rounded-full ${index <= currentIndex ? "bg-accent" : "bg-border"}`}
              />
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {next ? (
            <>
              <p className="text-xs font-medium text-muted-foreground">Siguiente paso</p>
              <div className="mt-1 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">{next.demo.name}</h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {next.demo.shortDescription}
                  </p>
                  <p className="mt-3 font-mono text-[11px] tracking-wide text-accent uppercase">
                    {difficultyLabels[next.demo.difficulty]}
                  </p>
                </div>
                <Link
                  href={next.href}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90"
                >
                  Ir a {next.demo.name}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Recorrido completado</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                  Ya recorriste todos los algoritmos
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Puedes volver al catálogo para repetir una demo, comparar modelos o explorar por categoría.
                </p>
              </div>
              <Link
                href="/demos"
                className="inline-flex shrink-0 items-center justify-center rounded-sm bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90"
              >
                Volver al catálogo
              </Link>
            </div>
          )}

          {previous && (
            <Link
              href={previous.href}
              className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent"
            >
              <span aria-hidden="true">←</span>
              Volver a {previous.demo.name}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

