import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { parseKnnParams } from "@/lib/params/knn-params";
import { buildKnnDataset } from "@/lib/ml/knn-dataset";
import { KnnPlayground } from "./knn-playground";

function setup(query = "seed=1&pointsPerGroup=10") {
  const params = parseKnnParams(new URLSearchParams(query));
  const training = buildKnnDataset(params);
  window.history.replaceState(null, "", `?${query}`);
  return render(<KnnPlayground initialParams={params} initialTraining={training} />);
}

function neighborRows() {
  const rows = screen.getAllByRole("row").filter((row) => within(row).queryAllByRole("cell").length > 0);
  return rows;
}

function predictedClassText() {
  const term = screen.getByText("Predicción");
  return term.closest("div")?.textContent ?? "";
}

describe("KnnPlayground", () => {
  it("shows exactly k neighbor rows sorted by ascending distance", () => {
    setup("seed=1&pointsPerGroup=20&k=5");
    const rows = neighborRows();
    expect(rows).toHaveLength(5);

    const distances = rows.map((row) => {
      const cells = within(row).getAllByRole("cell");
      return Number(cells[cells.length - 1].textContent);
    });
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
  });

  it("changing k updates the slider value and the effective-k metric", () => {
    setup("seed=1&pointsPerGroup=20&k=3");

    expect(screen.getByText("3 / 3")).toBeInTheDocument();

    const slider = screen.getByRole("slider", { name: "k" });
    fireEvent.change(slider, { target: { value: "7" } });

    expect(screen.getByText("7 / 7")).toBeInTheDocument();
  });

  it("toggling scaling on the scale-sensitive educational case flips the prediction", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(
      screen.getByRole("button", { name: /Escalas distintas, sin normalizar/ }),
    );
    expect(predictedClassText()).toContain("Clase 2");

    await user.click(screen.getByRole("checkbox", { name: /Estandarizar features/ }));
    expect(predictedClassText()).toContain("Clase 0");
  });

  it("editing the query point reclassifies without regenerating the dataset", async () => {
    const user = userEvent.setup();
    setup("seed=1&pointsPerGroup=20");

    const queryX = screen.getByLabelText("x");
    await user.clear(queryX);
    await user.type(queryX, "3");
    await user.tab();

    expect(window.location.search).toContain("queryX=3");
    expect(screen.queryByText("Dataset regenerado.")).not.toBeInTheDocument();
  });

  it("changing a dataset-generation param regenerates the dataset and announces it", () => {
    setup("seed=1&pointsPerGroup=10&k=3");
    const rowsBefore = neighborRows().length;
    expect(rowsBefore).toBe(3);

    const slider = screen.getByRole("slider", { name: "Puntos por grupo" });
    fireEvent.change(slider, { target: { value: "80" } });

    expect(screen.getByText("Dataset regenerado.")).toBeInTheDocument();
    expect(window.location.search).toContain("pointsPerGroup=80");
    // k stays 3, but the underlying training set changed size — still 3 rows,
    // this just confirms the regeneration path ran without throwing.
    expect(neighborRows()).toHaveLength(3);
  });

  it("changing the distance metric updates the URL", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("radio", { name: "Manhattan" }));
    expect(window.location.search).toContain("metric=manhattan");
  });

  it("restores k, metric, and scaling from the initial params", () => {
    setup("k=11&metric=manhattan&scaled=1");
    expect(screen.getByRole("slider", { name: "k" })).toHaveValue("11");
    expect(screen.getByRole("radio", { name: "Manhattan" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Estandarizar features/ })).toBeChecked();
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

  it("applying the vote-tie educational case shows two classes tied for the top vote count", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /Empate de votos/ }));

    expect(
      await screen.findByText(/Configuración de ejemplo aplicada: Empate de votos\./),
    ).toBeInTheDocument();
    expect(screen.getByText(/clase 0: 2/)).toBeInTheDocument();
    expect(screen.getByText(/clase 2: 2/)).toBeInTheDocument();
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

  it("warns when k exceeds the dataset size and clamps the effective k", () => {
    setup("preset=blobs&pointsPerGroup=5&k=25");
    expect(screen.getByText(/k=25 supera el tamaño del dataset/)).toBeVisible();
    expect(screen.getByText("15 / 25")).toBeInTheDocument();
  });

  it("selecting the Iris preset loads the real dataset and disables its generation controls", async () => {
    const user = userEvent.setup();
    setup();

    await user.selectOptions(screen.getByRole("combobox", { name: "Dataset" }), "iris");

    expect(window.location.search).toContain("preset=iris");
    expect(screen.getByLabelText("Seed")).toBeDisabled();
    expect(screen.getByRole("slider", { name: "Puntos por grupo" })).toBeDisabled();
    expect(screen.getByRole("slider", { name: "Dispersión" })).toBeDisabled();
    expect(screen.getByRole("slider", { name: "Escala de x" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Nueva seed" })).toBeDisabled();
    expect(screen.getByText(/Dataset real de Fisher/)).toBeVisible();
  });

  it("exports the neighbors table as a parseable CSV", async () => {
    const user = userEvent.setup();
    let capturedBlob: Blob | undefined;
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      capturedBlob = blob as Blob;
      return "blob:mock-url";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    setup("seed=1&pointsPerGroup=20&k=5");
    await user.click(screen.getByRole("button", { name: "Exportar CSV" }));

    const text = await capturedBlob?.text();
    const lines = text!.split("\r\n");
    expect(lines[0]).toBe("posicion,x,y,clase,distancia");
    expect(lines.length).toBe(6); // header + 5 neighbors

    vi.restoreAllMocks();
  });
});
