import { test, expect } from "@playwright/test";

test("catalog -> available demo -> main action", async ({ page }) => {
  await page.goto("/es/demos");
  await expect(page.getByRole("heading", { name: "Catálogo de demos", level: 1 })).toBeVisible();

  await page.getByRole("link", { name: /Regresión lineal/ }).click();
  await expect(page).toHaveURL(/\/es\/demos\/regresion-lineal/);
  await expect(page.getByRole("heading", { name: "Regresión lineal", level: 1 })).toBeVisible();

  const trainButton = page.getByRole("button", { name: /Iniciar|Pausar/ }).first();
  await expect(trainButton).toBeVisible();
  await trainButton.click();
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible();
});
