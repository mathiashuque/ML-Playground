import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FundamentalsPage, { metadata } from "./page";

describe("FundamentalsPage", () => {
  it("renders fundamentos at its standalone route with URL configuration", async () => {
    const element = await FundamentalsPage({
      searchParams: Promise.resolve({ seed: "9", degree: "5" }),
    });

    render(element);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Fundamentos: métricas, overfitting y partición de datos",
      }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Seed")).toHaveValue(9);
    expect(screen.getByRole("slider", { name: "Complejidad (grado del polinomio)" })).toHaveValue(
      "5",
    );
  });

  it("exports standalone page metadata", () => {
    expect(metadata.title).toBe("Fundamentos: métricas, overfitting y partición de datos");
  });
});
