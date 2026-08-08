import type { Metadata } from "next";
import { glossary } from "@/data/glossary";
import { demos } from "@/data/demos";
import { GlossaryClient } from "@/components/glossary/glossary-client";

export const metadata: Metadata = {
  title: "Glosario",
  description: "Definiciones breves de los conceptos que aparecen en las demos de ML Playground.",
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
          Una entrada por cada concepto listado en «Conceptos relacionados» a través de las seis
          demos. Busca por término o filtra por algoritmo; cada término enlaza de vuelta a las
          demos donde aparece.
        </p>
      </header>

      <GlossaryClient entries={glossary} demos={demos} />
    </div>
  );
}
