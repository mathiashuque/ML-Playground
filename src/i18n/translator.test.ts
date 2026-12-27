import { describe, expect, it } from "vitest";
import { createTranslator } from "./translator";

const t = createTranslator(
  { a: { hi: "Hola {name}", set: "MST = {s}", list: ["x"], deep: { n: "ok" } } },
  "a",
);

describe("createTranslator", () => {
  it("fills in named values", () => {
    expect(t("hi", { name: "Ana" })).toBe("Hola Ana");
    expect(t("hi", { name: 3 })).toBe("Hola 3");
  });

  it("keeps braces that match no value", () => {
    expect(t("set")).toBe("MST = {s}");
  });

  it("reads nested keys and raw values", () => {
    expect(t("deep.n")).toBe("ok");
    expect(t.raw("list")).toEqual(["x"]);
  });

  it("reports whether a key exists", () => {
    expect(t.has("deep.n")).toBe(true);
    expect(t.has("nope")).toBe(false);
  });

  it("throws on missing messages, naming the full key", () => {
    expect(() => t("nope")).toThrow('Missing message "a.nope"');
    expect(() => t.raw("nope")).toThrow('Missing message "a.nope"');
  });

  it("throws when a key holds something other than text", () => {
    expect(() => t("list")).toThrow('Message "a.list" is not text');
  });
});
