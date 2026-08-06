"use client";

import { useMemo, useState } from "react";
import { MetricsPanel } from "@/components/ui/metrics-panel";
import { UndoButton } from "@/components/ui/undo-button";
import { useUndoableState } from "@/lib/hooks/use-undoable-state";
import { useUndoShortcut } from "@/lib/hooks/use-undo-shortcut";
import { buildCorpus, rankDocuments, termWeights, tokenize, vectorizeQuery } from "@/lib/ml/tfidf";
import { EXAMPLE_IDS, TFIDF_EXAMPLES, type ExampleId } from "@/lib/ml/tfidf-examples";
import { formatNumber } from "@/lib/ml/format";
import { QUERY_MAX_LENGTH, serializeTfidfParams, type TfidfParams } from "@/lib/params/tfidf-params";
import { ExportCsvButton } from "@/components/ui/export-csv-button";
import { TfidfDocumentsEditor } from "./tfidf-documents-editor";
import { TfidfTermsTable } from "./tfidf-terms-table";
import { TfidfRankingTable } from "./tfidf-ranking-table";

interface TfidfPlaygroundProps {
  initialParams: TfidfParams;
  initialDocuments: string[];
}

export function TfidfPlayground({ initialParams, initialDocuments }: TfidfPlaygroundProps) {
  const [params, setParams] = useState(initialParams);
  const documentsUndo = useUndoableState<string[]>(initialDocuments);
  const documents = documentsUndo.state;
  const [announcement, setAnnouncement] = useState("");

  function handleUndoDocuments() {
    if (!documentsUndo.canUndo) return;
    documentsUndo.undo();
    setAnnouncement("Última edición de documentos deshecha.");
  }

  useUndoShortcut(handleUndoDocuments);

  const corpus = useMemo(() => buildCorpus(documents), [documents]);
  const queryVector = useMemo(() => vectorizeQuery(params.query, corpus), [params.query, corpus]);
  const ranking = useMemo(() => rankDocuments(queryVector, corpus), [queryVector, corpus]);
  const queryTermRows = useMemo(() => termWeights(queryVector, corpus), [queryVector, corpus]);

  function updateUrl(next: Partial<TfidfParams>) {
    const query = serializeTfidfParams(new URLSearchParams(window.location.search), next);
    window.history.replaceState(null, "", query);
  }

  function handleQueryChange(value: string) {
    const next = { ...params, query: value };
    setParams(next);
    updateUrl({ query: value });
  }

  function loadExample(id: ExampleId, message: string) {
    const example = TFIDF_EXAMPLES[id];
    const next = { example: id, query: example.query };
    setParams(next);
    documentsUndo.reset([...example.documents]);
    updateUrl(next);
    setAnnouncement(message);
  }

  function handleLoadExample(id: ExampleId) {
    loadExample(id, `Ejemplo cargado: ${TFIDF_EXAMPLES[id].label}.`);
  }

  function handleResetExample() {
    loadExample(params.example, "Ejemplo restablecido a su consulta y documentos originales.");
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setAnnouncement("Enlace copiado al portapapeles.");
    } catch {
      setAnnouncement("No se pudo copiar el enlace. Cópialo manualmente desde la barra de direcciones.");
    }
  }

  const queryTokens = tokenize(params.query);
  const currentExample = TFIDF_EXAMPLES[params.example];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 border border-border bg-surface p-4">
          <label htmlFor="tfidf-query" className="text-sm font-medium text-foreground">
            Consulta
          </label>
          <textarea
            id="tfidf-query"
            value={params.query}
            maxLength={QUERY_MAX_LENGTH}
            rows={2}
            aria-describedby="tfidf-query-help"
            onChange={(event) => handleQueryChange(event.target.value)}
            className="w-full resize-y border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
          />
          <p id="tfidf-query-help" className="text-xs text-muted-foreground">
            {params.query.length} / {QUERY_MAX_LENGTH} caracteres. La consulta se guarda en la URL para que el
            enlace sea compartible: no escribas información sensible aquí.
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {queryTokens.length === 0 ? (
              <span className="text-xs text-muted-foreground">
                Sin tokens: la consulta está vacía o solo tiene puntuación.
              </span>
            ) : (
              queryTokens.map((token, index) => (
                <span
                  key={`${token}-${index}`}
                  className="border border-border-strong px-1.5 py-0.5 font-mono text-xs text-foreground"
                >
                  {token}
                </span>
              ))
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Vector de la consulta (TF, IDF y peso por término)
          </h3>
          <TfidfTermsTable
            caption="Términos de la consulta con su conteo, TF, IDF y peso TF-IDF, ordenados de mayor a menor peso."
            rows={queryTermRows}
            emptyMessage="La consulta no tiene términos que existan en el vocabulario del corpus."
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Ranking por similitud del coseno
            </h3>
            <ExportCsvButton
              filename={`tfidf-ranking-${params.example}-${new Date().toISOString().slice(0, 10)}.csv`}
              headers={["posicion", "documento", "similitud", "terminos_compartidos"]}
              rows={ranking.map((result, index) => [
                index + 1,
                documents[result.index],
                result.similarity,
                result.sharedTerms.join(" "),
              ])}
            />
          </div>
          <TfidfRankingTable documents={documents} ranking={ranking} />
        </div>

        <MetricsPanel
          title="Resumen del corpus"
          metrics={[
            { label: "Documentos", value: String(documents.length) },
            { label: "Tamaño del vocabulario", value: String(corpus.vocabulary.length) },
            {
              label: "Similitud máxima",
              value: ranking.length > 0 ? formatNumber(ranking[0].similarity, 3) : "—",
              description: ranking.length > 0 ? `Documento ${ranking[0].index + 1}.` : undefined,
            },
          ]}
        />

        <div>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Vocabulario ({corpus.vocabulary.length} términos)
          </h3>
          {corpus.vocabulary.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Vocabulario vacío: ningún documento tiene tokens reconocibles.
            </p>
          ) : (
            <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto border border-border p-3">
              {corpus.vocabulary.map((term) => (
                <span key={term} className="border border-border-strong px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                  {term}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="mb-2 font-mono text-xs uppercase tracking-wide text-muted-foreground">
            Texto, tokens y pesos por documento
          </h3>
          <ul className="flex flex-col gap-2">
            {documents.map((text, index) => (
              <li key={index}>
                <details className="border border-border bg-surface p-3">
                  <summary className="cursor-pointer text-sm font-medium text-foreground">
                    Documento {index + 1}
                  </summary>
                  <div className="mt-3 flex flex-col gap-3">
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {text.trim().length === 0 ? "(documento vacío)" : text}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {corpus.documents[index].tokens.length === 0 ? (
                        <span className="text-xs text-muted-foreground">
                          Sin tokens: el texto está vacío o solo tiene puntuación.
                        </span>
                      ) : (
                        corpus.documents[index].tokens.map((token, tokenIndex) => (
                          <span
                            key={`${token}-${tokenIndex}`}
                            className="border border-border-strong px-1.5 py-0.5 font-mono text-xs text-foreground"
                          >
                            {token}
                          </span>
                        ))
                      )}
                    </div>
                    <TfidfTermsTable
                      caption={`Términos del documento ${index + 1} con su conteo, TF, IDF y peso TF-IDF.`}
                      rows={termWeights(corpus.documents[index], corpus)}
                      emptyMessage="Este documento no aporta ningún término al vocabulario."
                    />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col gap-6 border border-border bg-surface p-5">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">Ejemplos en español</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Cada ejemplo reemplaza la consulta y los documentos actuales por una colección completa y su consulta
            de partida.
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {EXAMPLE_IDS.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => handleLoadExample(id)}
                  aria-pressed={params.example === id}
                  className={`w-full border px-3 py-2 text-left text-xs hover:border-accent ${
                    params.example === id ? "border-accent bg-accent/5" : "border-border-strong"
                  }`}
                >
                  <span className="block font-medium text-foreground">{TFIDF_EXAMPLES[id].label}</span>
                  <span className="mt-0.5 block text-muted-foreground">{TFIDF_EXAMPLES[id].description}</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={handleResetExample}
            className="mt-3 w-full border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent"
          >
            Restablecer ejemplo actual ({currentExample.label})
          </button>
        </div>

        <div className="border-t border-border pt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Editar documentos
            </h3>
            <UndoButton onUndo={handleUndoDocuments} canUndo={documentsUndo.canUndo} />
          </div>
          <TfidfDocumentsEditor
            documents={documents}
            onChange={documentsUndo.setLive}
            onCommit={documentsUndo.commit}
            onCommittedChange={documentsUndo.setCommitted}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            Atajo: Ctrl/Cmd+Z deshace la última edición confirmada (si el foco no está en un campo de texto).
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyLink}
          className="border border-accent bg-accent px-3 py-1.5 text-sm text-accent-foreground"
        >
          Copiar enlace compartible
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          El enlace reproduce el ejemplo elegido y la consulta actual. Los documentos añadidos, editados o
          eliminados manualmente solo duran en esta sesión: abrir el enlace vuelve a cargar los documentos
          originales del ejemplo. No incluyas texto sensible en la consulta: viaja en la URL.
        </p>

        <p aria-live="polite" className="text-xs text-muted-foreground">
          {announcement}
        </p>
      </div>
    </div>
  );
}
