import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LossChart } from "./loss-chart";

describe("LossChart", () => {
  it("never renders negative iteration or MSE ticks", () => {
    render(<LossChart lossHistory={[65.0859, 4.0895]} lang="es" />);

    const chart = screen.getByRole("img", {
      name: "Evolución de la pérdida (MSE) por iteración",
    });
    const ticks = Array.from(chart.querySelectorAll("text")).map((tick) => tick.textContent ?? "");

    expect(ticks.some((tick) => tick.startsWith("-"))).toBe(false);
    expect(ticks).toContain("0");
    expect(ticks).toContain("1");
  });
});
