import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { getTfidfExamples } from "@/lib/ml/tfidf-examples";
import { TfidfDemoPage } from "./tfidf-demo-page";

const TFIDF_EXAMPLES = getTfidfExamples("es");

const demo: Demo = {
  slug: "tfidf-similitud",
  name: "Similitud de textos con TF-IDF",
  shortDescription: "Compara dos textos y observa su representación vectorial y su similitud del coseno.",
  area: "machine-learning",
  category: "nlp",
  difficulty: "intermedio",
  learningType: "no-supervisado",
  status: "disponible",
  relatedConcepts: ["tokenización", "TF-IDF", "similitud del coseno"],
  featured: false,
};

describe("TfidfDemoPage", () => {
  it("restores the example and query encoded in the URL's search params", () => {
    const searchParams = new URLSearchParams("example=programacion&query=hola%20mundo");
    render(<TfidfDemoPage demo={demo} searchParams={searchParams} lang="es" />);

    expect(screen.getByLabelText("Consulta")).toHaveValue("hola mundo");
    expect(screen.getByDisplayValue(TFIDF_EXAMPLES.programacion.documents[0])).toBeInTheDocument();
  });

  it("falls back to the default example and its own default query when the URL has no params", () => {
    render(<TfidfDemoPage demo={demo} searchParams={new URLSearchParams("")} lang="es" />);

    expect(screen.getByLabelText("Consulta")).toHaveValue(TFIDF_EXAMPLES.cocina.query);
    expect(screen.getByDisplayValue(TFIDF_EXAMPLES.cocina.documents[0])).toBeInTheDocument();
  });
});
