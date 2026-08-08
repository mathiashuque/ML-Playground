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
    category: "clustering",
    difficulty: "intermedio",
    learningType: "no-supervisado",
    status: "planificada",
    relatedConcepts: ["centroides"],
    featured: false,
  },
];

describe("CatalogClient", () => {
  it("shows every demo by default", () => {
    render(<CatalogClient demos={demos} lang="es" dictionary={dictionary} />);

    expect(screen.getByText("Regresión lineal")).toBeInTheDocument();
    expect(screen.getByText("K-Means")).toBeInTheDocument();
    expect(screen.getByText("2 demos encontradas")).toBeInTheDocument();
  });

  it("filters the list when a category is selected", async () => {
    const user = userEvent.setup();
    render(<CatalogClient demos={demos} lang="es" dictionary={dictionary} />);

    await user.click(screen.getByRole("radio", { name: "Regresión" }));

    expect(screen.getByText("Regresión lineal")).toBeInTheDocument();
    expect(screen.queryByText("K-Means")).not.toBeInTheDocument();
    expect(screen.getByText("1 demo encontrada")).toBeInTheDocument();
  });

  it("shows an empty state when no demo matches the filters", async () => {
    const user = userEvent.setup();
    render(<CatalogClient demos={demos} lang="es" dictionary={dictionary} />);

    await user.click(screen.getByRole("radio", { name: "Regresión" }));
    await user.click(screen.getByRole("radio", { name: "Intermedio" }));

    expect(
      screen.getByText("No hay demos con esta combinación de filtros"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 demos encontradas")).toBeInTheDocument();
  });

  it("resets filters back to the full list", async () => {
    const user = userEvent.setup();
    render(<CatalogClient demos={demos} lang="es" dictionary={dictionary} />);

    await user.click(screen.getByRole("radio", { name: "Regresión" }));
    await user.click(screen.getByRole("button", { name: "Restablecer filtros" }));

    expect(screen.getByText("K-Means")).toBeInTheDocument();
    expect(screen.getByText("2 demos encontradas")).toBeInTheDocument();
  });
});
