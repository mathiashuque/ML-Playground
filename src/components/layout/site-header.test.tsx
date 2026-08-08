import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./site-header";

vi.mock("next/navigation", () => ({
  usePathname: () => "/fundamentos",
}));

describe("SiteHeader", () => {
  it("links to the standalone fundamentos section and marks it as current", () => {
    render(<SiteHeader />);

    const link = screen.getByRole("link", { name: "Fundamentos" });
    expect(link).toHaveAttribute("href", "/fundamentos");
    expect(link).toHaveAttribute("aria-current", "page");
  });
});
