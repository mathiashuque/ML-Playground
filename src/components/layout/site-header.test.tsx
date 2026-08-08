import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getDictionary } from "@/i18n/dictionaries";
import { SiteHeader } from "./site-header";

vi.mock("next/navigation", () => ({
  usePathname: () => "/es/fundamentos",
}));

describe("SiteHeader", () => {
  it("links to the standalone fundamentos section and marks it as current", () => {
    render(<SiteHeader lang="es" dictionary={getDictionary("es")} />);

    const link = screen.getByRole("link", { name: "Fundamentos" });
    expect(link).toHaveAttribute("href", "/es/fundamentos");
    expect(link).toHaveAttribute("aria-current", "page");
  });
});
