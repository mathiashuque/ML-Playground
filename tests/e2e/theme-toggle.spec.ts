import { test, expect } from "@playwright/test";

test("theme toggle persists across reload without a hydration mismatch", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  await page.goto("/es");

  await expect(page.getByRole("button", { name: "Sistema", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.getByRole("button", { name: "Oscuro", exact: true }).click();
  await expect(page.getByRole("button", { name: "Oscuro", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  // The blocking init script (src/lib/theme.ts) sets data-theme before
  // React even hydrates, so the preference survives a full reload with no
  // flash of the system-preference theme first.
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Oscuro", exact: true })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Claro", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: "Sistema", exact: true }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
  expect(await page.evaluate(() => localStorage.getItem("algorithms-playground-theme"))).toBeNull();

  expect(consoleErrors.filter((e) => /hydrat/i.test(e))).toEqual([]);
});
