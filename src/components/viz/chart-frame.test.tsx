import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Marker } from "./marker";
import { ChartFrame } from "./chart-frame";

describe("ChartFrame", () => {
  it("is responsive and exposes a visible textual summary", () => {
    const { container } = render(
      <ChartFrame
        title="Gráfico de prueba"
        summary="Resumen visible del resultado."
        domainX={{ min: 0, max: 1 }}
        domainY={{ min: 0, max: 1 }}
      >
        {({ x, y }) => <Marker x={x(0.5)} y={y(0.5)} shape="circle" color="red" />}
      </ChartFrame>,
    );

    const svg = screen.getByRole("img", { name: "Gráfico de prueba" });
    expect(svg).toHaveAttribute("viewBox");
    expect(svg).toHaveClass("w-full");
    expect(screen.getByText("Resumen visible del resultado.")).toBeVisible();
    expect(container.innerHTML).not.toMatch(/(?:NaN|Infinity)/);
  });

  it("does not render a marker with a non-finite coordinate", () => {
    const { container } = render(
      <Marker x={Infinity} y={0} shape="circle" color="red" />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
