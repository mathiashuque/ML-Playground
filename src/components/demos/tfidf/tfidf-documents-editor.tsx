"use client";

import { useRef } from "react";
import { MAX_DOCUMENTS, MAX_DOCUMENT_LENGTH, MIN_DOCUMENTS } from "@/lib/ml/tfidf";
import type { Locale } from "@/i18n/config";
import { getTfidfContent } from "./content";

interface TfidfDocumentsEditorProps {
  documents: string[];
  /** Live update on every keystroke — does not record an undo step. */
  onChange: (documents: string[]) => void;
  /** Confirms the pending live edit as one undo step (call on blur). */
  onCommit: () => void;
  /** Applies and records an atomic change (add/remove a document) as one undo step. */
  onCommittedChange: (documents: string[]) => void;
  lang: Locale;
}

/**
 * Editable list of short documents. A list of cards rather than a table:
 * each document is a paragraph of free text, and a table row per document
 * would force either a tiny unreadable textarea or an unusably wide table on
 * mobile — the table treatment is reserved for the TF-IDF term/ranking
 * output (`TfidfTermsTable`, `TfidfRankingTable`), which is genuinely
 * tabular data.
 */
export function TfidfDocumentsEditor({ documents, onChange, onCommit, onCommittedChange, lang }: TfidfDocumentsEditorProps) {
  const content = getTfidfContent(lang);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const lastAddedRef = useRef<HTMLTextAreaElement>(null);

  function updateDocument(index: number, text: string) {
    onChange(documents.map((doc, i) => (i === index ? text : doc)));
  }

  function removeDocument(index: number) {
    if (documents.length <= MIN_DOCUMENTS) return;
    onCommittedChange(documents.filter((_, i) => i !== index));
    addButtonRef.current?.focus();
  }

  function addDocument() {
    if (documents.length >= MAX_DOCUMENTS) return;
    onCommittedChange([...documents, ""]);
    requestAnimationFrame(() => lastAddedRef.current?.focus());
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        {content.documentCountLabel(documents.length, MAX_DOCUMENTS)}
      </p>
      <ul className="flex flex-col gap-3">
        {documents.map((text, index) => {
          const overLimit = text.length > MAX_DOCUMENT_LENGTH;
          return (
            <li key={index} className="flex flex-col gap-1 border border-border bg-surface p-3">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`tfidf-doc-${index}`} className="text-sm font-medium text-foreground">
                  {content.documentLabel(index + 1)}
                </label>
                <button
                  type="button"
                  onClick={() => removeDocument(index)}
                  disabled={documents.length <= MIN_DOCUMENTS}
                  aria-label={content.removeDocumentLabel(index + 1)}
                  className="border border-border-strong px-2 py-1 text-xs text-foreground hover:border-danger hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {content.removeButton}
                </button>
              </div>
              <textarea
                id={`tfidf-doc-${index}`}
                ref={index === documents.length - 1 ? lastAddedRef : undefined}
                value={text}
                maxLength={MAX_DOCUMENT_LENGTH}
                rows={2}
                aria-describedby={`tfidf-doc-${index}-count`}
                aria-invalid={overLimit || undefined}
                onChange={(event) => updateDocument(index, event.target.value)}
                onBlur={onCommit}
                className="w-full resize-y border border-border-strong bg-surface px-3 py-2 text-sm text-foreground"
              />
              <p id={`tfidf-doc-${index}-count`} className="text-right font-mono text-xs text-muted-foreground">
                {content.characterCountLabel(text.length, MAX_DOCUMENT_LENGTH)}
              </p>
            </li>
          );
        })}
      </ul>
      <button
        ref={addButtonRef}
        type="button"
        onClick={addDocument}
        disabled={documents.length >= MAX_DOCUMENTS}
        className="self-start border border-border-strong px-3 py-1.5 text-sm text-foreground hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        {content.addDocumentButton}
      </button>
      {documents.length >= MAX_DOCUMENTS && (
        <p className="text-xs text-muted-foreground">{content.documentLimitReached}</p>
      )}
      {documents.length <= MIN_DOCUMENTS && (
        <p className="text-xs text-muted-foreground">{content.atLeastOneDocument}</p>
      )}
    </div>
  );
}
