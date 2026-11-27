import { expect, test } from "@playwright/test";

test("la versión pública permite consultar una ficha, exportar y leer la serie municipal", { tag: "@release-smoke" }, async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Buscar zona" }).fill("Popular");
  await page.getByRole("link", { name: "Popular", exact: true }).click();
  const profile = page.getByRole("region", { name: "Ficha territorial" });
  await expect(profile.getByRole("heading", { name: "Popular", exact: true })).toBeVisible();
  await expect(profile.getByRole("heading", { name: "Transporte dentro de la zona" })).toBeVisible();
  await expect(profile.getByText("Parques · 10", { exact: true })).toBeVisible();

  await profile.getByRole("link", { name: "Comparar población" }).click();
  const [csv] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Descargar comparación en CSV" }).click(),
  ]);
  expect(csv.suggestedFilename()).toMatch(/^comparacion-medellin-01-.*\.csv$/);
  expect(await csv.failure()).toBeNull();

  await page.getByRole("link", { name: "Inicio", exact: true }).click();
  await page.getByRole("link", { name: "Cifras de seguridad" }).click();
  await expect(page.getByRole("heading", { name: "Seguridad en Medellín" })).toBeVisible();
  await expect(page.getByRole("table", { name: /^Serie de / })).toBeVisible();
});
