import type { Metadata } from "next";
import Link from "next/link";
import { demosForTerm, glossary } from "@/data/glossary";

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
          demos. Cada término enlaza de vuelta a las demos donde aparece.
        </p>
      </header>

      <dl className="flex flex-col gap-8">
        {glossary.map((entry) => (
          <div key={entry.slug} id={entry.slug} className="scroll-mt-20 border-b border-border pb-6">
            <dt className="text-lg font-semibold tracking-tight text-foreground">{entry.term}</dt>
            <dd className="mt-2 flex flex-col gap-3">
              <p className="text-sm leading-relaxed text-muted-foreground">{entry.definition}</p>
              <ul className="flex flex-wrap gap-2">
                {demosForTerm(entry.term).map((demo) => (
                  <li key={demo.slug}>
                    <Link
                      href={`/demos/${demo.slug}`}
                      className="block border border-border px-3 py-1 text-xs text-muted-foreground hover:border-accent hover:text-foreground"
                    >
                      {demo.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
