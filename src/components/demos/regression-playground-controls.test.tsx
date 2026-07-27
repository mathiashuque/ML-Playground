import { afterEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegressionPlaygroundControls } from "./regression-playground-controls";

function currentSearch() {
  return new URLSearchParams(window.location.search);
}

describe("RegressionPlaygroundControls", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/demos/regresion-lineal");
  });

  it("renders the initial values passed from the server", () => {
    render(
      <RegressionPlaygroundControls initialSeed={42} initialLearningRate={0.1} />,
    );

    expect(screen.getByLabelText("Seed")).toHaveValue(42);
    expect(screen.getByLabelText("Learning rate")).toHaveValue("0.1");
  });

  it("writes the seed to the URL when changed", () => {
    render(
      <RegressionPlaygroundControls initialSeed={42} initialLearningRate={0.1} />,
    );

    // `type=number` inputs don't support selection ranges in jsdom, so
    // `user.clear()` is unreliable here; dispatch the change directly.
    fireChangeEvent(screen.getByLabelText("Seed"), "777");

    expect(currentSearch().get("seed")).toBe("777");
  });

  it("writes the learning rate to the URL when the slider changes", () => {
    render(
      <RegressionPlaygroundControls initialSeed={42} initialLearningRate={0.1} />,
    );

    const slider = screen.getByLabelText("Learning rate");
    fireChangeEvent(slider, "0.5");

    expect(currentSearch().get("learningRate")).toBe("0.5");
  });

  it("restores the defaults when reset is clicked", async () => {
    const user = userEvent.setup();
    render(
      <RegressionPlaygroundControls initialSeed={999} initialLearningRate={0.5} />,
    );

    await user.click(screen.getByRole("button", { name: "Restablecer valores" }));

    expect(screen.getByLabelText("Seed")).toHaveValue(42);
    expect(currentSearch().get("seed")).toBe("42");
    expect(currentSearch().get("learningRate")).toBe("0.1");
  });
});

function fireChangeEvent(element: HTMLElement, value: string) {
  const input = element as HTMLInputElement;
  const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value",
  )?.set;
  nativeInputValueSetter?.call(input, value);
  input.dispatchEvent(new Event("change", { bubbles: true }));
}
