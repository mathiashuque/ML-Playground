export type DemoArea = "sorting" | "pathfinding" | "graphs" | "machine-learning";

/** Second-level label, only used inside machine learning. */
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
  area: DemoArea;
  category?: DemoCategory;
  difficulty: DemoDifficulty;
  learningType?: DemoLearningType;
  status: DemoStatus;
  relatedConcepts: string[];
  featured: boolean;
}
