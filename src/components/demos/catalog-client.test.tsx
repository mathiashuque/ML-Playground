import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Demo } from "@/types/demo";
import { getDictionary } from "@/i18n/dictionaries";
import { CatalogClient } from "./catalog-client";

const dictionary = getDictionary("es");

const demos: Demo[] = [
  {
    slug: "regresion-lineal",
    name: "Regresión lineal",
    shortDescription: "Ajusta una línea a un conjunto de puntos.",
    area: "machine-learning",
    category: "regresion",
    difficulty: "principiante",
    learningType: "supervisado",
    status: "disponible",
    relatedConcepts: ["función de pérdida"],
    featured: true,
  },
  {
    slug: "k-means",
    name: "K-Means",
    shortDescription: "Agrupa puntos en clusters.",
    area: "machine-learning",
    category: "clustering",
    difficulty: "intermedio",
    learningType: "no-supervisado",
    status: "planificada",
    relatedConcepts: ["centroides"],
    featured: false,
  },
];

const sortingDemo: Demo = {
  slug: "bubble-sort",
  name: "Bubble Sort",
  shortDescription: "Compara elementos vecinos.",
  area: "sorting",
  difficulty: "principiante",
  status: "disponible",
  relatedConcepts: [],
  featured: false,
};
const allDemos = [...demos, sortingDemo];

describe("CatalogClient", () => {
  it("shows every demo by default", () => {
    render(<CatalogClient demos={allDemos} lang="es" dictionary={dictionary} />);

    expect(screen.getByText("Regresión lineal")).toBeInTheDocument();
    expect(screen.getByText("K-Means")).toBeInTheDocument();
    expect(screen.getByText("3 demos encontradas")).toBeInTheDocument();
  });

  it("filters the list when an area is selected", async () => {
    const user = userEvent.setup();
    render(<CatalogClient demos={allDemos} lang="es" dictionary={dictionary} />);

    await user.click(screen.getByRole("radio", { name: "Ordenamiento" }));

    expect(screen.getByText("Bubble Sort")).toBeInTheDocument();
    expect(screen.queryByText("K-Means")).not.toBeInTheDocument();
    expect(screen.getByText("1 demo encontrada")).toBeInTheDocument();
  });

  it("offers only areas that have demos", () => {
    render(<CatalogClient demos={allDemos} lang="es" dictionary={dictionary} />);

    expect(screen.getByRole("radio", { name: "Todas las áreas" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Machine Learning" })).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: "Grafos" })).not.toBeInTheDocument();
  });

  it("shows an empty state when no demo matches the filters", async () => {
    const user = userEvent.setup();
    render(<CatalogClient demos={allDemos} lang="es" dictionary={dictionary} />);

    await user.click(screen.getByRole("radio", { name: "Ordenamiento" }));
    await user.click(screen.getByRole("radio", { name: "Intermedio" }));

    expect(
      screen.getByText("No hay demos con esta combinación de filtros"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 demos encontradas")).toBeInTheDocument();
  });

  it("resets filters back to the full list", async () => {
    const user = userEvent.setup();
    render(<CatalogClient demos={allDemos} lang="es" dictionary={dictionary} />);

    await user.click(screen.getByRole("radio", { name: "Ordenamiento" }));
    await user.click(screen.getByRole("button", { name: "Restablecer filtros" }));

    expect(screen.getByText("K-Means")).toBeInTheDocument();
    expect(screen.getByText("3 demos encontradas")).toBeInTheDocument();
  });
});
