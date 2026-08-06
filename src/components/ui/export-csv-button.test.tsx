import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExportCsvButton } from "./export-csv-button";

function captureDownloadedBlob() {
  let captured: Blob | undefined;
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    captured = blob as Blob;
    return "blob:mock-url";
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  return () => captured;
}

describe("ExportCsvButton", () => {
  it("downloads a parseable CSV file with the given headers and rows", async () => {
    const user = userEvent.setup();
    const getBlob = captureDownloadedBlob();

    render(
      <ExportCsvButton
        filename="export.csv"
        headers={["nombre", "valor"]}
        rows={[
          ["a", 1],
          ["b", 2],
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Exportar CSV" }));

    const blob = getBlob();
    expect(blob).toBeDefined();
    const text = await blob!.text();
    const lines = text.split("\r\n");
    expect(lines).toEqual(["nombre,valor", "a,1", "b,2"]);

    vi.restoreAllMocks();
  });

  it("is disabled when there are no rows to export", () => {
    render(<ExportCsvButton filename="empty.csv" headers={["a"]} rows={[]} />);
    expect(screen.getByRole("button", { name: "Exportar CSV" })).toBeDisabled();
  });

  it("supports a custom label", () => {
    render(<ExportCsvButton filename="x.csv" headers={["a"]} rows={[["1"]]} label="Exportar vecinos" />);
    expect(screen.getByRole("button", { name: "Exportar vecinos" })).toBeInTheDocument();
  });
});
