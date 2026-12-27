import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getGlossary } from "@/data/glossary";
import GlossaryPage from "./page";

const glossary = getGlossary("es");
const params = Promise.resolve({ lang: "es" as const });

describe("GlossaryPage", () => {
  it("renders one heading per glossary term with a matching anchor id", async () => {
    render(await GlossaryPage({ params, searchParams: Promise.resolve({}) }));
    for (const entry of glossary) {
      expect(screen.getByText(entry.term, { selector: "dt" })).toBeInTheDocument();
      expect(document.getElementById(entry.slug)).not.toBeNull();
    }
  });

  it("links each entry to the demos that reference it", async () => {
    render(await GlossaryPage({ params, searchParams: Promise.resolve({}) }));
    const overfittingHeading = screen.getByText("overfitting");
    const container = overfittingHeading.closest("div");
    expect(container).not.toBeNull();
    expect(container!.querySelector('a[href="/es/demos/arbol-decision"]')).not.toBeNull();
    expect(container!.querySelector('a[href="/es/fundamentos"]')).not.toBeNull();
  });
});
