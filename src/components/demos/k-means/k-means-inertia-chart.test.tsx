import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KMeansInertiaChart } from "./k-means-inertia-chart";

describe("KMeansInertiaChart", () => {
  it("renders a visible marker for a single-point history", () => {
    const { container } = render(<KMeansInertiaChart inertiaHistory={[1094.49]} lang="es" />);
    expect(container.querySelectorAll("circle")).toHaveLength(1);
    expect(screen.getByText(/Inercia tras 1 asignación:/)).toBeVisible();
  });

  it("uses plural wording for more than one assignment", () => {
    render(<KMeansInertiaChart inertiaHistory={[10, 5]} lang="es" />);
    expect(screen.getByText(/Inercia tras 2 asignaciones:/)).toBeVisible();
  });

  it("handles an empty history without crashing", () => {
    const { container } = render(<KMeansInertiaChart inertiaHistory={[]} lang="es" />);
    expect(container.querySelectorAll("circle")).toHaveLength(0);
    expect(screen.getByText("Todavía no hay asignaciones registradas.")).toBeVisible();
  });
});
