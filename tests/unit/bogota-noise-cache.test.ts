import { afterEach, expect, it, vi } from "vitest";
import { GET } from "../../src/app/api/ruido/bogota/route";

const point = "http://localhost/api/ruido/bogota?lat=4.711&lon=-74.0721";

afterEach(() => { vi.unstubAllGlobals(); });

it("permite cachear las bandas verificadas del estudio", async () => {
  const fetch = vi.fn().mockImplementation(async () => Response.json({
    features: [{ attributes: { rango: "60.1 a 65" } }],
  }));
  vi.stubGlobal("fetch", fetch);
  const response = await GET(new Request(point));
  expect(response.headers.get("Cache-Control")).toBe("public, max-age=300, s-maxage=86400");
  expect(await response.json()).toEqual({
    day: { status: "available", label: "60,1–65" },
    night: { status: "available", label: "60,1–65" },
  });
});

it("evita cachear una caída parcial del servicio oficial", async () => {
  const fetch = vi.fn(async () => Response.json({ features: [] }))
    .mockRejectedValueOnce(new Error("Servicio no disponible"));
  vi.stubGlobal("fetch", fetch);
  const response = await GET(new Request(point));
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(await response.json()).toEqual({ day: { status: "unavailable" }, night: { status: "outside" } });
});
