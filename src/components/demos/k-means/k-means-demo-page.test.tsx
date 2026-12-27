import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { KMeansDemoPage } from "./k-means-demo-page";

const demo: Demo = {
  slug: "k-means",
  name: "K-Means",
  shortDescription: "Ejecuta iteración a iteración un algoritmo de clustering y observa cómo se mueven los centroides.",
  area: "machine-learning",
  category: "clustering",
  difficulty: "intermedio",
  learningType: "no-supervisado",
  status: "disponible",
  relatedConcepts: ["centroides"],
  featured: false,
};

describe("KMeansDemoPage", () => {
  it("restores the configuration encoded in the URL's search params", () => {
    const searchParams = new URLSearchParams("seed=7&preset=circles&pointsPerGroup=20&spread=0.8&k=4&init=kmeans%2B%2B");
    render(<KMeansDemoPage demo={demo} searchParams={searchParams} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(7);
    expect(screen.getByLabelText("Dataset")).toHaveValue("circles");
    expect(screen.getByRole("slider", { name: "k" })).toHaveValue("4");
    expect(screen.getByRole("radio", { name: "k-means++" })).toBeChecked();
  });

  it("falls back to safe defaults when the URL has no params", () => {
    render(<KMeansDemoPage demo={demo} searchParams={new URLSearchParams("")} lang="es" />);

    expect(screen.getByLabelText("Seed")).toHaveValue(42);
    expect(screen.getByLabelText("Dataset")).toHaveValue("blobs");
    expect(screen.getByRole("slider", { name: "k" })).toHaveValue("3");
    expect(screen.getByRole("radio", { name: "Aleatoria" })).toBeChecked();
  });
});
