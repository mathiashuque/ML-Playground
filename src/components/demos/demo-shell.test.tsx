import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Demo } from "@/types/demo";
import { getDictionary } from "@/i18n/dictionaries";
import { DemoShell } from "./demo-shell";

const demo: Demo = {
  slug: "bubble-sort",
  name: "Bubble Sort",
  shortDescription: "Compara elementos vecinos.",
  area: "sorting",
  difficulty: "principiante",
  status: "disponible",
  relatedConcepts: [],
  featured: false,
};

describe("DemoShell", () => {
  it("leaves out sections without content and labels without a value", () => {
    render(
      <DemoShell demo={demo} lang="es" dictionary={getDictionary("es")} playground={<p>juego</p>} />,
    );

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      getDictionary("es").demoShell.sections.playground,
    ]);
    expect(screen.getByTestId("demo-labels")).toHaveTextContent(/^Ordenamiento·Principiante$/);
  });

  it("shows category and learning type for machine learning demos", () => {
    render(
      <DemoShell
        demo={{
          ...demo,
          area: "machine-learning",
          category: "clustering",
          learningType: "no-supervisado",
        }}
        lang="en"
        dictionary={getDictionary("en")}
        playground={<p>play</p>}
      />,
    );

    expect(screen.getByTestId("demo-labels")).toHaveTextContent(
      /^Machine Learning·Clustering·Beginner·Unsupervised learning$/,
    );
  });
});
