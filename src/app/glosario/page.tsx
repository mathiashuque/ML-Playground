import type { Metadata } from "next";
import { glossary } from "@/data/glossary";
import { demos } from "@/data/demos";
import { fundamentals } from "@/data/fundamentals";
import { GlossaryClient } from "@/components/glossary/glossary-client";

const title = "Glosario";
const description =
  "Definiciones breves de los conceptos que aparecen en las demos de ML Playground.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/glosario",
  },
  openGraph: {
    title,
    description,
    url: "/glosario",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <header className="mb-8 flex flex-col gap-3 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
          Referencia
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Glosario</h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Una entrada por cada concepto listado en «Conceptos relacionados» a través de las demos
          y la sección de fundamentos. Busca por término o filtra por contenido; cada término
          enlaza de vuelta al lugar donde aparece.
        </p>
      </header>

      <GlossaryClient entries={glossary} demos={[...demos, fundamentals]} />
    </div>
  );
}
