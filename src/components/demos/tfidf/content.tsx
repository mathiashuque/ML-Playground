import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";

interface TermCard {
  term: ReactNode;
  formula?: string;
  body: ReactNode;
}

interface TfidfContent {
  algorithmSummary: { what: string; useCase: string };
  intro: ReactNode;
  section1Title: string;
  tokenization: TermCard;
  tokenizationTooltipLabel: string;
  tokenizationTooltipText: string;
  tf: TermCard;
  idf: TermCard;
  cosineSimilarity: TermCard;
  intentionalNote: { label: string; body: ReactNode };
  section2Title: string;
  queryVector: TermCard;
  rankingAndSharedTerms: TermCard;
  section3Title: string;
  exactWordsOnly: TermCard;
  noEmbeddings: TermCard;
  transparencyTradeoff: TermCard;
  wikipediaLink: string;
  scikitLearnLink: string;
  irBookLink: string;

  queryLabel: string;
  queryHelp: (chars: number, max: number) => string;
  noTokensQuery: string;
  queryVectorHeading: string;
  queryTermsCaption: string;
  queryTermsEmpty: string;
  rankingHeading: string;
  csvFilename: (example: string, date: string) => string;
  csvHeaders: string[];
  corpusSummaryTitle: string;
  metricLabels: { documents: string; vocabularySize: string; maxSimilarity: string };
  maxSimilarityDescription: (documentNumber: number) => string;
  vocabularyHeading: (count: number) => string;
  vocabularyEmpty: string;
  documentsHeading: string;
  documentLabel: (index: number) => string;
  documentTermsCaption: (index: number) => string;
  documentTermsEmpty: string;
  emptyDocumentPlaceholder: string;
  noTokensDocument: string;
  examplesHeading: string;
  examplesBody: string;
  loadedExampleAnnouncement: (label: string) => string;
  resetExampleAnnouncement: string;
  resetExampleButton: (label: string) => string;
  editDocumentsHeading: string;
  undoDocumentsAnnouncement: string;
  undoShortcutHelp: string;

  documentCountLabel: (count: number, max: number) => string;
  removeDocumentLabel: (index: number) => string;
  removeButton: string;
  characterCountLabel: (length: number, max: number) => string;
  addDocumentButton: string;
  documentLimitReached: string;
  atLeastOneDocument: string;

  emptyDocumentExcerpt: string;
  noDocumentsMessage: string;
  rankingTableCaption: string;
  columnHeaders: {
    rank: string;
    document: string;
    similarity: string;
    sharedTerms: string;
  };
  docPrefix: (index: number) => string;
  noSharedTerms: string;

  termsColumnHeaders: {
    term: string;
    count: string;
    tf: string;
    idf: string;
    weight: string;
  };
  showLess: string;
  showMore: (count: number) => string;
}

