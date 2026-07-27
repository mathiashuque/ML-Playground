import { MAX_DOCUMENTS, MAX_DOCUMENT_LENGTH, MIN_DOCUMENTS } from "./tfidf";

/**
 * Curated Spanish document collections the playground can load, mirroring
 * the "casos educativos" pattern the other demos use (see
 * `EDUCATIONAL_CASES` in `k-means-playground.tsx`): each one is a full,
 * reproducible starting point (query + documents), not just a hyperparameter
 * preset, because TF-IDF's interesting behavior depends on the actual text.
 *
 * `lexico-vs-semantico` is the required failure case (see the demo's
 * "Cómo funciona" and "Trade-offs" sections): its second document describes
 * the same event as the query with different words, so it scores low despite
 * being conceptually the closest match a person would pick — TF-IDF has no
 * way to know "doctora" and "médico" mean the same thing.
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

export const TFIDF_EXAMPLES: Record<ExampleId, TfidfExample> = {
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

for (const example of Object.values(TFIDF_EXAMPLES)) {
  if (example.documents.length < MIN_DOCUMENTS || example.documents.length > MAX_DOCUMENTS) {
    throw new RangeError(`Example "${example.id}" must declare between ${MIN_DOCUMENTS} and ${MAX_DOCUMENTS} documents`);
  }
  if (example.documents.some((doc) => doc.length > MAX_DOCUMENT_LENGTH)) {
    throw new RangeError(`Example "${example.id}" has a document longer than ${MAX_DOCUMENT_LENGTH} characters`);
  }
}
