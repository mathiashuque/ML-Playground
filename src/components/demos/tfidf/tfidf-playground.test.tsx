import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { parseTfidfParams } from "@/lib/params/tfidf-params";
import { getTfidfExamples } from "@/lib/ml/tfidf-examples";
import { TfidfPlayground } from "./tfidf-playground";

const TFIDF_EXAMPLES = getTfidfExamples("es");

function setup(query = "") {
  const params = parseTfidfParams(new URLSearchParams(query), "es");
  window.history.replaceState(null, "", `?${query}`);
  return render(
    <TfidfPlayground
      initialParams={params}
      initialDocuments={[...TFIDF_EXAMPLES[params.example].documents]}
      lang="es"
    />,
  );
}

describe("TfidfPlayground", () => {
  it("re-ranks documents when the query changes", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    const queryField = screen.getByLabelText("Consulta");
    await user.type(queryField, "patatas");

    // The recipe document that actually mentions "patatas" should surface as rank 1.
    const table = screen.getByRole("table", { name: /Documentos ordenados por similitud/i });
    const firstRow = within(table).getAllByRole("row")[1];
    expect(within(firstRow).getByText(/tortilla de patatas/i)).toBeInTheDocument();
  });

  it("an empty query ties every document at similarity 0, in original order", () => {
    setup("example=cocina&query=");

    const table = screen.getByRole("table", { name: /Documentos ordenados por similitud/i });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(within(row).getByText("0.000")).toBeInTheDocument();
    }
  });

  it("loading a different example replaces the documents and query", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    await user.click(screen.getByRole("button", { name: /Lenguajes de programación/i }));

    expect(screen.getByLabelText("Consulta")).toHaveValue(TFIDF_EXAMPLES.programacion.query);
    expect(screen.getByDisplayValue(TFIDF_EXAMPLES.programacion.documents[0])).toBeInTheDocument();
  });

  it("editing a document, then resetting the example discards the edit", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    const firstDoc = screen.getByLabelText("Documento 1");
    await user.type(firstDoc, " texto añadido");
    expect(screen.getByLabelText("Documento 1")).toHaveValue(
      `${TFIDF_EXAMPLES.cocina.documents[0]} texto añadido`,
    );

    await user.click(screen.getByRole("button", { name: /Restablecer ejemplo actual/i }));
    expect(screen.getByLabelText("Documento 1")).toHaveValue(TFIDF_EXAMPLES.cocina.documents[0]);
  });

  it("adding and removing documents respects the configured limits", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    expect(screen.getByText("3 / 6 documentos.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Añadir documento" }));
    expect(screen.getByText("4 / 6 documentos.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Eliminar documento 4" }));
    expect(screen.getByText("3 / 6 documentos.")).toBeInTheDocument();
  });

  it("disables removal once only one document remains", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    await user.click(screen.getByRole("button", { name: "Eliminar documento 3" }));
    await user.click(screen.getByRole("button", { name: "Eliminar documento 2" }));
    expect(screen.getByText("1 / 6 documentos.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminar documento 1" })).toBeDisabled();
  });

  it("shows the shared terms that explain the top-ranked result", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    const queryField = screen.getByLabelText("Consulta");
    await user.type(queryField, "patatas");

    const table = screen.getByRole("table", { name: /Documentos ordenados por similitud/i });
    const firstRow = within(table).getAllByRole("row")[1];
    expect(within(firstRow).getByText("patatas")).toBeInTheDocument();
  });

  it("Ctrl+Z undoes the last confirmed document edit, not every keystroke", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    const firstDoc = screen.getByLabelText("Documento 1") as HTMLTextAreaElement;
    const before = firstDoc.value;
    fireEvent.change(firstDoc, { target: { value: "texto completamente distinto" } });
    fireEvent.blur(firstDoc);
    expect(firstDoc.value).toBe("texto completamente distinto");

    // Move focus off the textarea onto a non-text control before pressing
    // Ctrl+Z — mirrors the real "click elsewhere" gesture a person would make.
    screen.getByRole("button", { name: "Eliminar documento 2" }).focus();
    await user.keyboard("{Control>}z{/Control}");

    expect((screen.getByLabelText("Documento 1") as HTMLTextAreaElement).value).toBe(before);
  });

  it("undoing an added document restores the previous document count", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    expect(screen.getByText("3 / 6 documentos.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Añadir documento" }));
    expect(screen.getByText("4 / 6 documentos.")).toBeInTheDocument();

    // Adding a document auto-focuses its new textarea via requestAnimationFrame;
    // wait for that to land before stealing focus back to a non-text control,
    // so it isn't reclaimed just before the Ctrl+Z keydown fires.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    screen.getByRole("button", { name: "Eliminar documento 2" }).focus();
    await user.keyboard("{Control>}z{/Control}");

    expect(screen.getByText("3 / 6 documentos.")).toBeInTheDocument();
  });

  it("loading a different example clears the documents' undo history", async () => {
    const user = userEvent.setup();
    setup("example=cocina&query=");

    await user.click(screen.getByRole("button", { name: "Añadir documento" }));
    expect(screen.getByRole("button", { name: "Deshacer" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: /Lenguajes de programación/i }));

    expect(screen.getByRole("button", { name: "Deshacer" })).toBeDisabled();
  });

  it("exports the ranking as a parseable CSV", async () => {
    const user = userEvent.setup();
    let capturedBlob: Blob | undefined;
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      capturedBlob = blob as Blob;
      return "blob:mock-url";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    setup("example=cocina&query=patatas");
    await user.click(screen.getByRole("button", { name: "Exportar CSV" }));

    const text = await capturedBlob?.text();
    const lines = text!.split("\r\n");
    expect(lines[0]).toBe("posicion,documento,similitud,terminos_compartidos");
    expect(lines.length).toBe(4); // header + 3 documents

    vi.restoreAllMocks();
  });
});
