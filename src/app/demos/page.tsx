import type { Metadata } from "next";
import { demos } from "@/data/demos";
import { CatalogClient } from "@/components/demos/catalog-client";

export const metadata: Metadata = {
  title: "Catálogo de demos",
  description:
    "Explora el catálogo de demos de ML Playground filtrando por categoría y nivel de dificultad.",
};

export default function DemosCatalogPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <header className="mb-8 flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Catálogo de demos
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Filtra por categoría y nivel para encontrar la demo adecuada. Cada
          demo disponible ejecuta un algoritmo de ML real en el navegador,
          con su propio playground interactivo. Las demos marcadas como
          planificadas o próximamente todavía no implementan un algoritmo
          real y se añadirán en fases posteriores.{" "}
          <a className="text-accent" href="/comparar">
            ¿Quieres ver dos algoritmos lado a lado sobre el mismo dataset? Prueba el modo comparación.
          </a>
        </p>
      </header>

      <CatalogClient demos={demos} />
    </div>
  );
}
