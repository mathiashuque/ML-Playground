import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { LogisticRegressionDemoPage } from "./logistic-regression-demo-page";

const demo: Demo = {
  slug: "regresion-logistica",
  name: "Regresión logística",
  shortDescription: "Ajusta una frontera lineal que separa dos clases.",
  area: "machine-learning",
  category: "clasificacion",
  difficulty: "intermedio",
  learningType: "supervisado",
  status: "disponible",
  relatedConcepts: ["función sigmoide"],
  featured: false,
};

describe("LogisticRegressionDemoPage", () => {
  it("restores the configuration encoded in the URL's search params", () => {
    const searchParams = new URLSearchParams(
      "seed=7&pointsPerGroup=10&spread=1&learningRate=0.25&scaled=1",
    );
    render(<LogisticRegressionDemoPage demo={demo} searchParams={searchParams} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(7);
    expect(screen.getByRole("slider", { name: "Puntos por clase" })).toHaveValue("10");
    expect(screen.getByRole("slider", { name: "Learning rate" })).toHaveValue("0.25");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("falls back to safe defaults when the URL has no params", () => {
    render(<LogisticRegressionDemoPage demo={demo} searchParams={new URLSearchParams("")} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(42);
    expect(screen.getByRole("slider", { name: "Learning rate" })).toHaveValue("0.1");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("renders the training controls and both charts", () => {
    render(<LogisticRegressionDemoPage demo={demo} searchParams={new URLSearchParams("")} lang="es" />);

    expect(screen.getByRole("button", { name: "Iniciar" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /frontera de decisión/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /log-loss/i })).toBeInTheDocument();
  });
});
