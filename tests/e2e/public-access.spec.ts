import { expect, test } from "@playwright/test";

test("la exploración es pública y la bitácora carece de rutas web", async ({ request }) => {
  expect((await request.get("/mapa")).status()).toBe(200);
  expect((await request.get("/admin")).status()).toBe(404);
  expect((await request.get("/api/admin/geo-sync")).status()).toBe(404);
});
