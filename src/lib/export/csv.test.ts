import { describe, expect, it, vi } from "vitest";
import { downloadTextFile, toCsv } from "./csv";

describe("toCsv", () => {
  it("joins headers and rows with commas and CRLF, producing a parseable file", () => {
    const csv = toCsv(["a", "b"], [
      [1, 2],
      [3, 4],
    ]);
    expect(csv).toBe("a,b\r\n1,2\r\n3,4");
  });

  it("quotes a cell that contains a comma, a quote, or a newline", () => {
    const csv = toCsv(["text"], [["hola, mundo"], ['dijo "hola"'], ["línea\nnueva"]]);
    const lines = csv.split("\r\n");
    expect(lines[1]).toBe('"hola, mundo"');
    expect(lines[2]).toBe('"dijo ""hola"""');
    expect(lines[3]).toBe('"línea\nnueva"');
  });

  it("leaves plain cells unquoted", () => {
    expect(toCsv(["a"], [["plain"]])).toBe("a\r\nplain");
  });
});

describe("downloadTextFile", () => {
  it("creates an object URL for a Blob with the given content and type, then revokes it", () => {
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-url");
    const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadTextFile("test.csv", "a,b\r\n1,2", "text/csv;charset=utf-8");

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe("text/csv;charset=utf-8");
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");

    vi.restoreAllMocks();
  });

  it("sets the anchor's download filename and triggers a click without leaving it in the DOM", () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-url");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadTextFile("knn-vecinos-seed-42.csv", "a,b", "text/csv");

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(document.querySelector("a[download]")).toBeNull();

    vi.restoreAllMocks();
  });

  it("the produced Blob content round-trips to the original CSV text", async () => {
    vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
      (globalThis as { __lastBlob?: Blob }).__lastBlob = blob as Blob;
      return "blob:mock-url";
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    const csv = toCsv(["x", "y"], [[1, 2], [3, 4]]);
    downloadTextFile("points.csv", csv, "text/csv");

    const blob = (globalThis as { __lastBlob?: Blob }).__lastBlob;
    expect(await blob?.text()).toBe(csv);

    vi.restoreAllMocks();
  });
});
