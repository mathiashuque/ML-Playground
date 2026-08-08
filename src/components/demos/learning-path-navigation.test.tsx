import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getLearningPath } from "@/data/learning-path";
import { getDictionary } from "@/i18n/dictionaries";
import { LearningPathNavigation } from "./learning-path-navigation";

const dictionary = getDictionary("es");
const learningPath = getLearningPath("es");

describe("LearningPathNavigation", () => {
  it("starts in fundamentos and links to the first algorithm", () => {
    render(<LearningPathNavigation currentSlug="fundamentos" lang="es" dictionary={dictionary} />);

    expect(screen.getByText(`1 / ${learningPath.length}`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ir a Regresión lineal/ })).toHaveAttribute(
      "href",
      "/es/demos/regresion-lineal",
    );
    expect(screen.queryByRole("link", { name: /Volver a/ })).not.toBeInTheDocument();
  });

  it("connects an intermediate algorithm in both directions", () => {
    render(<LearningPathNavigation currentSlug="knn" lang="es" dictionary={dictionary} />);

    expect(screen.getByRole("link", { name: /Volver a Regresión lineal/ })).toHaveAttribute(
      "href",
      "/es/demos/regresion-lineal",
    );
    expect(screen.getByRole("link", { name: /Ir a Árbol de decisión/ })).toHaveAttribute(
      "href",
      "/es/demos/arbol-decision",
    );
  });

  it("finishes by returning to the catalog", () => {
    render(<LearningPathNavigation currentSlug="tfidf-similitud" lang="es" dictionary={dictionary} />);

    expect(screen.getByText("Recorrido completado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al catálogo" })).toHaveAttribute(
      "href",
      "/es/demos",
    );
  });
});

