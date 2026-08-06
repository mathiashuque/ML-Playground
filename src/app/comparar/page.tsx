import type { Metadata } from "next";
import { parseCompareParams } from "@/lib/params/compare-params";
import { buildCompareDataset } from "@/lib/ml/compare-dataset";
import { ComparePlayground } from "@/components/demos/compare/compare-playground";

export const metadata: Metadata = {
  title: "Comparar algoritmos",
  description: "Compara KNN y el árbol de decisión sobre el mismo dataset sintético, lado a lado.",
};

interface ComparePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const resolvedSearchParams = await searchParams;
  const urlSearchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(resolvedSearchParams)) {
    if (value === undefined) continue;
    urlSearchParams.set(key, Array.isArray(value) ? value[0] : value);
  }

  const initialParams = parseCompareParams(urlSearchParams);
  const initialTraining = buildCompareDataset(initialParams);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-8 flex flex-col gap-3 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Modo comparación
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          KNN vs. árbol de decisión
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Un solo dataset sintético 2D alimenta a ambos algoritmos, con el mismo <code>seed</code> — la
          diferencia entre las dos fronteras de decisión es el algoritmo, no los datos. Por ahora este es el
          único par disponible: ambos son clasificadores supervisados sobre la misma forma de dataset;
          K-Means (no supervisado) queda para una fase posterior — ver ADR 0014.
        </p>
      </header>

      <ComparePlayground initialParams={initialParams} initialTraining={initialTraining} />
    </div>
  );
}
