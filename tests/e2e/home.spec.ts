import { expect, test } from "@playwright/test";

test("carga la aplicación en español colombiano", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-CO");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mapa de Medellín",
  );
});

test("permite saltar al contenido principal con el teclado", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Saltar al contenido principal" });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#contenido-principal")).toBeFocused();
});

test("muestra un foco visible al navegar a un enlace con Tab", async ({ page }) => {
  await page.goto("/mapa");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");

  const firstNavigationLink = page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link").first();
  await expect(firstNavigationLink).toBeFocused();
  await expect(firstNavigationLink).toHaveCSS("outline-style", "solid");
  await expect(firstNavigationLink).toHaveCSS("outline-width", "3px");
  await expect(firstNavigationLink).toHaveCSS("outline-offset", "3px");
});

test("el mapa aparece antes del buscador en una pantalla estrecha", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const map = page.getByRole("region", { name: "Mapa interactivo de Medellín" });
  await expect(map.getByRole("link", { name: "OpenStreetMap" })).toBeVisible();
  const search = page.getByLabel("Buscar territorio");
  await expect(search).toBeVisible();
  expect((await map.boundingBox())!.y).toBeLessThan((await search.boundingBox())!.y);
  await expect(page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Comparar población" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
