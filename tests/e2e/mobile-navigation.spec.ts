import { test, expect, devices } from "@playwright/test";

test.use({ ...devices["Pixel 7"] });

test("mobile menu opens and navigates to the catalog", async ({ page }) => {
  await page.goto("/");

  const menuButton = page.getByRole("button", { name: "Abrir menú" });
  await expect(menuButton).toBeVisible();
  await menuButton.click();

  const nav = page.getByRole("navigation", { name: "Navegación principal" });
  await expect(nav).toBeVisible();

  await nav.getByRole("link", { name: "Catálogo" }).click();
  await expect(page).toHaveURL(/\/demos$/);
  await expect(page.getByRole("heading", { name: "Catálogo de demos", level: 1 })).toBeVisible();
});
