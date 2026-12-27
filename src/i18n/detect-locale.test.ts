import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import { detectLocale } from "./detect-locale";

describe("detectLocale", () => {
  it.each([
    ["es-UY,es;q=0.9,en;q=0.8", "es"],
    ["en-US,en;q=0.9,es;q=0.8", "en"],
    ["fr-FR,es;q=0.5", "es"],
    ["en;q=0.2,es;q=0.9", "es"],
    ["fr-FR", "en"],
    ["es;q=0,en;q=0.1", "en"],
    ["", "en"],
    [null, "en"],
  ])("reads %s as %s", (header, expected) => {
    expect(detectLocale(header)).toBe(expected);
  });
});

describe("proxy", () => {
  it("sends a Spanish browser that also lists English to Spanish", () => {
    const request = new NextRequest("http://localhost/demos?area=graphs", {
      headers: { "accept-language": "es-UY,es;q=0.9,en;q=0.8" },
    });
    expect(proxy(request)?.headers.get("location")).toBe("http://localhost/es/demos?area=graphs");
  });

  it("leaves paths that already name a language alone", () => {
    expect(proxy(new NextRequest("http://localhost/en/demos"))).toBeUndefined();
  });
});
