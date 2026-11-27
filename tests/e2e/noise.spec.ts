import { expect, test } from "@playwright/test";

test("encuentra el ruido diurno y nocturno de un barrio con su fuente", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ruido ambiental", exact: true }).click();
  const search = page.getByRole("searchbox", { name: "Buscar barrio" });
  await search.fill("andalucia");
  const row = page.getByRole("row", { name: /Andalucía/ });
  await expect(row.getByRole("cell")).toHaveText(["60,53", "57,31"]);
  await expect(row.getByRole("link")).toHaveAttribute("href", /#page=30$/);
  await search.fill("Altavista");
  await expect(page.getByRole("row", { name: /Altavista.*PDF pág\./ })).toHaveCount(2);
  await search.fill("Parque Norte");
  await expect(page.getByRole("row", { name: /Parque Norte/ }).getByRole("cell")).toHaveText(["Sin dato", "Sin dato"]);
  await search.fill("zzz");
  await expect(page.getByRole("status")).toHaveText("No hay coincidencias en el estudio.");
});
