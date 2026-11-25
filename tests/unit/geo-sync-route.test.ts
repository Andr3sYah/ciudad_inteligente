import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "../../src/app/api/sync/geomedellin/route";
import { runGeoSync } from "../../src/services/sync/geomedellin";

vi.mock("../../src/services/sync/geomedellin", () => ({ runGeoSync: vi.fn() }));

function request(authorization?: string) {
  return new Request("http://localhost/api/sync/geomedellin", {
    method: "POST",
    headers: authorization ? { authorization } : {},
  });
}

beforeEach(() => {
  vi.stubEnv("SYNC_SECRET", "example-secret");
  vi.stubEnv("DATABASE_URL_INGEST", "postgresql://localhost/example");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it("rechaza una solicitud sin credencial antes de iniciar la ingesta", async () => {
  expect((await POST(request())).status).toBe(401);
  expect((await POST(request("Bearer incorrect"))).status).toBe(401);
  expect(runGeoSync).not.toHaveBeenCalled();
});

it("mantiene la sincronización desactivada sin configuración", async () => {
  vi.stubEnv("SYNC_SECRET", undefined);
  expect((await POST(request())).status).toBe(503);
  expect(runGeoSync).not.toHaveBeenCalled();
});

it("informa que la sincronización ya está en curso", async () => {
  vi.mocked(runGeoSync).mockResolvedValue({ status: "busy" });
  const response = await POST(request("Bearer example-secret"));
  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ status: "busy" });
});

it("devuelve un error fijo si falla la infraestructura", async () => {
  vi.mocked(runGeoSync).mockRejectedValue(new Error("dato interno de prueba"));
  const response = await POST(request("Bearer example-secret"));
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ status: "unavailable" });
});
