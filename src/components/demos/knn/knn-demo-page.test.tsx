import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { KnnDemoPage } from "./knn-demo-page";

const demo: Demo = {
  slug: "knn",
  name: "K-Nearest Neighbors",
  shortDescription: "Clasifica un punto nuevo según sus vecinos más cercanos.",
  area: "machine-learning",
  category: "clasificacion",
  difficulty: "principiante",
  learningType: "supervisado",
  status: "disponible",
  relatedConcepts: ["distancia"],
  featured: true,
};

describe("KnnDemoPage", () => {
  it("restores the configuration encoded in the URL's search params", () => {
    const searchParams = new URLSearchParams(
      "seed=7&preset=circles&pointsPerGroup=20&k=9&metric=manhattan&scaled=1&queryX=1.5&queryY=-2.5",
    );
    render(<KnnDemoPage demo={demo} searchParams={searchParams} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(7);
    expect(screen.getByLabelText("Dataset")).toHaveValue("circles");
    expect(screen.getByRole("slider", { name: "k" })).toHaveValue("9");
    expect(screen.getByRole("radio", { name: "Manhattan" })).toBeChecked();
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(screen.getByLabelText("x")).toHaveValue(1.5);
    expect(screen.getByLabelText("y")).toHaveValue(-2.5);
  });

  it("falls back to safe defaults when the URL has no params", () => {
    render(<KnnDemoPage demo={demo} searchParams={new URLSearchParams("")} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(42);
    expect(screen.getByLabelText("Dataset")).toHaveValue("blobs");
    expect(screen.getByRole("slider", { name: "k" })).toHaveValue("5");
    expect(screen.getByRole("radio", { name: "Euclídea" })).toBeChecked();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });
});
