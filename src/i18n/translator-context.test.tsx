import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TranslatorProvider, useTranslator } from "./translator-context";

function Greeting() {
  return <p>{useTranslator("demo")("hello")}</p>;
}

describe("useTranslator", () => {
  it("reads messages from the provider", () => {
    render(
      <TranslatorProvider messages={{ demo: { hello: "Hola" } }}>
        <Greeting />
      </TranslatorProvider>,
    );
    expect(screen.getByText("Hola")).toBeInTheDocument();
  });

  it("explains itself when used outside a provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Greeting />)).toThrow("useTranslator needs a TranslatorProvider");
    vi.restoreAllMocks();
  });
});
