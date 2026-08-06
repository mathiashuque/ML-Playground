import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { parseKMeansParams, type KMeansParams } from "@/lib/params/k-means-params";
import type { Point2D } from "@/lib/ml/point";
import { KMeansPlayground } from "./k-means-playground";

function setup(query = "seed=1&preset=blobs&pointsPerGroup=10&k=3") {
  const params = parseKMeansParams(new URLSearchParams(query));
  window.history.replaceState(null, "", `?${query}`);
  const training = buildTrainingForParams(params);
  return render(<KMeansPlayground initialParams={params} initialTraining={training} />);
}

// A small deterministic dataset independent of the seeded generators, so
// tests don't depend on exactly which points `buildKMeansDataset` produces.
function buildTrainingForParams(params: KMeansParams): Point2D[] {
  const perGroup = Math.max(1, Math.floor(params.pointsPerGroup / 4) || 3);
  const groupA = Array.from({ length: perGroup }, (_, i) => ({ x: i * 0.01, y: 0 }));
  const groupB = Array.from({ length: perGroup }, (_, i) => ({ x: 10 + i * 0.01, y: 10 }));
  return [...groupA, ...groupB];
}

function setupWithPoints(points: Point2D[], overrides: Partial<KMeansParams> = {}) {
  const params: KMeansParams = {
    seed: 1,
    preset: "blobs",
    pointsPerGroup: 10,
    spread: 1,
    k: 2,
    init: "random",
    nInit: 1,
    ...overrides,
  };
  return render(<KMeansPlayground initialParams={params} initialTraining={points} />);
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("KMeansPlayground", () => {
  it("starts in the Listo state with no assignment yet", () => {
    setup();
    expect(screen.getAllByText("Listo").length).toBeGreaterThan(0);
    expect(screen.getByText("0 / 100")).toBeInTheDocument();
  });

  it("advancing a full iteration increments the iteration counter", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: "Avanzar 1 iteración" }));
    expect(screen.getByText("1 / 100")).toBeInTheDocument();
  });

  it("advancing half a step assigns points without yet completing an iteration", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: "Avanzar medio paso" }));
    expect(screen.getByText("0 / 100")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Avanzar medio paso" }));
    expect(screen.getByText("1 / 100")).toBeInTheDocument();
  });

  it("reiniciar returns to iteration 0", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: "Avanzar 1 iteración" }));
    expect(screen.getByText("1 / 100")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reiniciar" }));
    expect(screen.getByText("0 / 100")).toBeInTheDocument();
    expect(screen.getAllByText("Listo").length).toBeGreaterThan(0);
  });

  it("ejecutar hasta terminar reaches a finished state", async () => {
    const user = userEvent.setup();
    setupWithPoints(
      [
        { x: 0, y: 0 },
        { x: 0.1, y: 0 },
        { x: 10, y: 10 },
        { x: 10.1, y: 10 },
      ],
      { k: 2 },
    );

    await user.click(screen.getByRole("button", { name: "Ejecutar hasta terminar" }));
    expect(screen.getAllByText("Convergente").length).toBeGreaterThan(0);
  });

  it("shows a recoverable error when k exceeds the point count", () => {
    setupWithPoints([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }], { k: 4 });

    expect(screen.getByRole("alert")).toHaveTextContent(/supera la cantidad de puntos/);
    expect(screen.getByRole("button", { name: "Iniciar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Avanzar medio paso" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Avanzar 1 iteración" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Ejecutar hasta terminar" })).toBeDisabled();
  });

  it("reports resolved empty clusters after an update that leaves one centroid with no points", async () => {
    const user = userEvent.setup();
    // Only 2 distinct locations but k=3: by pigeonhole, whichever 3 distinct
    // points Forgy initialization picks, at least two share a coordinate, so
    // one of them is guaranteed to end up with zero assigned points.
    const points: Point2D[] = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 10, y: 10 },
      { x: 10, y: 10 },
      { x: 10, y: 10 },
    ];
    setupWithPoints(points, { k: 3, init: "random" });

    await user.click(screen.getByRole("button", { name: "Avanzar 1 iteración" }));
    expect(screen.getByText(/Cluster.*vacío/)).toBeInTheDocument();
  });

  it("applying an educational case updates the dataset preset", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: /Mala correspondencia/ }));
    expect(screen.getByRole("combobox")).toHaveValue("circles");
  });

  it("changing a parameter resets the run to iteration 0", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: "Avanzar 1 iteración" }));
    expect(screen.getByText("1 / 100")).toBeInTheDocument();

    const slider = screen.getByRole("slider", { name: "Puntos por grupo" });
    fireEvent.change(slider, { target: { value: "20" } });

    expect(screen.getByText("0 / 100")).toBeInTheDocument();
  });

  it("shows running and paused states and clears playback on unmount", () => {
    vi.useFakeTimers();
    const { unmount } = setupWithPoints([
      { x: 0, y: 0 },
      { x: 0.1, y: 0 },
      { x: 10, y: 10 },
      { x: 10.1, y: 10 },
    ]);

    expect(screen.getAllByText("Listo").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: "Iniciar" }));
    expect(vi.getTimerCount()).toBe(1);

    act(() => vi.advanceTimersByTime(600));
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    expect(screen.getAllByText("Pausado").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Iniciar" }));
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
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
    expect(screen.getByRole("button", { name: "Avanzar medio paso" })).toBeEnabled();
  });

  it("starts and pauses playback with the spacebar when focus is not on a form control", async () => {
    const user = userEvent.setup();
    setupWithPoints([
      { x: 0, y: 0 },
      { x: 0.1, y: 0 },
      { x: 10, y: 10 },
      { x: 10.1, y: 10 },
    ]);

    document.body.focus();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Pausar" })).toBeInTheDocument();

    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Iniciar" })).toBeInTheDocument();
  });

  it("does not toggle playback on spacebar while a number field has focus", async () => {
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

  it("never encodes run state (phase, iteration) in the URL", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: "Avanzar 1 iteración" }));

    expect(window.location.search).not.toContain("iteration");
    expect(window.location.search).not.toContain("phase");
    expect(window.location.search).not.toContain("frame");
  });
});
