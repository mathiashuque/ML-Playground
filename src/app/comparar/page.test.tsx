import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ComparePage from "./page";

describe("ComparePage", () => {
  it("renders both algorithms' predictions from the URL's shared dataset params", async () => {
    const element = await ComparePage({
      searchParams: Promise.resolve({ seed: "3", pointsPerGroup: "12" }),
    });
    render(element);
    expect(screen.getByText("KNN vs. árbol de decisión")).toBeInTheDocument();
    expect(screen.getByText("Predicción KNN")).toBeInTheDocument();
    expect(screen.getByText("Predicción árbol")).toBeInTheDocument();
  });
});
