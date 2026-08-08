import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { parseCompareParams } from "@/lib/params/compare-params";
import { buildCompareDataset } from "@/lib/ml/compare-dataset";
import { ComparePlayground } from "./compare-playground";

function setup(query = "seed=1&pointsPerGroup=15") {
  const params = parseCompareParams(new URLSearchParams(query));
  const training = buildCompareDataset(params);
  window.history.replaceState(null, "", `?${query}`);
  return render(<ComparePlayground initialParams={params} initialTraining={training} />);
}

describe("ComparePlayground", () => {
  it("renders a prediction from both algorithms over the same dataset", () => {
    setup();
    expect(screen.getByText("Predicción KNN")).toBeInTheDocument();
    expect(screen.getByText("Predicción árbol")).toBeInTheDocument();
    expect(screen.getByText("Coinciden")).toBeInTheDocument();
  });

  it("changing the shared seed regenerates the dataset for both charts", () => {
    setup("seed=1&pointsPerGroup=15");
    const seedField = screen.getByRole("spinbutton", { name: "Seed" });
    fireEvent.change(seedField, { target: { value: "99" } });
    expect(seedField).toHaveValue(99);
    expect(screen.getByText("Dataset compartido regenerado.")).toBeInTheDocument();
  });

  it("changing KNN's k does not touch the tree's hyperparameters", () => {
    setup();
    const kSlider = screen.getByRole("slider", { name: "k" });
    const depthSlider = screen.getByRole("slider", { name: "Profundidad máxima" });
    const depthBefore = depthSlider.getAttribute("value");
    fireEvent.change(kSlider, { target: { value: "9" } });
    expect(kSlider).toHaveValue("9");
    expect(depthSlider.getAttribute("value")).toBe(depthBefore);
  });

  it("changing the tree's max depth updates only its own slider", () => {
    setup();
    const depthSlider = screen.getByRole("slider", { name: "Profundidad máxima" });
    fireEvent.change(depthSlider, { target: { value: "6" } });
    expect(depthSlider).toHaveValue("6");
  });
});
