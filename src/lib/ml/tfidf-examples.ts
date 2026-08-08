import { MAX_DOCUMENTS, MAX_DOCUMENT_LENGTH, MIN_DOCUMENTS } from "./tfidf";
import type { Locale } from "@/i18n/config";

/**
 * Curated document collections the playground can load, mirroring the
 * "casos educativos" pattern the other demos use (see `EDUCATIONAL_CASES` in
 * `k-means-playground.tsx`): each one is a full, reproducible starting point
 * (query + documents), not just a hyperparameter preset, because TF-IDF's
 * interesting behavior depends on the actual text. Translated per locale
 * rather than shared, since the pedagogical effect (word overlap, the
 * synonym failure case) depends on the specific words chosen in each
 * language, not just their meaning.
 *
 * `lexico-vs-semantico` is the required failure case (see the demo's
 * "Cómo funciona" and "Trade-offs" sections): its second document describes
 * the same event as the query with different words, so it scores low despite
 * being conceptually the closest match a person would pick — TF-IDF has no
 * way to know the two documents mean the same thing.
 */
export const EXAMPLE_IDS = ["cocina", "programacion", "lexico-vs-semantico"] as const;

export type ExampleId = (typeof EXAMPLE_IDS)[number];

export const DEFAULT_EXAMPLE_ID: ExampleId = "cocina";

export function isExampleId(value: string | null | undefined): value is ExampleId {
  return (EXAMPLE_IDS as readonly string[]).includes(value ?? "");
}

export interface TfidfExample {
  id: ExampleId;
  label: string;
  description: string;
  query: string;
  documents: string[];
}

const TFIDF_EXAMPLES_ES: Record<ExampleId, TfidfExample> = {
  cocina: {
    id: "cocina",
    label: "Recetas de cocina",
    description:
      "Dos recetas y un texto ajeno a la cocina. La consulta comparte varias palabras con la primera receta.",
    query: "receta con patatas y huevos",
    documents: [
      "Cómo preparar una tortilla de patatas: se necesitan patatas, huevos, cebolla y aceite de oliva.",
      "Receta de gazpacho andaluz con tomate, pepino, pimiento, ajo y pan del día anterior.",
      "El motor de combustión interna convierte energía térmica en energía mecánica mediante pistones.",
    ],
  },
  programacion: {
    id: "programacion",
    label: "Lenguajes de programación",
    description:
      "Dos textos mencionan Python explícitamente; el tercero solo comparte vocabulario general sobre lenguajes de programación.",
    query: "lenguaje de programación Python para ciencia de datos",
    documents: [
      "Python es un lenguaje de programación interpretado, de tipado dinámico y propósito general.",
      "JavaScript es el lenguaje de programación que ejecutan los navegadores web modernos.",
      "Python se usa mucho en ciencia de datos gracias a bibliotecas como pandas y NumPy.",
    ],
  },
  "lexico-vs-semantico": {
    id: "lexico-vs-semantico",
    label: "Coincidencia léxica frente a significado (caso de fallo)",
    description:
      "El segundo texto describe la misma idea que la consulta con sinónimos distintos: TF-IDF no puede reconocer esa equivalencia porque no comparte vocabulario.",
    query: "el médico recetó un medicamento",
    documents: [
      "El médico recetó un antibiótico para tratar la infección.",
      "La doctora prescribió fármacos para combatir la enfermedad.",
      "Un equipo de fútbol ganó por dos goles a cero.",
    ],
  },
};

const TFIDF_EXAMPLES_EN: Record<ExampleId, TfidfExample> = {
  cocina: {
    id: "cocina",
    label: "Cooking recipes",
    description:
      "Two recipes and one text unrelated to cooking. The query shares several words with the first recipe.",
    query: "recipe with potatoes and eggs",
    documents: [
      "How to make a Spanish potato omelette: you need potatoes, eggs, onion, and olive oil.",
      "Recipe for gazpacho with tomato, cucumber, pepper, garlic, and day-old bread.",
      "The internal combustion engine converts thermal energy into mechanical energy through pistons.",
    ],
  },
  programacion: {
    id: "programacion",
    label: "Programming languages",
    description:
      "Two texts explicitly mention Python; the third only shares general vocabulary about programming languages.",
    query: "Python programming language for data science",
    documents: [
      "Python is an interpreted, dynamically typed, general-purpose programming language.",
      "JavaScript is the programming language that modern web browsers run.",
      "Python is widely used in data science thanks to libraries like pandas and NumPy.",
    ],
  },
  "lexico-vs-semantico": {
    id: "lexico-vs-semantico",
    label: "Lexical match vs. meaning (failure case)",
    description:
      "The second text describes the same idea as the query with different synonyms: TF-IDF can't recognize that equivalence because it shares no vocabulary.",
    query: "doctor prescribed medication",
    documents: [
      "The doctor prescribed an antibiotic to treat the infection.",
      "The physician recommended a treatment to fight the illness.",
      "A football team won by two goals to zero.",
    ],
  },
};

const TFIDF_EXAMPLES: Record<Locale, Record<ExampleId, TfidfExample>> = {
  es: TFIDF_EXAMPLES_ES,
  en: TFIDF_EXAMPLES_EN,
};

export function getTfidfExamples(locale: Locale): Record<ExampleId, TfidfExample> {
  return TFIDF_EXAMPLES[locale];
}

for (const examples of Object.values(TFIDF_EXAMPLES)) {
  for (const example of Object.values(examples)) {
    if (example.documents.length < MIN_DOCUMENTS || example.documents.length > MAX_DOCUMENTS) {
      throw new RangeError(`Example "${example.id}" must declare between ${MIN_DOCUMENTS} and ${MAX_DOCUMENTS} documents`);
    }
    if (example.documents.some((doc) => doc.length > MAX_DOCUMENT_LENGTH)) {
      throw new RangeError(`Example "${example.id}" has a document longer than ${MAX_DOCUMENT_LENGTH} characters`);
    }
  }
}
