import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { DecisionTreeDemoPage } from "./decision-tree-demo-page";

const demo: Demo = {
  slug: "arbol-decision",
  name: "Árbol de decisión",
  shortDescription: "Visualiza cómo se divide el espacio de datos y cómo crece el árbol en paralelo.",
  area: "machine-learning",
  category: "clasificacion",
  difficulty: "intermedio",
  learningType: "supervisado",
  status: "disponible",
  relatedConcepts: ["Gini"],
  featured: false,
};

describe("DecisionTreeDemoPage", () => {
  it("restores the configuration encoded in the URL's search params", () => {
    const searchParams = new URLSearchParams(
      "seed=7&preset=circles&pointsPerGroup=20&maxDepth=5&minSamplesSplit=6&queryX=1.5&queryY=-2.5",
    );
    render(<DecisionTreeDemoPage demo={demo} searchParams={searchParams} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(7);
    expect(screen.getByLabelText("Dataset")).toHaveValue("circles");
    expect(screen.getByRole("slider", { name: "Profundidad máxima" })).toHaveValue("5");
    expect(screen.getByRole("slider", { name: "Mínimo de muestras para dividir" })).toHaveValue("6");
    expect(screen.getByLabelText("x")).toHaveValue(1.5);
    expect(screen.getByLabelText("y")).toHaveValue(-2.5);
  });

  it("falls back to safe defaults when the URL has no params", () => {
    render(<DecisionTreeDemoPage demo={demo} searchParams={new URLSearchParams("")} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(42);
    expect(screen.getByLabelText("Dataset")).toHaveValue("blobs");
    expect(screen.getByRole("slider", { name: "Profundidad máxima" })).toHaveValue("3");
    expect(screen.getByRole("slider", { name: "Mínimo de muestras para dividir" })).toHaveValue("4");
  });
});
