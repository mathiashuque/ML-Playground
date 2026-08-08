import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { learningPath } from "@/data/learning-path";
import { LearningPathNavigation } from "./learning-path-navigation";

describe("LearningPathNavigation", () => {
  it("starts in fundamentos and links to the first algorithm", () => {
    render(<LearningPathNavigation currentSlug="fundamentos" />);

    expect(screen.getByText(`1 / ${learningPath.length}`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ir a Regresión lineal/ })).toHaveAttribute(
      "href",
      "/demos/regresion-lineal",
    );
    expect(screen.queryByRole("link", { name: /Volver a/ })).not.toBeInTheDocument();
  });

  it("connects an intermediate algorithm in both directions", () => {
    render(<LearningPathNavigation currentSlug="knn" />);

    expect(screen.getByRole("link", { name: /Volver a Regresión lineal/ })).toHaveAttribute(
      "href",
      "/demos/regresion-lineal",
    );
    expect(screen.getByRole("link", { name: /Ir a Árbol de decisión/ })).toHaveAttribute(
      "href",
      "/demos/arbol-decision",
    );
  });

  it("finishes by returning to the catalog", () => {
    render(<LearningPathNavigation currentSlug="tfidf-similitud" />);

    expect(screen.getByText("Recorrido completado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al catálogo" })).toHaveAttribute("href", "/demos");
  });
});

