import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { FundamentalsDemoPage } from "./fundamentals-demo-page";

const demo: Demo = {
  slug: "fundamentos",
  name: "Fundamentos: métricas, overfitting y partición de datos",
  shortDescription: "Divide manualmente un dataset en entrenamiento y test.",
  area: "machine-learning",
  category: "fundamentos",
  difficulty: "principiante",
  learningType: "transversal",
  status: "disponible",
  relatedConcepts: ["overfitting", "underfitting"],
  featured: false,
};

describe("FundamentalsDemoPage", () => {
  it("restores the configuration encoded in the URL's search params", () => {
    const searchParams = new URLSearchParams(
      "seed=9&trainPercent=60&validationPercent=20&testPercent=20&confusionPreset=imbalanced&positiveInverted=1&degree=5",
    );
    render(<FundamentalsDemoPage demo={demo} searchParams={searchParams} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(9);
    expect(screen.getByRole("spinbutton", { name: "Entrenamiento %" })).toHaveValue(60);
    expect(screen.getByRole("combobox", { name: "Preset de matriz" })).toHaveValue("imbalanced");
    expect(screen.getByRole("checkbox", { name: "Invertir clase positiva" })).toBeChecked();
    expect(screen.getByRole("slider", { name: "Complejidad (grado del polinomio)" })).toHaveValue("5");
  });

  it("falls back to safe defaults when the URL has no params", () => {
    render(<FundamentalsDemoPage demo={demo} searchParams={new URLSearchParams("")} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(7);
    expect(screen.getByRole("spinbutton", { name: "Entrenamiento %" })).toHaveValue(70);
    expect(screen.getByRole("combobox", { name: "Preset de matriz" })).toHaveValue("balanced");
    expect(screen.getByRole("checkbox", { name: "Invertir clase positiva" })).not.toBeChecked();
  });

  it("falls back the whole split to defaults when the URL percentages don't sum to 100", () => {
    const searchParams = new URLSearchParams("trainPercent=50&validationPercent=20&testPercent=10");
    render(<FundamentalsDemoPage demo={demo} searchParams={searchParams} lang="es" />);

    expect(screen.getByRole("spinbutton", { name: "Entrenamiento %" })).toHaveValue(70);
    expect(screen.getByRole("spinbutton", { name: "Validación %" })).toHaveValue(15);
    expect(screen.getByRole("spinbutton", { name: "Test %" })).toHaveValue(15);
  });
});
