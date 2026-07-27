import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { RegressionDemoPage } from "./regression-demo-page";

const demo: Demo = {
  slug: "regresion-lineal",
  name: "Regresión lineal",
  shortDescription: "Ajusta una línea a un conjunto de puntos.",
  category: "regresion",
  difficulty: "principiante",
  learningType: "supervisado",
  status: "disponible",
  relatedConcepts: ["función de pérdida"],
  featured: true,
};

describe("RegressionDemoPage", () => {
  it("restores the configuration encoded in the URL's search params", () => {
    const searchParams = new URLSearchParams("seed=7&learningRate=0.25&pointCount=10&noise=1&outliers=1");
    render(<RegressionDemoPage demo={demo} searchParams={searchParams} />);

    expect(screen.getByLabelText("Seed")).toHaveValue(7);
    expect(screen.getByRole("slider", { name: "Learning rate" })).toHaveValue("0.25");
    expect(screen.getByRole("slider", { name: "Cantidad de puntos" })).toHaveValue("10");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("falls back to safe defaults when the URL has no params", () => {
    render(<RegressionDemoPage demo={demo} searchParams={new URLSearchParams("")} />);

    expect(screen.getByLabelText("Seed")).toHaveValue(42);
    expect(screen.getByRole("slider", { name: "Learning rate" })).toHaveValue("0.02");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });
});
