import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { parseRegressionParams } from "@/lib/params/regression-params";
import { buildRegressionDataset } from "@/lib/ml/regression-dataset";
import { RegressionPlayground } from "./regression-playground";
import type { Point2D } from "@/lib/ml/point";

function setup(query = "seed=1&pointCount=8&noise=0.5") {
  const params = parseRegressionParams(new URLSearchParams(query));
  const dataset = buildRegressionDataset(params);
  window.history.replaceState(null, "", `?${query}`);
  return render(<RegressionPlayground initialParams={params} initialDataset={dataset} />);
}

function readTableXValues() {
  const rows = screen.getAllByRole("row").slice(1); // skip header row
  return rows.map((row) => {
    const input = within(row).getAllByRole("spinbutton")[0] as HTMLInputElement;
    return input.value;
  });
}

function setupWithPoints(points: Point2D[], learningRate: number) {
  const params = parseRegressionParams(
    new URLSearchParams(`seed=1&pointCount=8&noise=0&learningRate=${learningRate}`),
  );
  return render(
    <RegressionPlayground
      initialParams={{ ...params, learningRate }}
      initialDataset={{ points, outlierFlags: points.map(() => false) }}
    />,
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("RegressionPlayground", () => {
  it("advancing one iteration changes the iteration counter and MSE", async () => {
    const user = userEvent.setup();
    setup();

    expect(screen.getByText("0 / 500")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Avanzar 1 iteración" }));

    expect(screen.getByText("1 / 500")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reiniciar entrenamiento" }));
    expect(screen.getByText("0 / 500")).toBeInTheDocument();
  });

  it("changing a generation parameter regenerates the dataset and resets training", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: "Avanzar 1 iteración" }));
    expect(screen.getByText("1 / 500")).toBeInTheDocument();

    const slider = screen.getByRole("slider", { name: "Cantidad de puntos" });
    fireEvent.change(slider, { target: { value: "20" } });

    expect(screen.getByText("0 / 500")).toBeInTheDocument();
  });

  it("resetting with the same seed reproduces the same dataset", async () => {
    const user = userEvent.setup();
    setup();

    const before = readTableXValues();
    await user.click(screen.getByRole("button", { name: "Reiniciar (misma seed)" }));
    const after = readTableXValues();

    expect(after).toEqual(before);
  });

  it("changing the learning rate updates the URL query", () => {
    setup();
    const pointsBefore = readTableXValues();

    const slider = screen.getByRole("slider", { name: "Learning rate" });
    fireEvent.change(slider, { target: { value: "0.5" } });

    expect(window.location.search).toContain("learningRate=0.5");
    expect(readTableXValues()).toEqual(pointsBefore);
  });

  it("adding a point from the table increases the dataset size", async () => {
    const user = userEvent.setup();
    setup();

    const rowsBefore = screen.getAllByRole("row").length;
    await user.click(screen.getByRole("button", { name: "Añadir punto" }));
    const rowsAfter = screen.getAllByRole("row").length;

    expect(rowsAfter).toBe(rowsBefore + 1);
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

  it("starts and pauses training with the spacebar when focus is not on a form control", async () => {
    const user = userEvent.setup();
    setup();

    document.body.focus();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Pausar" })).toBeInTheDocument();

    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Iniciar" })).toBeInTheDocument();
  });

  it("does not toggle training on spacebar while a number field has focus", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByLabelText("Seed"));
    await user.keyboard(" ");

    expect(screen.getByRole("button", { name: "Iniciar" })).toBeInTheDocument();
  });

  it("exposes the shortcut both visibly and via aria-keyshortcuts", () => {
    setup();
    expect(screen.getByRole("button", { name: "Iniciar" })).toHaveAttribute("aria-keyshortcuts", "Space");
    expect(screen.getByText(/barra espaciadora/)).toBeVisible();
  });

  it("explains that manual point edits are session-only", () => {
    setup();
    expect(
      screen.getByText(/Los puntos añadidos, editados o eliminados manualmente solo duran en esta sesión/),
    ).toBeVisible();
  });

  it("stores and displays the same quantized value without losing input focus", () => {
    setup();
    const firstX = screen.getByLabelText("Coordenada x del punto 1");
    firstX.focus();
    fireEvent.change(firstX, { target: { value: "1.236" } });

    expect(firstX).toHaveValue(1.24);
    expect(document.activeElement).toBe(firstX);
  });

  it("shows ready, running, and paused states and clears playback on unmount", () => {
    vi.useFakeTimers();
    const { unmount } = setup();

    expect(screen.getByText("Listo")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Iniciar" }));
    expect(screen.getByText("Ejecutando")).toBeVisible();
    expect(vi.getTimerCount()).toBe(1);

    act(() => vi.advanceTimersByTime(400));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    expect(screen.getByText("En pausa")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Iniciar" }));
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("shows convergence, divergence, and iteration-limit outcomes", () => {
    const convergedView = setupWithPoints([{ x: 0, y: 0 }], 0.1);
    fireEvent.click(screen.getByRole("button", { name: "Ejecutar hasta convergencia" }));
    expect(screen.getByText("Convergencia")).toBeVisible();
    convergedView.unmount();

    const divergentView = setupWithPoints([{ x: 10, y: 10 }], 1);
    fireEvent.click(screen.getByRole("button", { name: "Ejecutar hasta convergencia" }));
    expect(screen.getByText("Divergencia")).toBeVisible();
    divergentView.unmount();

    setupWithPoints([{ x: 1, y: 1 }], 0.001);
    fireEvent.click(screen.getByRole("button", { name: "Ejecutar hasta convergencia" }));
    expect(screen.getByText("Límite")).toBeVisible();
    expect(screen.getByText("500 / 500")).toBeVisible();
  });

  it("honors prefers-reduced-motion and communicates why playback is disabled", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: true,
        media: "(prefers-reduced-motion: reduce)",
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );
    setup();

    const playButton = screen.getByRole("button", { name: "Iniciar" });
    expect(playButton).toBeDisabled();
    expect(
      screen.getByText(/reproducción automática está desactivada por la preferencia/),
    ).toBeVisible();
    expect(screen.getByRole("button", { name: "Avanzar 1 iteración" })).toBeEnabled();
  });

  it("Ctrl+Z undoes the last confirmed point edit, not every keystroke", async () => {
    const user = userEvent.setup();
    setup();

    const firstX = screen.getByLabelText("Coordenada x del punto 1");
    const before = (firstX as HTMLInputElement).value;
    fireEvent.change(firstX, { target: { value: "9" } });
    fireEvent.blur(firstX); // commits the edit as one undo step
    expect((firstX as HTMLInputElement).value).toBe("9");

    document.body.focus();
    await user.keyboard("{Control>}z{/Control}");

    expect((screen.getByLabelText("Coordenada x del punto 1") as HTMLInputElement).value).toBe(before);
  });

  it("Ctrl+Z does not fire while focus is on a text field (native undo takes priority there)", async () => {
    const user = userEvent.setup();
    setup();

    const firstX = screen.getByLabelText("Coordenada x del punto 1");
    fireEvent.change(firstX, { target: { value: "9" } });
    fireEvent.blur(firstX);
    firstX.focus();

    await user.keyboard("{Control>}z{/Control}");

    expect((screen.getByLabelText("Coordenada x del punto 1") as HTMLInputElement).value).toBe("9");
  });

  it("undoing an add-point restores the previous row count", async () => {
    const user = userEvent.setup();
    setup();

    const rowsBefore = screen.getAllByRole("row").length;
    await user.click(screen.getByRole("button", { name: "Añadir punto" }));
    expect(screen.getAllByRole("row").length).toBe(rowsBefore + 1);

    // Adding a point auto-focuses its new x field — move focus to a
    // non-text control first, since Ctrl+Z is deliberately a no-op while
    // focus is on an editable field (native per-field undo takes priority).
    await user.click(screen.getByRole("button", { name: "Copiar enlace compartible" }));
    await user.keyboard("{Control>}z{/Control}");

    expect(screen.getAllByRole("row").length).toBe(rowsBefore);
  });

  it("the Deshacer button is disabled until there is something to undo", async () => {
    const user = userEvent.setup();
    setup();

    expect(screen.getByRole("button", { name: "Deshacer" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Añadir punto" }));
    expect(screen.getByRole("button", { name: "Deshacer" })).toBeEnabled();
  });

  it("disables training with a visible reason when there are no points", () => {
    setupWithPoints([{ x: 0, y: 0 }], 0.1);
    fireEvent.click(screen.getByRole("button", { name: /Eliminar punto 1/ }));

    expect(screen.getByRole("button", { name: "Iniciar" })).toBeDisabled();
    expect(
      screen.getAllByText("Añade al menos un punto para entrenar.")[0],
    ).toBeVisible();
  });
});
