export type GlossaryCategory =
  | "complexity"
  | "recursion"
  | "data-structures"
  | "algorithms"
  | "math"
  | "paradigms";

export type GlossaryTerm = {
  id: string;
  term: string;
  category: GlossaryCategory;
  short: string;
  definition: string;
  bullets?: string[];
  example?: { title: string; code: string };
  seeAlso?: { label: string; href: string }[];
};