import { expect, test } from "@playwright/test";

test("la exploración es pública y la bitácora carece de rutas web", async ({ request }) => {
  expect((await request.get("/mapa")).status()).toBe(200);
  expect((await request.get("/admin")).status()).toBe(404);
  expect((await request.get("/api/admin/geo-sync")).status()).toBe(404);
});

test("las pantallas públicas principales no desbordan una ventana móvil", async ({ page }) => {
  test.setTimeout(120_000);
  const width = 375;
  await page.setViewportSize({ width, height: 812 });

  for (const path of [
    "/zonas",
    "/comparador",
    "/seguridad",
    "/ruido",
    "/costo-de-vida",
    "/ciudades",
  ]) {
    const response = await page.goto(path);
    expect(response?.ok(), `La ruta ${path} debe cargar`).toBe(true);
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth, `${path} no debe desbordar ${width}px`).toBeLessThanOrEqual(width);
  }
});
