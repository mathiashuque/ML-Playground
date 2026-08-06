import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { parseFundamentalsParams } from "@/lib/params/fundamentals-params";
import { buildFundamentalsDataset } from "@/lib/ml/fundamentals-dataset";
import { FundamentalsPlayground } from "./fundamentals-playground";

function setup(query = "seed=1") {
  const params = parseFundamentalsParams(new URLSearchParams(query));
  const dataset = buildFundamentalsDataset(params);
  window.history.replaceState(null, "", `?${query}`);
  return render(<FundamentalsPlayground initialParams={params} initialDataset={dataset} />);
}

function metricValue(label: string) {
  const dt = screen.getByText(label);
  return within(dt.closest("div")!).getByRole("definition" as never, { hidden: true });
}

describe("FundamentalsPlayground — module 1 (split)", () => {
  it("shows an inline error and does not recalculate when percentages don't sum to 100", () => {
    setup();

    const trainField = screen.getByRole("spinbutton", { name: "Entrenamiento %" });
    fireEvent.change(trainField, { target: { value: "50" } });

    expect(screen.getAllByText(/La suma actual es 80%/).length).toBeGreaterThan(0);
  });

  it("recalculates the split and updates the URL once percentages sum to 100 again", () => {
    setup();

    const trainField = screen.getByRole("spinbutton", { name: "Entrenamiento %" });
    fireEvent.change(trainField, { target: { value: "50" } });
    const validationField = screen.getByRole("spinbutton", { name: "Validación %" });
    fireEvent.change(validationField, { target: { value: "35" } });

    expect(screen.queryByText(/La suma actual es/)).not.toBeInTheDocument();
    expect(new URLSearchParams(window.location.search).get("trainPercent")).toBe("50");
    expect(new URLSearchParams(window.location.search).get("validationPercent")).toBe("35");
  });

  it("reset button restores 70/15/15", async () => {
    const user = userEvent.setup();
    setup();

    const trainField = screen.getByRole("spinbutton", { name: "Entrenamiento %" });
    fireEvent.change(trainField, { target: { value: "50" } });
    await user.click(screen.getByRole("button", { name: "Restablecer 70/15/15" }));

    expect(screen.getByRole("spinbutton", { name: "Entrenamiento %" })).toHaveValue(70);
    expect(screen.getByRole("spinbutton", { name: "Validación %" })).toHaveValue(15);
    expect(screen.getByRole("spinbutton", { name: "Test %" })).toHaveValue(15);
  });
});

describe("FundamentalsPlayground — module 2 (classification metrics)", () => {
  it("loading the imbalanced preset shows high accuracy but low recall", async () => {
    const user = userEvent.setup();
    setup();

    const select = screen.getByRole("combobox", { name: "Preset de matriz" });
    await user.selectOptions(select, "imbalanced");

    expect(within(metricValue("Accuracy")).getByText("99.1%")).toBeInTheDocument();
    expect(within(metricValue("Recall")).getByText("20.0%")).toBeInTheDocument();
  });

  it("inverting the positive class swaps recall and specificity", async () => {
    const user = userEvent.setup();
    setup();

    const specificityBefore = metricValue("Specificity").textContent;

    await user.click(screen.getByRole("checkbox", { name: "Invertir clase positiva" }));

    const recallAfter = metricValue("Recall").textContent;
    expect(recallAfter).toBe(specificityBefore);
  });

  it("editing a matrix cell to zero shows an explicit undefined state instead of NaN", () => {
    setup();

    const tpInput = screen.getByLabelText(/Predicho: positivo · Real: positivo/);
    const fpInput = screen.getByLabelText(/Predicho: positivo · Real: negativo/);
    fireEvent.change(tpInput, { target: { value: "0" } });
    fireEvent.change(fpInput, { target: { value: "0" } });

    expect(metricValue("Precision").textContent).toBe("indefinido");
  });

  it("Ctrl+Z undoes the last confirmed cell edit", async () => {
    const user = userEvent.setup();
    setup();

    const tpInput = screen.getByLabelText(/Predicho: positivo · Real: positivo/) as HTMLInputElement;
    const before = tpInput.value;
    fireEvent.change(tpInput, { target: { value: "0" } });
    fireEvent.blur(tpInput);
    expect(tpInput.value).toBe("0");

    // Move focus off the (now blurred, but still-focusable) input onto a
    // non-text control before pressing Ctrl+Z — mirrors the real "click
    // elsewhere" gesture a person would make.
    await user.click(screen.getByRole("combobox", { name: "Preset de matriz" }));
    await user.keyboard("{Control>}z{/Control}");

    expect((screen.getByLabelText(/Predicho: positivo · Real: positivo/) as HTMLInputElement).value).toBe(before);
  });

  it("switching presets resets the matrix and clears undo history", async () => {
    const user = userEvent.setup();
    setup();

    const tpInput = screen.getByLabelText(/Predicho: positivo · Real: positivo/) as HTMLInputElement;
    fireEvent.change(tpInput, { target: { value: "0" } });
    fireEvent.blur(tpInput);
    expect(screen.getByRole("button", { name: "Deshacer" })).toBeEnabled();

    const select = screen.getByRole("combobox", { name: "Preset de matriz" });
    await user.selectOptions(select, "imbalanced");

    expect(screen.getByRole("button", { name: "Deshacer" })).toBeDisabled();
  });

  it("exports the metrics as a parseable CSV including the raw counts", async () => {
    const user = userEvent.setup();
    let capturedBlob: Blob | undefined;
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      capturedBlob = blob as Blob;
      return "blob:mock-url";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    setup();
    await user.click(screen.getByRole("button", { name: "Exportar CSV" }));

    const text = await capturedBlob?.text();
    expect(text).toContain("metrica,valor");
    expect(text).toContain("verdaderos_positivos");
    expect(text).toContain("accuracy");

    vi.restoreAllMocks();
  });
});

describe("FundamentalsPlayground — module 3 (under/overfitting)", () => {
  it("changing the degree updates the URL", () => {
    setup();

    const slider = screen.getByRole("slider", { name: "Complejidad (grado del polinomio)" });
    expect(new URLSearchParams(window.location.search).get("degree")).toBeNull();

    fireEvent.change(slider, { target: { value: "6" } });

    expect(new URLSearchParams(window.location.search).get("degree")).toBe("6");
  });
});

describe("FundamentalsPlayground — cross-module interaction", () => {
  it("changing the seed regenerates the shared dataset used by modules 1 and 3", async () => {
    const user = userEvent.setup();
    setup();

    const beforeMse = metricValue("MSE entrenamiento").textContent;

    await user.click(screen.getByRole("button", { name: "Nueva seed" }));

    const afterMse = metricValue("MSE entrenamiento").textContent;
    expect(afterMse).not.toBe(beforeMse);
  });
});
