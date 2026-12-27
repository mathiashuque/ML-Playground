import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RelatedConceptsList } from "./related-concepts-list";

describe("RelatedConceptsList", () => {
  it("links each concept to its glossary anchor", () => {
    render(<RelatedConceptsList concepts={["TF-IDF", "función de pérdida"]} lang="es" />);
    expect(screen.getByRole("link", { name: "TF-IDF" })).toHaveAttribute(
      "href",
      "/es/glosario#tf-idf",
    );
    expect(screen.getByRole("link", { name: "función de pérdida" })).toHaveAttribute(
      "href",
      "/es/glosario#funcion-de-perdida",
    );
  });

  it("links algorithms concepts to their shared anchor", () => {
    render(<RelatedConceptsList concepts={["Divide y Vencerás"]} lang="es" />);
    expect(screen.getByRole("link", { name: "Divide y Vencerás" })).toHaveAttribute(
      "href",
      "/es/glosario#divide-and-conquer",
    );
  });
});
