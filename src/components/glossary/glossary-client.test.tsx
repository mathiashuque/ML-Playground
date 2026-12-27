import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { GlossaryEntry } from "@/data/glossary";
import type { Demo } from "@/types/demo";
import { getDictionary } from "@/i18n/dictionaries";
import { GlossaryClient } from "./glossary-client";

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
    slug: "arbol-decision",
    name: "Árbol de decisión",
    shortDescription: "Visualiza cómo se divide el espacio de datos.",
    area: "machine-learning",
    category: "clasificacion",
    difficulty: "intermedio",
    learningType: "supervisado",
    status: "disponible",
    relatedConcepts: ["Gini"],
    featured: false,
  },
];

const entries: GlossaryEntry[] = [
  {
    term: "función de pérdida",
    slug: "funcion-de-perdida",
    definition: "Mide qué tan lejos están las predicciones de los valores reales.",
    demoSlugs: ["regresion-lineal"],
  },
  {
    term: "Gini",
    slug: "gini",
    definition: "Índice de impureza usado por los árboles de decisión.",
    demoSlugs: ["arbol-decision"],
  },
];

describe("GlossaryClient", () => {
  it("shows every entry by default", () => {
    render(<GlossaryClient entries={entries} demos={demos} lang="es" dictionary={dictionary} />);

    expect(screen.getByText("función de pérdida")).toBeInTheDocument();
    expect(screen.getByText("Gini")).toBeInTheDocument();
    expect(screen.getByText("2 términos encontrados")).toBeInTheDocument();
  });

  it("filters by search text, including accent-insensitive matches", async () => {
    const user = userEvent.setup();
    render(<GlossaryClient entries={entries} demos={demos} lang="es" dictionary={dictionary} />);

    await user.type(screen.getByPlaceholderText("Término o definición…"), "funcion");

    expect(screen.getByText("función de pérdida")).toBeInTheDocument();
    expect(screen.queryByText("Gini")).not.toBeInTheDocument();
    expect(screen.getByText("1 término encontrado")).toBeInTheDocument();
  });

  it("shows bullets, example and see-also links when an entry has them", () => {
    const rich: GlossaryEntry = {
      term: "Recursión",
      slug: "recursion",
      definition: "Una función que se llama a sí misma.",
      demoSlugs: [],
      bullets: ["Caso base"],
      example: { title: "Ejemplo: factorial", code: "factorial(n - 1)" },
      seeAlso: [{ label: "Memoización", href: "#memoization" }],
    };
    render(<GlossaryClient entries={[rich]} demos={demos} lang="es" dictionary={dictionary} />);

    expect(screen.getByRole("listitem")).toHaveTextContent("Caso base");
    expect(screen.getByText("Ejemplo: factorial")).toBeInTheDocument();
    expect(screen.getByText("factorial(n - 1)")).toBeInTheDocument();
    expect(screen.getByText(/Ver también/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Memoización" })).toHaveAttribute(
      "href",
      "#memoization",
    );
  });

  it("filters by algorithm", async () => {
    const user = userEvent.setup();
    render(<GlossaryClient entries={entries} demos={demos} lang="es" dictionary={dictionary} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Algoritmo" }), "Árbol de decisión");

    expect(screen.getByText("Gini")).toBeInTheDocument();
    expect(screen.queryByText("función de pérdida")).not.toBeInTheDocument();
    expect(screen.getByText("1 término encontrado")).toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const user = userEvent.setup();
    render(<GlossaryClient entries={entries} demos={demos} lang="es" dictionary={dictionary} />);

    await user.type(screen.getByPlaceholderText("Término o definición…"), "xyz");

    expect(
      screen.getByText("No hay términos con esta combinación de filtros"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 términos encontrados")).toBeInTheDocument();
  });

  it("resets filters back to the full list", async () => {
    const user = userEvent.setup();
    render(<GlossaryClient entries={entries} demos={demos} lang="es" dictionary={dictionary} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Algoritmo" }), "Árbol de decisión");
    await user.click(screen.getByRole("button", { name: "Restablecer filtros" }));

    expect(screen.getByText("función de pérdida")).toBeInTheDocument();
    expect(screen.getByText("2 términos encontrados")).toBeInTheDocument();
  });
});
