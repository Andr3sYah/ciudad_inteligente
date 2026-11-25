import { expect, test } from "@playwright/test";

test("consulta la bitácora y limpia el campo de contraseña", async ({ page }) => {
  await page.route("/api/admin/geo-sync", async (route) => {
    expect(route.request().headers().authorization).toBe("Bearer ejemplo-local");
    return route.fulfill({ json: { runs: [{
      id: "run-1", finishedAt: "2026-11-25T18:00:00Z", trigger: "http",
      outcome: "ok", matched: 322, excluded: 33, changed: 0,
    }] } });
  });
  await page.goto("/admin");
  const password = page.getByLabel("Clave de administración");
  await password.fill("ejemplo-local");
  await page.getByRole("button", { name: "Consultar" }).click();
  await expect(page.getByRole("table").getByText("Completada")).toBeVisible();
  await expect(password).toHaveValue("");
});