const es: TfidfContent = {
  algorithmSummary: {
    what: "Convierte cada texto en una lista de números que le da más peso a las palabras frecuentes en ese texto pero raras en el resto de los documentos.",
    useCase:
      "Comparar o buscar documentos por similitud de contenido (buscadores, deduplicación, recomendaciones de artículos) sin necesitar un modelo de lenguaje entrenado.",
  },
  intro: (
    <>
      Representa cada texto como un vector de pesos por palabra y compara vectores por similitud
      del coseno. Pipeline <strong>léxico, determinista</strong>, sin modelos ni embeddings.
    </>
  ),
  section1Title: "Tokenización, TF, IDF y similitud",
  tokenization: {
    term: "Tokenización",
    body: "Normaliza (Unicode NFC, minúsculas) y extrae secuencias de letras y números.",
  },
  tokenizationTooltipLabel: "Por qué NFC antes de tokenizar",
  tokenizationTooltipText:
    "Un acento puede representarse como un carácter compuesto o como letra + acento combinante. Normalizar a NFC los unifica antes de tokenizar, para que 'árbol' tokenice igual sin importar cómo se escribió.",
  tf: {
    term: "TF",
    formula: "conteo / tokens del documento",
    body: "Qué proporción del documento es esa palabra.",
  },
  idf: {
    term: "IDF",
    formula: "ln((1+N) / (1+df)) + 1",
    body: "Cuán rara es la palabra en el corpus. Nunca llega a 0 ni a infinito.",
  },
  cosineSimilarity: {
    term: "Similitud del coseno",
    formula: "TF-IDF · TF-IDF / (‖a‖ ‖b‖)",
    body: "Ángulo entre vectores: 1 si son iguales, 0 si no comparten términos.",
  },
  intentionalNote: {
    label: "Intencional",
    body: (
      <>
        No hay stemming, lematización ni stopwords: cada token cuenta como se escribió (ver
        «Coincidencia léxica frente a significado»).
      </>
    ),
  },
  section2Title: "Qué muestra cada tabla",
  queryVector: {
    term: "Vector de la consulta",
    body: "Términos de la consulta presentes en el vocabulario, con conteo, TF, IDF y peso.",
  },
  rankingAndSharedTerms: {
    term: "Ranking y términos compartidos",
    body: "Documentos ordenados por similitud descendente; los términos compartidos explican qué mide ese número.",
  },
  section3Title: "Léxico frente a significado",
  exactWordsOnly: {
    term: "Solo compara palabras exactas",
    body: "Sinónimos («médico» → «doctora») no comparten término, aunque describan lo mismo — ver el ejemplo dedicado.",
  },
  noEmbeddings: {
    term: "Sin embeddings",
    body: "Un modelo de embeddings sí acercaría esos sinónimos; esta demo no los implementa.",
  },
  transparencyTradeoff: {
    term: "A cambio: transparencia",
    body: "Cada número es trazable a un conteo de palabras, barato de calcular, ideal para búsqueda por palabra clave.",
  },
  wikipediaLink: "tf–idf — Wikipedia",
  scikitLearnLink: "scikit-learn — TF-IDF term weighting",
  irBookLink: "Introduction to Information Retrieval — queries as vectors (Manning, Raghavan & Schütze)",

  queryLabel: "Consulta",
  queryHelp: (chars, max) =>
    `${chars} / ${max} caracteres. La consulta se guarda en la URL para que el enlace sea compartible: no escribas información sensible aquí.`,
  noTokensQuery: "Sin tokens: la consulta está vacía o solo tiene puntuación.",
  queryVectorHeading: "Vector de la consulta (TF, IDF y peso por término)",
  queryTermsCaption: "Términos de la consulta con su conteo, TF, IDF y peso TF-IDF, ordenados de mayor a menor peso.",
  queryTermsEmpty: "La consulta no tiene términos que existan en el vocabulario del corpus.",
  rankingHeading: "Ranking por similitud del coseno",
  csvFilename: (example, date) => `tfidf-ranking-${example}-${date}.csv`,
  csvHeaders: ["posicion", "documento", "similitud", "terminos_compartidos"],
  corpusSummaryTitle: "Resumen del corpus",
  metricLabels: {
    documents: "Documentos",
    vocabularySize: "Tamaño del vocabulario",
    maxSimilarity: "Similitud máxima",
  },
  maxSimilarityDescription: (documentNumber) => `Documento ${documentNumber}.`,
  vocabularyHeading: (count) => `Vocabulario (${count} términos)`,
  vocabularyEmpty: "Vocabulario vacío: ningún documento tiene tokens reconocibles.",
  documentsHeading: "Texto, tokens y pesos por documento",
  documentLabel: (index) => `Documento ${index}`,
  documentTermsCaption: (index) => `Términos del documento ${index} con su conteo, TF, IDF y peso TF-IDF.`,
  documentTermsEmpty: "Este documento no aporta ningún término al vocabulario.",
  emptyDocumentPlaceholder: "(documento vacío)",
  noTokensDocument: "Sin tokens: el texto está vacío o solo tiene puntuación.",
  examplesHeading: "Ejemplos en español",
  examplesBody: "Cada ejemplo reemplaza la consulta y los documentos actuales por una colección completa y su consulta de partida.",
  loadedExampleAnnouncement: (label) => `Ejemplo cargado: ${label}.`,
  resetExampleAnnouncement: "Ejemplo restablecido a su consulta y documentos originales.",
  resetExampleButton: (label) => `Restablecer ejemplo actual (${label})`,
  editDocumentsHeading: "Editar documentos",
  undoDocumentsAnnouncement: "Última edición de documentos deshecha.",
  undoShortcutHelp: "Atajo: Ctrl/Cmd+Z deshace la última edición confirmada (si el foco no está en un campo de texto).",

  documentCountLabel: (count, max) => `${count} / ${max} documentos.`,
  removeDocumentLabel: (index) => `Eliminar documento ${index}`,
  removeButton: "Eliminar",
  characterCountLabel: (length, max) => `${length} / ${max} caracteres`,
  addDocumentButton: "Añadir documento",
  documentLimitReached: "Límite de documentos alcanzado.",
  atLeastOneDocument: "Debe quedar al menos un documento.",

  emptyDocumentExcerpt: "(documento vacío)",
  noDocumentsMessage: "Sin documentos: añade al menos uno para poder comparar la consulta.",
  rankingTableCaption:
    "Documentos ordenados por similitud del coseno descendente respecto a la consulta, con los términos compartidos que explican cada puntuación.",
  columnHeaders: {
    rank: "#",
    document: "Documento",
    similarity: "Similitud",
    sharedTerms: "Términos compartidos",
  },
  docPrefix: (index) => `Doc. ${index}`,
  noSharedTerms: "ninguno",

  termsColumnHeaders: {
    term: "Término",
    count: "Conteo",
    tf: "TF",
    idf: "IDF",
    weight: "Peso TF-IDF",
  },
  showLess: "Mostrar menos",
  showMore: (count) => `Mostrar ${count} término${count === 1 ? "" : "s"} más`,
};

