import type { Metadata } from "next";
import { demos } from "@/data/demos";
import { CatalogClient } from "@/components/demos/catalog-client";

const title = "Catálogo de demos";
const description =
  "Explora el catálogo de demos de ML Playground filtrando por categoría y nivel de dificultad.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/demos",
  },
  openGraph: {
    title,
    description,
    url: "/demos",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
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
          real y se añadirán en fases posteriores.
        </p>
      </header>

      <CatalogClient demos={demos} />
    </div>
  );
}
