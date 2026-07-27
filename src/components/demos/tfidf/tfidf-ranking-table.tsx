"use client";

import { formatNumber } from "@/lib/ml/format";
import type { RankedDocument } from "@/lib/ml/tfidf";

const EXCERPT_LENGTH = 80;

function excerpt(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length === 0) return "(documento vacío)";
  return trimmed.length > EXCERPT_LENGTH ? `${trimmed.slice(0, EXCERPT_LENGTH)}…` : trimmed;
}

interface TfidfRankingTableProps {
  documents: string[];
  ranking: RankedDocument[];
}

/**
 * Ranked documents by similarity to the current query, most similar first —
 * the semantic table the pipeline's final stage needs, not a `ChartFrame`
 * scatter plot: rows are documents, not 2D points, and the interesting value
 * (which terms explain each score) is text, not a coordinate.
 */
export function TfidfRankingTable({ documents, ranking }: TfidfRankingTableProps) {
  if (documents.length === 0) {
    return (
      <p role="status" className="border border-border bg-surface p-3 text-sm text-muted-foreground">
        Sin documentos: añade al menos uno para poder comparar la consulta.
      </p>
    );
  }

  return (
    <div className="max-h-96 overflow-y-auto border border-border">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Documentos ordenados por similitud del coseno descendente respecto a la consulta, con los términos
          compartidos que explican cada puntuación.
        </caption>
        <thead className="sticky top-0 bg-surface-raised">
          <tr>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              #
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              Documento
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              Similitud
            </th>
            <th scope="col" className="px-3 py-2 font-mono text-xs uppercase text-muted-foreground">
              Términos compartidos
            </th>
          </tr>
        </thead>
        <tbody>
          {ranking.map((result, rank) => (
            <tr key={result.index} className={`border-t border-border ${rank === 0 && result.similarity > 0 ? "bg-accent/5" : ""}`}>
              <td className="px-3 py-1.5 font-mono text-xs text-muted-foreground">{rank + 1}</td>
              <td className="px-3 py-1.5 text-xs text-foreground">
                Doc. {result.index + 1}: {excerpt(documents[result.index])}
              </td>
              <td className="px-3 py-1.5 font-mono text-xs font-semibold">{formatNumber(result.similarity, 3)}</td>
              <td className="px-3 py-1.5 text-xs text-muted-foreground">
                {result.sharedTerms.length === 0 ? (
                  "ninguno"
                ) : (
                  <span className="flex flex-wrap gap-1">
                    {result.sharedTerms.map((term) => (
                      <span key={term} className="border border-border-strong px-1.5 py-0.5 font-mono text-foreground">
                        {term}
                      </span>
                    ))}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
