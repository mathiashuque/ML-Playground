import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KMeansElbowChart } from "./k-means-elbow-chart";

describe("KMeansElbowChart", () => {
  it("renders one marker per k and a visible textual summary", () => {
    const curve = [
      { k: 1, inertia: 100 },
      { k: 2, inertia: 60 },
      { k: 3, inertia: 15 },
      { k: 4, inertia: 13 },
      { k: 5, inertia: 12 },
    ];
    const { container } = render(<KMeansElbowChart curve={curve} currentK={3} lang="es" />);
    expect(container.querySelectorAll("circle")).toHaveLength(5);
    expect(screen.getByText(/Inercia final por k: k=1 → 100.00/)).toBeVisible();
  });

  it("identifies the steepest drop as the elbow candidate", () => {
    const curve = [
      { k: 1, inertia: 100 },
      { k: 2, inertia: 60 },
      { k: 3, inertia: 15 },
      { k: 4, inertia: 13 },
      { k: 5, inertia: 12 },
    ];
    render(<KMeansElbowChart curve={curve} currentK={3} lang="es" />);
    // Largest drop is 60 -> 15 (45), landing on k=3.
    expect(screen.getByText(/La mayor caída de inercia ocurre justo antes de k=3/)).toBeVisible();
  });

  it("handles an empty curve without crashing", () => {
    const { container } = render(<KMeansElbowChart curve={[]} currentK={3} lang="es" />);
    expect(container.querySelectorAll("circle")).toHaveLength(0);
    expect(screen.getByText("No hay suficientes valores de k para calcular el método del codo.")).toBeVisible();
  });

  it("handles a single-point curve without crashing", () => {
    const { container } = render(<KMeansElbowChart curve={[{ k: 1, inertia: 5 }]} currentK={1} lang="es" />);
    expect(container.querySelectorAll("circle")).toHaveLength(1);
  });
});
