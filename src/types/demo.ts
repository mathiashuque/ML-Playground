export type DemoCategory =
  | "fundamentos"
  | "regresion"
  | "clasificacion"
  | "clustering"
  | "nlp";

export type DemoDifficulty = "principiante" | "intermedio" | "avanzado";

export type DemoLearningType = "supervisado" | "no-supervisado" | "transversal";

export type DemoStatus = "disponible" | "planificada" | "proximamente";

export interface Demo {
  slug: string;
  name: string;
  shortDescription: string;
  category: DemoCategory;
  difficulty: DemoDifficulty;
  learningType: DemoLearningType;
  status: DemoStatus;
  relatedConcepts: string[];
  featured: boolean;
}
