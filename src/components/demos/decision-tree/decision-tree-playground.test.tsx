import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { parseDecisionTreeParams } from "@/lib/params/decision-tree-params";
import { buildDecisionTreeDataset } from "@/lib/ml/decision-tree-dataset";
import { DecisionTreePlayground } from "./decision-tree-playground";

function setup(query = "seed=1&pointsPerGroup=20&maxDepth=3&minSamplesSplit=4") {
  const params = parseDecisionTreeParams(new URLSearchParams(query));
  const training = buildDecisionTreeDataset(params);
  window.history.replaceState(null, "", `?${query}`);
  return render(<DecisionTreePlayground initialParams={params} initialTraining={training} />);
}

describe("DecisionTreePlayground", () => {
  it("restores maxDepth and minSamplesSplit from the initial params", () => {
    setup("seed=1&pointsPerGroup=20&maxDepth=5&minSamplesSplit=6");
    expect(screen.getByRole("slider", { name: "Profundidad máxima" })).toHaveValue("5");
    expect(screen.getByRole("slider", { name: "Mínimo de muestras para dividir" })).toHaveValue("6");
    expect(screen.getByText(/\/ 5/)).toBeInTheDocument();
  });

  it("changing maxDepth updates the slider and the depth-used metric denominator", () => {
    setup("seed=1&pointsPerGroup=20&maxDepth=3");
    expect(screen.getByText(/\/ 3/)).toBeInTheDocument();

    const slider = screen.getByRole("slider", { name: "Profundidad máxima" });
    fireEvent.change(slider, { target: { value: "7" } });

    expect(slider).toHaveValue("7");
    expect(screen.getByText(/\/ 7/)).toBeInTheDocument();
  });

  it("editing the query point reclassifies without regenerating the dataset", async () => {
    const user = userEvent.setup();
    setup();

    const queryX = screen.getByLabelText("x");
    await user.clear(queryX);
    await user.type(queryX, "3");
    await user.tab();

    expect(window.location.search).toContain("queryX=3");
    expect(screen.queryByText("Dataset regenerado.")).not.toBeInTheDocument();
  });

  it("changing a dataset-generation param regenerates the dataset and announces it", () => {
    setup("seed=1&pointsPerGroup=10&maxDepth=3");

    const slider = screen.getByRole("slider", { name: "Puntos por grupo" });
    fireEvent.change(slider, { target: { value: "80" } });

    expect(screen.getByText("Dataset regenerado.")).toBeInTheDocument();
    expect(window.location.search).toContain("pointsPerGroup=80");
  });

  it("resetting the query point restores default coordinates and updates the URL", async () => {
    const user = userEvent.setup();
    setup("queryX=8&queryY=-6");

    expect(screen.getByLabelText("x")).toHaveValue(8);
    await user.click(screen.getByRole("button", { name: "Restablecer punto de consulta" }));

    expect(screen.getByLabelText("x")).toHaveValue(0);
    expect(screen.getByLabelText("y")).toHaveValue(0);
    expect(window.location.search).toContain("queryX=0");
  });

  it("applying the underfitting educational case sets maxDepth to 1 and announces it", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /Profundidad insuficiente \(underfitting\)/ }));

    expect(
      await screen.findByText(/Configuración de ejemplo aplicada: Profundidad insuficiente \(underfitting\)\./),
    ).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Profundidad máxima" })).toHaveValue("1");
  });

  it("toggling compare mode renders a shallow and a deep comparison chart", async () => {
    const user = userEvent.setup();
    setup();

    expect(screen.queryByRole("img", { name: /Árbol limitado/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: /Comparar árbol limitado/ }));

    expect(screen.getByRole("img", { name: /Árbol limitado \(profundidad 1\)/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Árbol profundo \(profundidad 10\)/ })).toBeInTheDocument();
    expect(window.location.search).toContain("compare=1");
  });

  it("toggling the ensemble renders two bootstrap trees and the ensemble chart", async () => {
    const user = userEvent.setup();
    setup();

    expect(screen.queryByRole("img", { name: /Árbol individual \(bootstrap/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /Ensamble \(\d+ árboles\)/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Mostrar ensamble" }));

    expect(screen.getAllByRole("img", { name: /Árbol individual \(bootstrap/ }).length).toBe(2);
    expect(screen.getByRole("img", { name: /Ensamble \(\d+ árboles\)/ })).toBeInTheDocument();
    expect(window.location.search).toContain("ensemble=1");
  });

  it("changing the number of trees updates the ensemble chart title", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("checkbox", { name: "Mostrar ensamble" }));
    const slider = screen.getByRole("slider", { name: "Número de árboles" });
    fireEvent.change(slider, { target: { value: "5" } });

    expect(screen.getByRole("img", { name: "Ensamble (5 árboles)" })).toBeInTheDocument();
    expect(window.location.search).toContain("nTrees=5");
  });

  it("changing the bootstrap seed does not regenerate the dataset", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("checkbox", { name: "Mostrar ensamble" }));
    const seedField = screen.getByLabelText("Seed de bootstrap");
    fireEvent.change(seedField, { target: { value: "9" } });

    expect(window.location.search).toContain("ensembleSeed=9");
    expect(screen.queryByText("Dataset regenerado.")).not.toBeInTheDocument();
  });

  it("applying the bagging educational case enables the ensemble section", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /Bagging reduce la varianza/ }));

    expect(await screen.findByRole("checkbox", { name: "Mostrar ensamble" })).toBeChecked();
    expect(screen.getByRole("img", { name: /Ensamble \(11 árboles\)/ })).toBeInTheDocument();
  });

  it("copies the current URL to the clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    setup();

    await user.click(screen.getByRole("button", { name: "Copiar enlace compartible" }));

    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByText("Enlace copiado al portapapeles.")).toBeInTheDocument();
  });

  it("explains that this demo has no session-only edits left out of the URL", () => {
    setup();
    expect(
      screen.getByText(/esta demo no tiene edición manual de puntos que quede fuera de la URL/),
    ).toBeVisible();
  });

  it("highlights the query's root-to-leaf path in the tree diagram", () => {
    setup("seed=1&pointsPerGroup=20&maxDepth=3&queryX=0&queryY=0");
    const highlighted = document.querySelectorAll('[aria-current="step"]');
    expect(highlighted.length).toBeGreaterThan(0);
  });
});
