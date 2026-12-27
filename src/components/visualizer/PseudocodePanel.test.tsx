import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TranslatorProvider } from "@/i18n/translator-context";
import type { MessageTree } from "@/i18n/translator";
import { PseudocodePanel } from "./PseudocodePanel";

function renderPanel(pseudocode: MessageTree, activeLine?: string) {
  render(
    <TranslatorProvider messages={{ algo: { pseudocode } }}>
      <PseudocodePanel basePath="algo" activeLine={activeLine} />
    </TranslatorProvider>,
  );
}

const base = { title: "Pseudocódigo", empty: "No hay pseudocódigo" };

describe("PseudocodePanel", () => {
  it("lists lines in order and marks the active one", () => {
    renderPanel(
      { ...base, order: ["b", "a"], lines: { a: "segunda", b: "primera" } },
      "algo.a",
    );

    expect(screen.getAllByTestId("pseudocode-line").map((line) => line.textContent)).toEqual([
      "primera",
      "segunda",
    ]);
    expect(screen.getByText("segunda")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("primera")).not.toHaveAttribute("aria-current");
  });

  it("says so when there is no pseudocode", () => {
    renderPanel(base);
    expect(screen.getByText("No hay pseudocódigo")).toBeInTheDocument();
  });
});
