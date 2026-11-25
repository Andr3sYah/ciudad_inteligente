import { afterEach, expect, it, vi } from "vitest";
import { GET } from "../../src/app/api/admin/geo-sync/route";
import { readGeoSyncHistory } from "../../src/services/sync/history";

vi.mock("../../src/services/sync/history", () => ({ readGeoSyncHistory: vi.fn() }));

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

it("protege la bitácora con una credencial diferente a la de sincronización", async () => {
  vi.stubEnv("AUTH_SECRET", "admin-example");
  vi.stubEnv("SYNC_SECRET", "scheduler-example");
  vi.stubEnv("DATABASE_URL_INGEST", "postgresql://localhost/example");
  const response = await GET(new Request("http://localhost", { headers: { Authorization: "Bearer scheduler-example" } }));
  expect(response.status).toBe(401);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(readGeoSyncHistory).not.toHaveBeenCalled();
});

it("devuelve el historial autorizado con caché desactivada", async () => {
  vi.stubEnv("AUTH_SECRET", "admin-example");
  vi.stubEnv("DATABASE_URL_INGEST", "postgresql://localhost/example");
  vi.mocked(readGeoSyncHistory).mockResolvedValue([]);
  const response = await GET(new Request("http://localhost", { headers: { Authorization: "Bearer admin-example" } }));
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(await response.json()).toEqual({ runs: [] });
});
