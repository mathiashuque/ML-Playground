import type {
  DemoCategory,
  DemoDifficulty,
  DemoLearningType,
  DemoStatus,
} from "@/types/demo";

export const categoryLabels: Record<DemoCategory, string> = {
  fundamentos: "Fundamentos",
  regresion: "Regresión",
  clasificacion: "Clasificación",
  clustering: "Clustering",
  nlp: "NLP",
};

export const difficultyLabels: Record<DemoDifficulty, string> = {
  principiante: "Principiante",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

export const learningTypeLabels: Record<DemoLearningType, string> = {
  supervisado: "Aprendizaje supervisado",
  "no-supervisado": "Aprendizaje no supervisado",
  transversal: "Transversal",
};

export const statusLabels: Record<DemoStatus, string> = {
  disponible: "Disponible",
  planificada: "Planificada",
  proximamente: "Próximamente",
};

export const categoryOrder: DemoCategory[] = [
  "fundamentos",
  "regresion",
  "clasificacion",
  "clustering",
  "nlp",
];

export const difficultyOrder: DemoDifficulty[] = [
  "principiante",
  "intermedio",
  "avanzado",
];