const en: TfidfContent = {
  algorithmSummary: {
    what: "Turns each text into a list of numbers that gives more weight to words that are frequent in that text but rare across the rest of the documents.",
    useCase:
      "Compare or search documents by content similarity (search engines, deduplication, article recommendations) without needing a trained language model.",
  },
  intro: (
    <>
      Represents each text as a vector of per-word weights and compares vectors by cosine
      similarity. A <strong>lexical, deterministic</strong> pipeline, with no models or
      embeddings.
    </>
  ),
  section1Title: "Tokenization, TF, IDF, and similarity",
  tokenization: {
    term: "Tokenization",
    body: "Normalizes (Unicode NFC, lowercase) and extracts sequences of letters and numbers.",
  },
  tokenizationTooltipLabel: "Why NFC before tokenizing",
  tokenizationTooltipText:
    "An accented letter can be represented as a single composed character or as a base letter plus a combining accent. Normalizing to NFC unifies these before tokenizing, so a word tokenizes the same way no matter how it was typed.",
  tf: {
    term: "TF",
    formula: "count / tokens in the document",
    body: "What proportion of the document that word is.",
  },
  idf: {
    term: "IDF",
    formula: "ln((1+N) / (1+df)) + 1",
    body: "How rare the word is across the corpus. Never reaches 0 or infinity.",
  },
  cosineSimilarity: {
    term: "Cosine similarity",
    formula: "TF-IDF · TF-IDF / (‖a‖ ‖b‖)",
    body: "Angle between vectors: 1 if identical, 0 if they share no terms.",
  },
  intentionalNote: {
    label: "Intentional",
    body: (
      <>
        No stemming, lemmatization, or stopwords: every token counts exactly as written (see
        “Lexical match vs. meaning”).
      </>
    ),
  },
  section2Title: "What each table shows",
  queryVector: {
    term: "Query vector",
    body: "Query terms present in the vocabulary, with count, TF, IDF, and weight.",
  },
  rankingAndSharedTerms: {
    term: "Ranking and shared terms",
    body: "Documents sorted by descending similarity; the shared terms explain what that number measures.",
  },
  section3Title: "Lexical vs. meaning",
  exactWordsOnly: {
    term: "Only compares exact words",
    body: "Synonyms (“doctor” → “physician”) don't share a term, even when they describe the same thing — see the dedicated example.",
  },
  noEmbeddings: {
    term: "No embeddings",
    body: "An embeddings model would bring those synonyms closer together; this demo doesn't implement one.",
  },
  transparencyTradeoff: {
    term: "In exchange: transparency",
    body: "Every number traces back to a word count, cheap to compute, and ideal for keyword search.",
  },
  wikipediaLink: "tf–idf — Wikipedia",
  scikitLearnLink: "scikit-learn — TF-IDF term weighting",
  irBookLink: "Introduction to Information Retrieval — queries as vectors (Manning, Raghavan & Schütze)",

  queryLabel: "Query",
  queryHelp: (chars, max) =>
    `${chars} / ${max} characters. The query is saved in the URL so the link is shareable: don't type sensitive information here.`,
  noTokensQuery: "No tokens: the query is empty or has only punctuation.",
  queryVectorHeading: "Query vector (TF, IDF, and weight per term)",
  queryTermsCaption: "Query terms with their count, TF, IDF, and TF-IDF weight, sorted from highest to lowest weight.",
  queryTermsEmpty: "The query has no terms that exist in the corpus vocabulary.",
  rankingHeading: "Ranking by cosine similarity",
  csvFilename: (example, date) => `tfidf-ranking-${example}-${date}.csv`,
  csvHeaders: ["rank", "document", "similarity", "shared_terms"],
  corpusSummaryTitle: "Corpus summary",
  metricLabels: {
    documents: "Documents",
    vocabularySize: "Vocabulary size",
    maxSimilarity: "Max similarity",
  },
  maxSimilarityDescription: (documentNumber) => `Document ${documentNumber}.`,
  vocabularyHeading: (count) => `Vocabulary (${count} terms)`,
  vocabularyEmpty: "Empty vocabulary: no document has recognizable tokens.",
  documentsHeading: "Text, tokens, and weights per document",
  documentLabel: (index) => `Document ${index}`,
  documentTermsCaption: (index) => `Document ${index} terms with their count, TF, IDF, and TF-IDF weight.`,
  documentTermsEmpty: "This document doesn't contribute any term to the vocabulary.",
  emptyDocumentPlaceholder: "(empty document)",
  noTokensDocument: "No tokens: the text is empty or has only punctuation.",
  examplesHeading: "English examples",
  examplesBody: "Each example replaces the current query and documents with a complete collection and its starting query.",
  loadedExampleAnnouncement: (label) => `Example loaded: ${label}.`,
  resetExampleAnnouncement: "Example reset to its original query and documents.",
  resetExampleButton: (label) => `Reset current example (${label})`,
  editDocumentsHeading: "Edit documents",
  undoDocumentsAnnouncement: "Last document edit undone.",
  undoShortcutHelp: "Shortcut: Ctrl/Cmd+Z undoes the last confirmed edit (if focus isn't in a text field).",

  documentCountLabel: (count, max) => `${count} / ${max} documents.`,
  removeDocumentLabel: (index) => `Remove document ${index}`,
  removeButton: "Remove",
  characterCountLabel: (length, max) => `${length} / ${max} characters`,
  addDocumentButton: "Add document",
  documentLimitReached: "Document limit reached.",
  atLeastOneDocument: "At least one document must remain.",

  emptyDocumentExcerpt: "(empty document)",
  noDocumentsMessage: "No documents: add at least one to compare against the query.",
  rankingTableCaption:
    "Documents sorted by descending cosine similarity to the query, with the shared terms that explain each score.",
  columnHeaders: {
    rank: "#",
    document: "Document",
    similarity: "Similarity",
    sharedTerms: "Shared terms",
  },
  docPrefix: (index) => `Doc. ${index}`,
  noSharedTerms: "none",

  termsColumnHeaders: {
    term: "Term",
    count: "Count",
    tf: "TF",
    idf: "IDF",
    weight: "TF-IDF weight",
  },
  showLess: "Show less",
  showMore: (count) => `Show ${count} more term${count === 1 ? "" : "s"}`,
};

const content: Record<Locale, TfidfContent> = { es, en };

export function getTfidfContent(locale: Locale): TfidfContent {
  return content[locale];
}
