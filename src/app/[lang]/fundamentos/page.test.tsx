import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FundamentalsPage, { generateMetadata } from "./page";

const params = Promise.resolve({ lang: "es" as const });

describe("FundamentalsPage", () => {
  it("renders fundamentos at its standalone route with URL configuration", async () => {
    const element = await FundamentalsPage({
      params,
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

  it("exports standalone page metadata", async () => {
    const metadata = await generateMetadata({ params, searchParams: Promise.resolve({}) });
    expect(metadata.title).toBe("Fundamentos: métricas, overfitting y partición de datos");
  });
});
