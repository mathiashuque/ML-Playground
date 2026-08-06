import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { glossary } from "@/data/glossary";
import GlossaryPage from "./page";

describe("GlossaryPage", () => {
  it("renders one heading per glossary term with a matching anchor id", () => {
    render(<GlossaryPage />);
    for (const entry of glossary) {
      expect(screen.getByText(entry.term)).toBeInTheDocument();
      expect(document.getElementById(entry.slug)).not.toBeNull();
    }
  });

  it("links each entry to the demos that reference it", () => {
    render(<GlossaryPage />);
    const overfittingHeading = screen.getByText("overfitting");
    const container = overfittingHeading.closest("div");
    expect(container).not.toBeNull();
    expect(container!.querySelector('a[href="/demos/arbol-decision"]')).not.toBeNull();
    expect(container!.querySelector('a[href="/demos/fundamentos"]')).not.toBeNull();
  });
});
